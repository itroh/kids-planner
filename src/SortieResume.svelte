<script lang="ts">
  import PourQui from "./PourQui.svelte";
  import { age, distance, horaire, type SortieAffichee } from "./lib/affichage.ts";
  import type { Correction } from "./lib/corrections.ts";
  import { textes } from "./textes.ts";

  let {
    s, aujourdhui, heure, ages, choisie, favori, basculerFavori, corriger, aRevoir,
  }: {
    s: SortieAffichee; aujourdhui: string; heure: string; ages: number[]; choisie: boolean; favori: boolean; basculerFavori: () => void;
    corriger?: (c: Correction) => void; // seulement quand la gérante est connectée
    aRevoir?: string; // le motif, quand une capture a été publiée avec un doute (DEC-28) ; vu seulement par la gérante
  } = $props();

  let copie = $state(false);
  let edition = $state(false);
  const AGES_POSSIBLES = Array.from({ length: 13 }, (_, i) => i);
  const versAge = (v: string) => (v === "" ? null : Number(v));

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
  <p class="quand">
    <span>{horaire(s, aujourdhui, heure)}</span>
    <span>{distance(s.km)}{s.ville ? ` · ${s.ville}` : ""}</span>
  </p>
  <h2>{s.titre}</h2>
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
  {#if s.description}<p class="description">{s.description}</p>{/if}

  <div class="actions">
    {#if lien}<a class="bouton" href={lien.href} target="_blank" rel="noopener">{lien.texte}</a>{/if}
    <span class="pictos">
      <a href={itineraire} target="_blank" rel="noopener" aria-label={textes.yAller} title={textes.yAller}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
      </a>
      <button onclick={partager} aria-label={textes.partager} title={textes.partager}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4" /></svg>
      </button>
      {#if corriger}
      <button onclick={() => (edition = !edition)} aria-expanded={edition} aria-label={textes.modifier} title={textes.modifier}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></svg>
      </button>
      {/if}
      <button
        onclick={basculerFavori}
        aria-pressed={favori}
        aria-label={favori ? textes.retirerFavori : textes.garderFavori}
        title={favori ? textes.retirerFavori : textes.garderFavori}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" class:plein={favori}><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" /></svg>
      </button>
    </span>
  </div>
  {#if copie}<p class="discret" role="status">{textes.lienCopie}</p>{/if}
  {#if edition && corriger}
    <div class="edition">
      <label>
        {textes.ageMinimum}
        <select value={s.ageMin ?? ""} onchange={(e) => corriger({ ageMin: versAge(e.currentTarget.value) })}>
          <option value="">{textes.nonPrecise}</option>
          {#each AGES_POSSIBLES as a (a)}<option value={a}>{textes.ageEnfant(a)}</option>{/each}
        </select>
      </label>
      <label>
        {textes.ageMaximum}
        <select value={s.ageMax ?? ""} onchange={(e) => corriger({ ageMax: versAge(e.currentTarget.value) })}>
          <option value="">{textes.nonPrecise}</option>
          {#each AGES_POSSIBLES as a (a)}<option value={a}>{textes.ageEnfant(a)}</option>{/each}
        </select>
      </label>
      <button class="secondaire" onclick={() => corriger({ masquee: true })}>{textes.masquer}</button>
      <button class="secondaire" onclick={() => (edition = false)}>{textes.fermer}</button>
    </div>
  {/if}
</article>

<style>
  article {
    background: #fff;
    border: 1px solid #d5e2dc;
    border-radius: 14px;
    padding: 16px;
    display: grid;
    gap: 8px;
    scroll-margin-top: 16px;
  }
  article.choisie {
    border: 2px solid #0f4c3a;
  }
  .quand {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    margin: 0;
    font-weight: 700;
    color: #0f4c3a;
  }
  .quand span:last-child {
    font-weight: 400;
    color: #4a5f57;
    text-align: right;
  }
  h2 {
    font-family: "Bricolage Grotesque", sans-serif;
    font-weight: 800;
    font-size: 1.25rem;
    line-height: 1.2;
    margin: 0;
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
    border: 1px solid #0f4c3a;
    border-radius: 999px;
    padding: 2px 10px;
    font-size: 0.875rem;
  }
  .etiquettes .gratuit {
    background: #ff8fb8;
    border-color: #ff8fb8;
    color: #2a0d18;
    font-weight: 700;
  }
  .etiquettes .a-revoir {
    border-style: dashed;
    font-weight: 700;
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
    flex-wrap: wrap;
  }
  .bouton {
    min-height: 44px;
    display: inline-flex;
    align-items: center;
    padding: 0 20px;
    border-radius: 999px;
    background: #0f4c3a;
    color: #fff;
    font-weight: 700;
    text-decoration: none;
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
  .pictos svg {
    width: 22px;
    height: 22px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .pictos svg.plein {
    fill: #ff8fb8;
  }
  .bouton:focus-visible,
  .pictos a:focus-visible,
  .pictos button:focus-visible {
    outline: 3px solid #ff8fb8;
    outline-offset: 2px;
  }
  .discret {
    margin: 0;
    color: #4a5f57;
  }
  .edition {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: end;
  }
  .edition label {
    display: grid;
    gap: 4px;
    font-weight: 700;
    font-size: 0.875rem;
  }
  .edition select,
  .secondaire {
    min-height: 44px;
    padding: 0 12px;
    border-radius: 999px;
    border: 2px solid #0f4c3a;
    background: #fff;
    color: #0f4c3a;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }
  .edition select:focus-visible,
  .secondaire:focus-visible {
    outline: 3px solid #ff8fb8;
    outline-offset: 2px;
  }
</style>
