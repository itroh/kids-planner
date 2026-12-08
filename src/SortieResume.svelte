<script lang="ts">
  import Correction from "./Correction.svelte";
  import PourQui from "./PourQui.svelte";
  import { age, distance, horaire, type SortieAffichee } from "./lib/affichage.ts";
  import { picto } from "./lib/pictos.ts";
  import type { Correction as Changement } from "./lib/corrections.ts";
  import { textes } from "./textes.ts";

  let {
    s, aujourdhui, heure, ages, choisie, favori, basculerFavori, corriger, aRevoir, sansDescription = false,
  }: {
    s: SortieAffichee; aujourdhui: string; heure: string; ages: number[]; choisie: boolean; favori: boolean; basculerFavori: () => void;
    corriger?: (c: Changement) => void; // seulement quand la gérante est connectée
    aRevoir?: string; // le motif, quand une capture a été publiée avec un doute (DEC-28) ; vu seulement par la gérante
    sansDescription?: boolean; // l'aperçu sur la carte dépliée reste court (DEC-31)
  } = $props();

  let copie = $state(false);
  let edition = $state(false);

  const lien = $derived(
    s.lienOrganisateur ? { href: s.lienOrganisateur, texte: textes.voirOrganisateur }
    : s.lienSource ? { href: s.lienSource, texte: textes.voirAgenda }
    : null,
  );
  // shortcut: le lien universel Google Maps ouvre l'appli de plans installée ; à revoir si les parents sur iPhone préfèrent Plans.
  const itineraire = $derived(`https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}`);
  const lienPartage = $derived(`${location.origin}${location.pathname}#/sortie/${encodeURIComponent(s.id)}`);

  async function partager() {
    if (navigator.share) {
      await navigator.share({ title: s.titre, url: lienPartage }).catch(() => {}); // le parent a fermé le partage
    } else {
      await navigator.clipboard.writeText(lienPartage);
      copie = true;
    }
  }
</script>

