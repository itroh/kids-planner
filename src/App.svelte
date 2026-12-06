<script lang="ts">
  import type { Sortie } from "../scripts/sorties.ts";
  import { tick } from "svelte";
  import Carte from "./Carte.svelte";
  import MesEnvois from "./MesEnvois.svelte";
  import MesFavoris from "./MesFavoris.svelte";
  import Onglets from "./Onglets.svelte";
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
  // DEC-30 : #/carte déplie la carte ; #/gerer, #/envois et #/masquees forment l'onglet « Gérer » (connexion si besoin).
  const ecran = $derived.by(() => {
    if (route === "#/favoris" || route === "#/carte") return route.slice(2);
    if (route === "#/envois" || route === "#/masquees" || route === "#/gerer") return connectee ? (route === "#/masquees" ? "masquees" : "envois") : "connexion";
    return "liste";
  });
  const gestion = $derived(ecran === "envois" || ecran === "masquees" || ecran === "connexion");
  let carte = $state<Carte>();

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
  // Sur la carte dépliée, la sortie touchée (par défaut la plus proche) s'affiche en bas.
  const surCarte = $derived(affichees.find((s) => s.id === choisie) ?? affichees[0]);

  function toutVoir() {
    ages = [];
    pilules = [];
  }

  function choisir(id: string) {
    choisie = id;
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
</script>

{#if ecran !== "carte"}
<header>
  {#if ecran === "liste"}
    <div class="barre">
      <p class="lieu">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
        {localise ? textes.autourDeToi : textes.autourDeNantes}
      </p>
      {#if !connectee}
        <a class="connexion" href="#/gerer" aria-label={textes.seConnecter} title={textes.seConnecter}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7" /></svg>
        </a>
      {/if}
    </div>
    <h1>{textes.promesse} <span class="etoile" aria-hidden="true">✦</span></h1>
    <div class="segments" role="radiogroup" aria-label="Jour">
      {#each jours as j, i (j)}
        <button role="radio" aria-checked={jour === j} onclick={() => (jour = j)}>{textes.jours[i]}</button>
      {/each}
    </div>
  {:else if ecran === "favoris"}
    <h1>{textes.mesFavoris}</h1>
  {:else}
    {#if connectee}
      <div class="barre">
        <span class="lieu">{textes.connectee}</span>
        <button class="lien" onclick={() => base.auth.signOut()}>{textes.deconnecter}</button>
      </div>
    {/if}
    <h1>{textes.gerer}</h1>
    {#if connectee}
      <nav class="segments" aria-label={textes.gerer}>
        <a href="#/envois" aria-current={ecran === "envois" ? "page" : undefined}>{textes.ongletEnvois}{aRevoir.size ? ` · ${textes.nbARevoir(aRevoir.size)}` : ""}</a>
        <a href="#/masquees" aria-current={ecran === "masquees" ? "page" : undefined}>{textes.sortiesMasquees} · {masquees.length}</a>
      </nav>
    {/if}
  {/if}
</header>
{/if}

{#if erreurEcriture}<p class="info alerte" role="alert">{textes.erreurEcriture}</p>{/if}

{#if ecran === "favoris"}
  <main class="feuille">
    <MesFavoris {favoris} aujourdhui={jours[0]!} {heure} retirer={basculerFavori} />
  </main>
{:else if ecran === "connexion"}
  <main class="feuille">
    <form onsubmit={connecter}>
      <label>{textes.email}<input type="email" autocomplete="username" required bind:value={email} /></label>
      <label>{textes.motDePasse}<input type="password" autocomplete="current-password" required bind:value={motDePasse} /></label>
      <button class="bouton" disabled={enConnexion}>{enConnexion ? textes.connexionEnCours : textes.connecter}</button>
      {#if erreurConnexion}<p class="message-erreur" role="alert">{erreurConnexion}</p>{/if}
    </form>
  </main>
{:else if ecran === "envois"}
  <main class="feuille">
    <MesEnvois {base} {captures} recharger={chargerCaptures} />
  </main>
{:else if ecran === "masquees"}
  <main class="feuille">
    {#if masquees.length === 0}<p class="info">{textes.aucuneMasquee}</p>{/if}
    <ol>
      {#each masquees as s (s.id)}
        <li class="masquee">
          <span><span class="info">{dateLongue(s.date)}{s.ville ? ` · ${s.ville}` : ""}</span><br /><strong>{s.titre}</strong></span>
          <button class="bouton secondaire" onclick={() => corriger(s.id, { masquee: false })}>{textes.reafficher}</button>
        </li>
      {/each}
    </ol>
  </main>
{:else if ecran === "carte"}
  <div class="plein-ecran">
    <Carte bind:this={carte} sorties={affichees} centre={position} choisie={surCarte?.id ?? null} choisir={(id) => (choisie = id)} />
    <div class="dessus">
      <div class="ligne">
        <a class="replier" href="#/">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 15l-6-6-6 6" /></svg>
          {textes.replier}
        </a>
        <div class="segments clair" role="radiogroup" aria-label="Jour">
          {#each jours as j, i (j)}
            <button role="radio" aria-checked={jour === j} aria-label={textes.jours[i]} onclick={() => (jour = j)}>{textes.joursCourts[i]}</button>
          {/each}
        </div>
      </div>
      <p class="compte-carte">{sorties === null ? textes.chargement : textes.nbSorties(affichees.length)}</p>
    </div>
    <div class="apercu">
      <button class="recentrer" onclick={() => carte?.recentrer()} aria-label={textes.recentrer} title={textes.recentrer}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></svg>
      </button>
      {#if surCarte}
        <SortieResume
          s={surCarte}
          aujourdhui={jours[0]!}
          {heure}
          {ages}
          choisie={true}
          favori={favoris.some((f) => f.id === surCarte.id)}
          basculerFavori={() => basculerFavori(surCarte)}
          corriger={connectee ? (c) => corriger(surCarte.id, c) : undefined}
          aRevoir={aRevoir.get(surCarte.id)}
        />
      {/if}
    </div>
  </div>
{/if}

<main class="feuille" hidden={ecran !== "liste"}>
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

  {#if ecran === "liste"}
    <a class="mini-carte" href="#/carte" aria-label={textes.deplierCarte}>
      <Carte sorties={affichees} centre={position} choisir={() => {}} mini />
      <span class="deplier" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
        {textes.deplierCarte}
      </span>
    </a>
  {/if}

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
    <h2 class="compte">{textes.jours[jours.indexOf(jour)]} <span>{textes.nbSorties(affichees.length)}</span></h2>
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

<Onglets actif={gestion ? "gerer" : ecran} nbFavoris={favoris.length} {connectee} nbARevoir={aRevoir.size} />

<style>
  :global(body) {
    margin: 0;
    background: #0f4c3a;
    color: #0f2a22;
    font-family: "Atkinson Hyperlegible", sans-serif;
    font-size: 1rem;
    line-height: 1.45;
  }
  header {
    color: #fff;
    padding: 20px 20px 48px;
    max-width: 720px;
    margin: 0 auto;
    display: grid;
    gap: 14px;
  }
  header h1 {
    font-family: "Bricolage Grotesque", sans-serif;
    font-weight: 800;
    font-size: 2.1rem;
    line-height: 1.02;
    letter-spacing: -0.025em;
    margin: 0;
    max-width: 12ch;
  }
  .etoile {
    color: #ff8fb8;
  }
  .barre {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }
  .lieu {
    justify-self: start;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    margin: 0;
    padding: 0 12px 0 10px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.14);
    font-size: 0.875rem;
    font-weight: 700;
  }
  .lieu svg {
    width: 16px;
    height: 16px;
  }
  svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .lien {
    min-height: 44px;
    color: #fff;
    font: inherit;
    font-weight: 700;
    background: none;
    border: 0;
    padding: 0;
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  /* Le choix du jour et les onglets de la gestion : une rangée segmentée. */
  .segments {
    display: grid;
    grid-auto-columns: minmax(0, 1fr);
    grid-auto-flow: column;
    gap: 4px;
    padding: 4px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.12);
  }
  .segments button,
  .segments a {
    min-height: 44px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: #fff;
    font: inherit;
    font-weight: 700;
    font-size: 0.9375rem;
    white-space: nowrap;
    display: grid;
    place-items: center;
    text-decoration: none;
    cursor: pointer;
  }
  .segments [aria-checked="true"],
  .segments [aria-current="page"] {
    background: #fff;
    color: #0f4c3a;
  }
  .segments.clair {
    background: #fff;
    box-shadow: 0 4px 14px rgba(15, 42, 34, 0.14);
  }
  .segments.clair button {
    color: #0f4c3a;
    font-size: 0.875rem;
  }
  .segments.clair [aria-checked="true"] {
    background: #0f4c3a;
    color: #fff;
  }
  .feuille {
    position: relative;
    background: #fff;
    border-radius: 28px 28px 0 0;
    margin: -28px auto 0;
    min-height: calc(100vh - 200px);
    padding: 24px 20px 112px;
    max-width: 720px;
    box-sizing: border-box;
    display: grid;
    align-content: start;
    gap: 16px;
  }
  .feuille[hidden] {
    display: none;
  }
  .sources {
    font-size: 0.875rem;
  }
  .info {
    margin: 0;
    color: #4a5f57;
  }
  .compte {
    margin: 8px 0 -4px;
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-family: "Bricolage Grotesque", sans-serif;
    font-weight: 800;
    font-size: 1.3rem;
  }
  .compte span {
    font-family: "Atkinson Hyperlegible", sans-serif;
    font-weight: 400;
    font-size: 0.875rem;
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
    font-size: 0.875rem;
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
    scrollbar-width: none;
    margin: 0 -20px;
    padding: 0 20px 2px;
  }
  .puces button,
  .bouton {
    flex: none;
    min-height: 44px;
    padding: 0 16px;
    border-radius: 999px;
    border: 2px solid #d5e2dc;
    background: #fff;
    color: #0f2a22;
    font: inherit;
    font-weight: 700;
    white-space: nowrap;
    cursor: pointer;
  }
  .bouton {
    border-color: #0f4c3a;
    color: #0f4c3a;
  }
  .puces button[aria-pressed="true"],
  .bouton:not(.secondaire) {
    border-color: #0f4c3a;
    background: #0f4c3a;
    color: #fff;
  }
  .mini-carte {
    position: relative;
    display: block;
    height: 96px;
    border-radius: 20px;
    overflow: hidden;
    isolation: isolate;
  }
  .deplier {
    position: absolute;
    right: 10px;
    bottom: 10px;
    z-index: 1000;
    display: flex;
    align-items: center;
    gap: 6px;
    height: 36px;
    padding: 0 14px;
    border-radius: 999px;
    background: #fff;
    color: #0f4c3a;
    font-weight: 700;
    font-size: 0.875rem;
    box-shadow: 0 2px 8px rgba(15, 42, 34, 0.12);
  }
  .deplier svg {
    width: 16px;
    height: 16px;
  }
  .plein-ecran {
    position: fixed;
    inset: 0;
    isolation: isolate;
  }
  .dessus {
    position: absolute;
    top: 16px;
    left: 16px;
    right: 16px;
    z-index: 1000;
    display: grid;
    gap: 10px;
    justify-items: start;
    max-width: 480px;
    margin: 0 auto;
  }
  .ligne {
    justify-self: stretch;
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .ligne .segments {
    flex: 1;
  }
  .replier {
    flex: none;
    min-height: 44px;
    padding: 0 16px 0 12px;
    border-radius: 999px;
    background: #0f4c3a;
    color: #fff;
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 700;
    text-decoration: none;
    box-shadow: 0 4px 14px rgba(15, 42, 34, 0.2);
  }
  .replier svg,
  .recentrer svg {
    width: 20px;
    height: 20px;
  }
  .compte-carte {
    margin: 0;
    padding: 4px 12px;
    border-radius: 999px;
    background: #fff;
    color: #0f4c3a;
    font-size: 0.875rem;
    font-weight: 700;
    box-shadow: 0 4px 14px rgba(15, 42, 34, 0.14);
  }
  .recentrer {
    justify-self: end;
    width: 48px;
    height: 48px;
    border-radius: 999px;
    border: 0;
    background: #fff;
    color: #0f4c3a;
    display: grid;
    place-items: center;
    box-shadow: 0 4px 14px rgba(15, 42, 34, 0.18);
    cursor: pointer;
  }
  .apercu {
    position: absolute;
    left: 16px;
    right: 16px;
    bottom: calc(max(16px, env(safe-area-inset-bottom)) + 76px);
    z-index: 1000;
    max-width: 480px;
    margin: 0 auto;
    display: grid;
    gap: 10px;
  }
  .apercu :global(article) {
    box-shadow: 0 12px 32px rgba(15, 42, 34, 0.22);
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
  .connexion {
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.14);
    color: #fff;
    display: grid;
    place-items: center;
  }
  .connexion svg {
    width: 22px;
    height: 22px;
  }
  form {
    display: grid;
    gap: 12px;
    max-width: 360px;
  }
  form .bouton {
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
    background: #ffe3ee;
    color: #2a0d18;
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
    gap: 12px;
    border: 1px solid #d5e2dc;
    border-radius: 22px;
    padding: 14px;
  }
  .alerte {
    max-width: 720px;
    margin: 0 auto 36px;
    padding: 12px 16px;
    border-radius: 14px;
    background: #fff;
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 12px;
  }
  a:focus-visible,
  button:focus-visible,
  input:focus-visible {
    outline: 3px solid #ff8fb8;
    outline-offset: 2px;
  }
</style>
