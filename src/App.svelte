<script lang="ts">
  import type { Sortie } from "../scripts/sorties.ts";
  import { tick } from "svelte";
  import Carte from "./Carte.svelte";
  import MesEnvois from "./MesEnvois.svelte";
  import MesFavoris from "./MesFavoris.svelte";
  import SortieResume from "./SortieResume.svelte";
  import * as favorisStockes from "./lib/favoris.ts";
  import { createClient } from "@supabase/supabase-js";
  import { SUPABASE_CLE_PUBLIQUE, SUPABASE_URL } from "./lib/base.ts";
  import { motifsARevoir, type Capture } from "./lib/captures.ts";
  import { appliquer, type Correction, type SortieEnBase } from "./lib/corrections.ts";
  import { dateLongue, filtrer, heureDeParis, sortiesDuJour, troisJours } from "./lib/affichage.ts";
  import { NANTES, type Point } from "./lib/geo.ts";
  import { textes } from "./textes.ts";

  const maintenant = new Date();
  const jours = troisJours(maintenant);
  const heure = heureDeParis(maintenant);

  const base = createClient(SUPABASE_URL, SUPABASE_CLE_PUBLIQUE);
  let sorties = $state<SortieEnBase[] | null>(null);
  let erreur = $state(false);
  let jour = $state(jours[0]!);
  let position = $state<Point>(NANTES);
  let localise = $state(false);
  let choisie = $state<string | null>(null);
  let ages = $state<number[]>([]);
  let pilules = $state<string[]>([]);
  let favoris = $state<Sortie[]>(favorisStockes.lire(jours[0]!));
  // DEC-26 : seule la gérante a un compte (inscriptions fermées) ; connectée, elle corrige pour tout le monde.
  let connectee = $state(false);
  let erreurEcriture = $state(false);
  let email = $state("");
  let motDePasse = $state("");
  let erreurConnexion = $state<string | null>(null);
  let enConnexion = $state(false);
  let captures = $state<Capture[]>([]);
  base.auth.getSession().then(({ data }) => {
    connectee = !!data.session;
    if (connectee) chargerCaptures();
  });
  base.auth.onAuthStateChange((_, session) => {
    const avant = connectee;
    connectee = !!session;
    if (avant !== connectee) {
      charger(); // les sorties masquées ne se lisent que connectée
      chargerCaptures();
    }
  });

  // DEC-28 : les captures envoyées et ce que la tâche en a fait ; réservées à la gérante.
  async function chargerCaptures() {
    if (!connectee) return void (captures = []);
    const { data } = await base.from("captures").select("*").order("envoyeeLe", { ascending: false }).limit(100);
    captures = (data ?? []) as Capture[];
  }
  const aRevoir = $derived(motifsARevoir(captures));

  async function connecter(e: SubmitEvent) {
    e.preventDefault();
    enConnexion = true;
    erreurConnexion = null;
    const { error } = await base.auth.signInWithPassword({ email, password: motDePasse }).catch(() => ({ error: { code: "reseau" } }));
    enConnexion = false;
    // Mauvais identifiants : on le dit ; tout le reste (réseau, service indisponible) : on invite à réessayer.
    if (error) erreurConnexion = error.code === "invalid_credentials" ? textes.erreurConnexion : textes.erreurConnexionReseau;
    else motDePasse = "";
  }

  async function corriger(id: string, c: Correction) {
    const s = sorties?.find((x) => x.id === id);
    if (!s) return;
    const { masquee, ...age } = c;
    const champs = masquee !== undefined ? { statut: masquee ? "inactif" : "actif" } : { corrige: { ...s.corrige, ...age } };
    const { error } = await base.from("sorties").update(champs).eq("id", id);
    erreurEcriture = !!error;
    if (!error) Object.assign(s, champs);
  }

  // Deux écrans : la liste, et Mes favoris par-dessus (la liste reste montée pour garder filtres et carte).
  // Un lien partagé ou un favori (#/sortie/<id>) ouvre la liste sur le bon jour, la sortie encadrée.
  let route = $state(location.hash);
  let introuvable = $state(false);
  let scrollListe = 0;
  addEventListener("hashchange", () => {
    if (ecran === "liste") scrollListe = scrollY;
    route = location.hash;
    requestAnimationFrame(() => scrollTo(0, ecran === "liste" ? scrollListe : 0));
  });
  const ecran = $derived(route === "#/favoris" ? "favoris" : route === "#/masquees" ? "masquees" : route === "#/envois" ? "envois" : "liste");

  $effect(() => {
    if (!route.startsWith("#/sortie/") || sorties === null) return;
    const id = decodeURIComponent(route.slice("#/sortie/".length));
    const s = sorties.find((x) => x.id === id);
    introuvable = !s || !jours.includes(s.date);
    if (introuvable || !s) return;
    jour = s.date;
    toutVoir(); // les filtres pourraient la cacher
    tick().then(() => choisir(id));
  });

  function basculerFavori(s: Sortie) {
    favoris = favorisStockes.basculer(favoris, s, jours[0]!);
    favorisStockes.ecrire(favoris);
  }

  const AGES = [3, 4, 5, 6, 7, 8, 9];
  const PILULES = ["Spectacles", "Ateliers et jeux", "Histoires", "Expos et visites", "Fêtes et marchés"];
  const basculer = <T,>(liste: T[], v: T) => (liste.includes(v) ? liste.filter((x) => x !== v) : [...liste, v]);

  async function charger() {
    const { data, error } = await base.from("sorties").select("*").gte("date", jours[0]!);
    if (error) erreur = true;
    else sorties = data as SortieEnBase[];
  }
  charger();

  // DEC-06 : on demande la position sans bloquer ; sans réponse, on reste centré sur Nantes.
  navigator.geolocation?.getCurrentPosition((p) => {
    position = { lat: p.coords.latitude, lon: p.coords.longitude };
    localise = true;
  });

  const actives = $derived(appliquer((sorties ?? []).filter((s) => s.statut === "actif")));
  const masquees = $derived((sorties ?? []).filter((s) => s.statut === "inactif"));
  const affichees = $derived(sorties ? filtrer(sortiesDuJour(actives, jour, position, maintenant), ages, pilules) : []);
  const lendemain = $derived(jours[jours.indexOf(jour) + 1]);

  function toutVoir() {
    ages = [];
    pilules = [];
  }

  function choisir(id: string) {
    choisie = id;
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
</script>

<header>
  <div class="barre">
    {#if connectee}
      <a href="#/envois">{textes.lienAjouter(aRevoir.size)}</a>
      <a href="#/masquees">{textes.sortiesMasquees} ({masquees.length})</a>
      <button class="lien" onclick={() => base.auth.signOut()}>{textes.deconnecter}</button>
    {:else}
      <details class="gestion">
        <summary>{textes.gerer}</summary>
        <form onsubmit={connecter}>
          <label>{textes.email}<input type="email" autocomplete="username" required bind:value={email} /></label>
          <label>{textes.motDePasse}<input type="password" autocomplete="current-password" required bind:value={motDePasse} /></label>
          <button class="bouton" disabled={enConnexion}>{enConnexion ? textes.connexionEnCours : textes.connecter}</button>
          {#if erreurConnexion}<p class="message-erreur" role="alert">{erreurConnexion}</p>{/if}
        </form>
      </details>
    {/if}
    <a class="lien-favoris" href="#/favoris">{textes.mesFavoris}{favoris.length ? ` (${favoris.length})` : ""}</a>
  </div>
  <p class="promesse">{textes.promesse}</p>
  <p class="lieu">{localise ? textes.autourDeToi : textes.autourDeNantes}</p>
  <div class="jours" role="radiogroup" aria-label="Jour">
    {#each jours as j, i (j)}
      <button role="radio" aria-checked={jour === j} onclick={() => (jour = j)}>{textes.jours[i]}</button>
    {/each}
  </div>
</header>

{#if ecran === "favoris"}
  <main>
    <MesFavoris {favoris} aujourdhui={jours[0]!} {heure} retirer={basculerFavori} />
  </main>
{:else if ecran === "envois" && connectee}
  <main>
    <MesEnvois {base} {captures} recharger={chargerCaptures} />
  </main>
{:else if ecran === "masquees"}
  <main>
    <a class="retour" href="#/">{textes.retour}</a>
    <h1>{textes.sortiesMasquees}</h1>
    {#if masquees.length === 0}<p class="info">{textes.aucuneMasquee}</p>{/if}
    <ol>
      {#each masquees as s (s.id)}
        <li class="masquee">
          <span><strong>{s.titre}</strong><br />{dateLongue(s.date)}{s.ville ? ` · ${s.ville}` : ""}</span>
          <button class="bouton secondaire" onclick={() => corriger(s.id, { masquee: false })}>{textes.reafficher}</button>
        </li>
      {/each}
    </ol>
  </main>
{/if}

{#if erreurEcriture}<p class="info alerte" role="alert">{textes.erreurEcriture}</p>{/if}

<main hidden={ecran !== "liste"}>
  <section class="filtres" aria-label="Filtres">
    <fieldset>
      <legend>{textes.ages}</legend>
      <div class="puces">
        {#each AGES as a (a)}
          <button aria-pressed={ages.includes(a)} onclick={() => (ages = basculer(ages, a))}>{textes.ageEnfant(a)}</button>
        {/each}
      </div>
    </fieldset>
    <fieldset>
      <legend>{textes.types}</legend>
      <div class="puces">
        {#each PILULES as p (p)}
          <button aria-pressed={pilules.includes(p)} onclick={() => (pilules = basculer(pilules, p))}>{p}</button>
        {/each}
      </div>
    </fieldset>
  </section>

  <Carte sorties={affichees} centre={position} {choisir} />

  {#if introuvable}<p class="info" role="status">{textes.introuvable}</p>{/if}

  {#if erreur}
    <p class="info">{textes.erreur}</p>
  {:else if sorties === null}
    <p class="info">{textes.chargement}</p>
  {:else if affichees.length === 0}
    <div class="rien">
      <p class="info">{textes.rien}</p>
      {#if lendemain}<button class="bouton" onclick={() => (jour = lendemain)}>{textes.voirDemain}</button>{/if}
      {#if ages.length || pilules.length}<button class="bouton secondaire" onclick={toutVoir}>{textes.toutVoir}</button>{/if}
    </div>
  {:else}
    <p class="compte">{textes.nbSorties(affichees.length)}</p>
    <ol>
      {#each affichees as s (s.id)}
        <li><SortieResume
            {s}
            aujourdhui={jours[0]!}
            {heure}
            {ages}
            choisie={choisie === s.id}
            favori={favoris.some((f) => f.id === s.id)}
            basculerFavori={() => basculerFavori(s)}
            corriger={connectee ? (c) => corriger(s.id, c) : undefined}
            aRevoir={aRevoir.get(s.id)}
          /></li>
      {/each}
    </ol>
  {/if}
  <p class="info sources">{textes.sources}</p>
</main>

<style>
  :global(body) {
    margin: 0;
    background: #fff;
    color: #0f2a22;
    font-family: "Atkinson Hyperlegible", sans-serif;
    font-size: 1rem;
    line-height: 1.45;
  }
  header {
    background: #0f4c3a;
    color: #fff;
    padding: 12px 16px 16px;
    display: grid;
  }
  .barre {
    display: flex;
    flex-wrap: wrap;
    gap: 0 16px;
    align-items: flex-start;
  }
  .barre a,
  .barre summary,
  .barre .lien {
    min-height: 44px;
    display: inline-flex;
    align-items: center;
    color: #fff;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
    background: none;
    border: 0;
    padding: 0;
    text-decoration: underline;
  }
  .lien-favoris {
    margin-left: auto;
  }
  .gestion[open] {
    flex-basis: 100%;
    order: 1; /* le formulaire passe sous la barre, Mes favoris reste en haut */
  }
  .barre a:focus-visible,
  .barre summary:focus-visible,
  .barre .lien:focus-visible,
  .lien-favoris:focus-visible {
    outline: 3px solid #ff8fb8;
    outline-offset: 2px;
  }
  .promesse {
    font-family: "Bricolage Grotesque", sans-serif;
    font-weight: 800;
    font-size: 1.6rem;
    line-height: 1.15;
    margin: 0 0 8px;
    max-width: 22ch;
  }
  .lieu {
    margin: 0 0 12px;
  }
  .jours {
    display: flex;
    gap: 8px;
    overflow-x: auto;
  }
  .jours button {
    min-height: 44px;
    padding: 0 16px;
    border-radius: 999px;
    border: 2px solid #fff;
    background: transparent;
    color: #fff;
    font: inherit;
    font-weight: 700;
    white-space: nowrap;
    cursor: pointer;
  }
  .jours button[aria-checked="true"] {
    background: #fff;
    color: #0f4c3a;
  }
  .jours button:focus-visible {
    outline: 3px solid #ff8fb8;
    outline-offset: 2px;
  }
  main {
    padding: 16px;
    max-width: 720px;
    margin: 0 auto;
    display: grid;
    gap: 16px;
  }
  .sources {
    font-size: 0.875rem;
  }
  .compte,
  .info {
    margin: 0;
    color: #4a5f57;
  }
  fieldset {
    border: 0;
    margin: 0;
    padding: 0;
    min-width: 0;
  }
  legend {
    font-weight: 700;
    margin-bottom: 6px;
  }
  .filtres {
    display: grid;
    gap: 12px;
  }
  .puces {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 2px;
  }
  .puces button,
  .bouton {
    min-height: 44px;
    padding: 0 16px;
    border-radius: 999px;
    border: 2px solid #0f4c3a;
    background: #fff;
    color: #0f4c3a;
    font: inherit;
    font-weight: 700;
    white-space: nowrap;
    cursor: pointer;
  }
  .puces button[aria-pressed="true"],
  .bouton:not(.secondaire) {
    background: #0f4c3a;
    color: #fff;
  }
  .puces button:focus-visible,
  .bouton:focus-visible {
    outline: 3px solid #ff8fb8;
    outline-offset: 2px;
  }
  .rien {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }
  .rien .info {
    flex-basis: 100%;
  }
  .retour {
    min-height: 44px;
    display: inline-flex;
    align-items: center;
    color: #0f4c3a;
    font-weight: 700;
    cursor: pointer;
  }
  form {
    display: grid;
    gap: 8px;
    padding: 8px 0 16px;
    max-width: 360px;
  }
  form .bouton {
    background: #fff;
    color: #0f4c3a;
    border-color: #fff;
    justify-self: start;
  }
  form .bouton:disabled {
    opacity: 0.7;
    cursor: wait;
  }
  .message-erreur {
    margin: 0;
    padding: 8px 12px;
    border-radius: 12px;
    background: #fff;
    color: #0f2a22;
    font-weight: 700;
  }
  form label {
    display: grid;
    gap: 4px;
    font-weight: 700;
  }
  form input {
    min-height: 44px;
    padding: 0 12px;
    border: 2px solid #0f4c3a;
    border-radius: 12px;
    font: inherit;
  }
  .masquee {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }
  .alerte {
    padding: 12px 16px;
  }
  h1 {
    font-family: "Bricolage Grotesque", sans-serif;
    font-weight: 800;
    margin: 0;
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 12px;
  }
</style>