<article id={s.id} class:choisie>
  <!-- DEC-39 : la photo de la source en vignette ; sans photo, le pictogramme du type. -->
  <div class="haut">
    {#if s.image}
      <img class="vignette" src={s.image} alt="" loading="lazy" />
    {:else}
      <span class="vignette"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={picto(s.pilule)} /></svg></span>
    {/if}
    <div class="texte">
      <p class="quand">{horaire(s, aujourdhui, heure)}</p>
      <!-- DEC-42 : le titre couvre toute la fiche et mène au site ; il compte l'activation (DEC-20). -->
      <h2>{#if lien}<a href={lien.href} target="_blank" rel="noopener" data-mesure="activation" title={lien.texte}>{s.titre}</a>{:else}{s.titre}{/if}</h2>
      <p class="discret">{[s.lieu, s.ville].filter(Boolean).join(", ")}{s.lieu || s.ville ? " · " : ""}{distance(s.km)}</p>
    </div>
  </div>
  <ul class="etiquettes">
    <li>{age(s)}</li>
    {#if s.pilule}<li>{s.pilule}</li>{/if}
    {#if s.gratuit}<li class="gratuit">{textes.gratuit}</li>{/if}
    {#if s.reservation}<li>{textes.reservation}</li>{/if}
    {#if s.complet}<li class="complet">{textes.complet}</li>{/if}
    {#if aRevoir !== undefined}<li class="a-revoir"><a href="#/envois">{textes.aRevoir}</a></li>{/if}
  </ul>
  {#if aRevoir}<p class="discret">{aRevoir}</p>{/if}
  <PourQui {s} {ages} />
  {#if s.description && !sansDescription}<p class="description">{s.description}</p>{/if}

  <div class="actions">
    <span class="pictos">
      <a href={itineraire} target="_blank" rel="noopener" data-mesure="y-aller" aria-label={textes.yAller} title={textes.yAller}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
      </a>
      <button onclick={partager} data-mesure="partage" aria-label={textes.partager} title={textes.partager}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4" /></svg>
      </button>
      {#if corriger}
      <button onclick={() => (edition = true)} aria-haspopup="dialog" aria-label={textes.modifier} title={textes.modifier}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></svg>
      </button>
      {/if}
      <button
        onclick={basculerFavori}
        data-mesure="favori"
        aria-pressed={favori}
        aria-label={favori ? textes.retirerFavori : textes.garderFavori}
        title={favori ? textes.retirerFavori : textes.garderFavori}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" class:plein={favori}><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" /></svg>
      </button>
    </span>
  </div>
  {#if copie}<p class="discret" role="status">{textes.lienCopie}</p>{/if}
  {#if edition && corriger}<Correction {s} {corriger} fermer={() => (edition = false)} />{/if}
</article>

<style>
  article {
    display: grid;
    gap: 8px;
    padding: 8px;
    margin: -8px;
    border-radius: 22px;
    scroll-margin-top: 16px;
  }
  article.choisie {
    background: rgba(15, 76, 58, 0.08);
  }
  .haut {
    display: grid;
    grid-template-columns: 88px minmax(0, 1fr);
    gap: 16px;
    align-items: start;
  }
  .vignette {
    width: 88px;
    height: 88px;
    border-radius: 22px;
    object-fit: cover;
    display: grid;
    place-items: center;
    background: rgba(15, 76, 58, 0.08);
    color: #0f4c3a;
  }
  .vignette svg {
    width: 32px;
    height: 32px;
    stroke-width: 1.6;
  }
  .texte {
    display: grid;
    gap: 4px;
    padding-top: 2px;
  }
  svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .pictos svg {
    width: 22px;
    height: 22px;
  }
  .quand {
    margin: 0;
    font-size: 0.9375rem;
    font-weight: 700;
    color: #0f4c3a;
  }
  h2 {
    font-family: "Bricolage Grotesque", sans-serif;
    font-weight: 600;
    font-size: 1.125rem;
    line-height: 1.2;
    margin: 0;
  }
  /* DEC-42 : toute la fiche mène au site ; les actions restent au-dessus. */
  article {
    position: relative;
  }
  h2 a {
    color: inherit;
    text-decoration: none;
  }
  h2 a::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
  }
  .pictos,
  .a-revoir a {
    position: relative;
    z-index: 1;
  }
  @media (hover: hover) {
    article:has(h2 a):hover::before {
      content: "";
      position: absolute;
      left: -6px;
      top: 12px;
      bottom: 12px;
      width: 3px;
      border-radius: 2px;
      background: #0f4c3a;
    }
    .pictos a:hover,
    .pictos button:hover {
      background: #fff;
    }
  }
  .etiquettes {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .etiquettes li {
    border: 1px solid #d5e2dc;
    border-radius: 999px;
    padding: 2px 10px;
    font-size: 0.8125rem;
    color: #0f2a22;
  }
  .etiquettes .gratuit {
    background: #ff8fb8;
    border-color: #ff8fb8;
    color: #2a0d18;
    font-weight: 700;
  }
  .etiquettes .a-revoir {
    border-style: dashed;
    border-color: #0f2a22;
    color: #0f2a22;
  }
  .etiquettes .a-revoir a {
    color: inherit;
  }
  .etiquettes .complet {
    background: #0f2a22;
    border-color: #0f2a22;
    color: #fff;
  }
  .description {
    margin: 0;
    font-size: 0.875rem;
    color: #4a5f57;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .pictos {
    display: flex;
    margin-left: auto;
  }
  .pictos a,
  .pictos button {
    width: 44px;
    height: 44px;
    display: grid;
    place-items: center;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: #0f4c3a;
    cursor: pointer;
    padding: 0;
  }
  .pictos svg.plein {
    fill: #ff8fb8;
    stroke: #ff8fb8;
  }
  h2 a:focus-visible {
    outline: none;
  }
  h2 a:focus-visible::after,
  .pictos a:focus-visible,
  .pictos button:focus-visible {
    outline: 3px solid #ff8fb8;
    outline-offset: 2px;
  }
  .discret {
    margin: 0;
    font-size: 0.875rem;
    color: #4a5f57;
  }
</style>
