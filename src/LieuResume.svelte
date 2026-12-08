<script lang="ts">
  import { distance, type LieuAffiche } from "./lib/affichage.ts";
  import { picto } from "./lib/pictos.ts";
  import { textes } from "./textes.ts";

  // Un lieu ouvert sans programmation (DEC-38) : ce qu'il est, à quelle distance, jusqu'à quand il est ouvert.
  let { l, choisie }: { l: LieuAffiche; choisie: boolean } = $props();

  const itineraire = $derived(`https://www.google.com/maps/dir/?api=1&destination=${l.lat},${l.lon}`);
</script>

<article id={l.id} class:choisie>
  <span class="vignette"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={picto(l.type)} /></svg></span>
  <div class="texte">
    <h2>{l.nom}</h2>
    <p class="discret">{l.type} · {distance(l.km)}{l.ville ? ` · ${l.ville}` : ""}</p>
    <p class="ouvert">{l.ouverture}</p>
  </div>
  <a class="picto" href={itineraire} target="_blank" rel="noopener" data-mesure="y-aller-lieu" aria-label={textes.yAller} title={textes.yAller}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
  </a>
  {#if l.lien}
    <a class="bouton" href={l.lien} target="_blank" rel="noopener" data-mesure="voir-lieu" aria-label={textes.voirLieu} title={textes.voirLieu}>{textes.voir}</a>
  {/if}
</article>

<style>
  article {
    display: grid;
    grid-template-columns: 56px minmax(0, 1fr) 44px;
    gap: 8px 16px;
    align-items: center;
    padding: 8px;
    margin: -8px;
    border-radius: 22px;
    scroll-margin-top: 16px;
  }
  article.choisie {
    background: rgba(15, 76, 58, 0.08);
  }
  .vignette {
    width: 56px;
    height: 56px;
    border-radius: 20px;
    background: rgba(15, 76, 58, 0.08);
    color: #0f4c3a;
    display: grid;
    place-items: center;
  }
  svg {
    width: 26px;
    height: 26px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .texte {
    display: grid;
    gap: 2px;
  }
  h2 {
    margin: 0;
    font-family: "Bricolage Grotesque", sans-serif;
    font-weight: 600;
    font-size: 1.125rem;
    line-height: 1.2;
  }
  p {
    margin: 0;
    font-size: 0.875rem;
  }
  .discret {
    color: #4a5f57;
  }
  .ouvert {
    color: #0f4c3a;
    font-weight: 700;
  }
  .bouton {
    grid-column: 2;
    justify-self: start;
    min-height: 44px;
    display: inline-flex;
    align-items: center;
    padding: 0 18px;
    border-radius: 999px;
    background: #0f4c3a;
    color: #fff;
    font-weight: 700;
    text-decoration: none;
  }
  .picto {
    width: 44px;
    height: 44px;
    display: grid;
    place-items: center;
    color: #0f4c3a;
  }
  .picto svg {
    width: 22px;
    height: 22px;
  }
  a:focus-visible {
    outline: 3px solid #ff8fb8;
    outline-offset: 2px;
  }
</style>
