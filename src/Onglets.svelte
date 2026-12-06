<script lang="ts">
  import { textes } from "./textes.ts";

  // La barre du bas (DEC-30) ; « Gérer » n'apparaît que pour la gérante connectée.
  let { actif, nbFavoris, connectee, nbARevoir }: { actif: string; nbFavoris: number; connectee: boolean; nbARevoir: number } = $props();

  const onglets = $derived([
    { id: "liste", href: "#/", texte: textes.ongletSorties, picto: "M4 8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM4 10h16M9 3v4M15 3v4" },
    { id: "carte", href: "#/carte", texte: textes.ongletCarte, picto: "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14" },
    { id: "favoris", href: "#/favoris", texte: textes.ongletFavoris, picto: "M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z", nb: nbFavoris, rose: true },
    ...(connectee ? [{ id: "gerer", href: "#/envois", texte: textes.ongletGerer, picto: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4", nb: nbARevoir, rose: false }] : []),
  ]);
</script>

<nav aria-label={textes.navigation} style:--colonnes={onglets.length}>
  {#each onglets as o (o.id)}
    <a href={o.href} aria-current={actif === o.id ? "page" : undefined}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={o.picto} /></svg>
      {o.texte}
      {#if o.nb}
        <span class="nb" class:rose={o.rose}>{o.nb}<span class="lecteur">{o.rose ? "" : ` ${textes.nbARevoir(o.nb)}`}</span></span>
      {/if}
    </a>
  {/each}
</nav>

<style>
  nav {
    position: fixed;
    left: 50%;
    bottom: max(16px, env(safe-area-inset-bottom));
    transform: translateX(-50%);
    width: calc(100% - 32px);
    max-width: 480px;
    height: 64px;
    box-sizing: border-box;
    padding: 0 6px;
    border-radius: 999px;
    background: #0f2a22;
    display: grid;
    grid-template-columns: repeat(var(--colonnes), minmax(0, 1fr));
    gap: 2px;
    align-items: center;
    box-shadow: 0 10px 30px rgba(15, 42, 34, 0.28);
    z-index: 1000; /* au-dessus de la carte Leaflet */
  }
  a {
    position: relative;
    height: 52px;
    border-radius: 999px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    color: #fff;
    font-size: 0.75rem;
    font-weight: 700;
    text-decoration: none;
  }
  a[aria-current="page"] {
    background: #fff;
    color: #0f4c3a;
  }
  a:focus-visible {
    outline: 3px solid #ff8fb8;
    outline-offset: 2px;
  }
  svg {
    width: 20px;
    height: 20px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .nb {
    position: absolute;
    top: 2px;
    left: 50%;
    margin-left: 6px;
    min-width: 18px;
    height: 18px;
    box-sizing: border-box;
    padding: 0 4px;
    border-radius: 999px;
    border: 1.5px dashed #fff;
    background: #0f2a22;
    color: #fff;
    font-size: 0.6875rem;
    display: grid;
    place-items: center;
  }
  a[aria-current="page"] .nb {
    border-color: #0f4c3a;
    background: #fff;
    color: #0f4c3a;
  }
  .nb.rose {
    border: 0;
    background: #ff8fb8;
    color: #2a0d18;
  }
  .lecteur {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
