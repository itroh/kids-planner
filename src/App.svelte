<script lang="ts">
  import type { Sortie } from "../scripts/sorties.ts";
  import { tick } from "svelte";
  import Carte from "./Carte.svelte";
  import MesFavoris from "./MesFavoris.svelte";
  import SortieResume from "./SortieResume.svelte";
  import * as favorisStockes from "./lib/favoris.ts";
  import { filtrer, heureDeParis, sortiesDuJour, troisJours } from "./lib/affichage.ts";
  import { NANTES, type Point } from "./lib/geo.ts";
  import { textes } from "./textes.ts";

  const maintenant = new Date();
  const jours = troisJours(maintenant);
  const heure = heureDeParis(maintenant);

  let sorties = $state<Sortie[] | null>(null);
  let erreur = $state(false);
  let jour = $state(jours[0]!);
  let position = $state<Point>(NANTES);
  let localise = $state(false);
  let choisie = $state<string | null>(null);
  let ages = $state<number[]>([]);
  let pilules = $state<string[]>([]);
  let favoris = $state<Sortie[]>(favorisStockes.lire(jours[0]!));

  // Deux écrans : la liste, et Mes favoris par-dessus (la liste reste montée pour garder filtres et carte).
  // Un lien partagé ou un favori (#/sortie/<id>) ouvre la liste sur le bon jour, la sortie encadrée.
  let route = $state(location.hash);
  let introuvable = $state(false);
  let scrollListe = 0;
  addEventListener("hashchange", () => {
    if (route !== "#/favoris") scrollListe = scrollY;
    route = location.hash;
    requestAnimationFrame(() => scrollTo(0, ecran === "liste" ? scrollListe : 0));
  });
  const ecran = $derived(route === "#/favoris" ? "favoris" : "liste");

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

  fetch("sorties.json") // relatif : le site vit sous /kids-planner/ sur GitHub Pages
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((d: { sorties: Sortie[] }) => (sorties = d.sorties))
    .catch(() => (erreur = true));

  // DEC-06 : on demande la position sans bloquer ; sans réponse, on reste centré sur Nantes.
  navigator.geolocation?.getCurrentPosition((p) => {
    position = { lat: p.coords.latitude, lon: p.coords.longitude };
    localise = true;
  });

  const affichees = $derived(sorties ? filtrer(sortiesDuJour(sorties, jour, position, maintenant), ages, pilules) : []);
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
  <a class="lien-favoris" href="#/favoris">{textes.mesFavoris}{favoris.length ? ` (${favoris.length})` : ""}</a>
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
{/if}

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
  .lien-favoris {
    justify-self: end;
    min-height: 44px;
    display: inline-flex;
    align-items: center;
    color: #fff;
    font-weight: 700;
  }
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
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 12px;
  }
</style>
