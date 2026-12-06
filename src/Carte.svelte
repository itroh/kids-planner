<script lang="ts">
  import { untrack } from "svelte";
  import L from "leaflet";
  import "leaflet/dist/leaflet.css";
  import type { SortieAffichee } from "./lib/affichage.ts";
  import type { Point } from "./lib/geo.ts";
  import { stylePilule } from "./lib/pilules.ts";

  // mini : l'aperçu replié de la liste, sans geste ; le lien qui l'entoure ouvre la carte dépliée (DEC-30).
  let {
    sorties, centre, choisir, choisie = null, mini = false,
  }: { sorties: SortieAffichee[]; centre: Point; choisir: (id: string) => void; choisie?: string | null; mini?: boolean } = $props();

  let conteneur: HTMLDivElement;
  let carte: L.Map | undefined;
  const reperes = L.layerGroup();

  $effect(() => {
    const depart = untrack(() => centre); // la carte se crée une fois ; le recentrage est l'effet suivant
    const fige = untrack(() => mini);
    carte = L.map(conteneur, {
      zoomControl: false, attributionControl: !fige, dragging: !fige, touchZoom: !fige, scrollWheelZoom: !fige,
      doubleClickZoom: !fige, boxZoom: !fige, keyboard: !fige,
    }).setView([depart.lat, depart.lon], fige ? 10 : 11);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(carte);
    reperes.addTo(carte);
    return () => carte?.remove();
  });

  export function recentrer() {
    carte?.setView([centre.lat, centre.lon], 12);
  }

  $effect(() => {
    carte?.setView([centre.lat, centre.lon], carte.getZoom());
  });

  $effect(() => {
    reperes.clearLayers();
    for (const s of sorties) {
      const { teinte, picto } = stylePilule(s);
      const choisi = s.id === choisie;
      const taille = mini ? 22 : choisi ? 52 : 40;
      // Des pastilles dessinées plutôt que des images : rien à charger, la teinte suit la pilule (DESIGN.md).
      const html = `<span class="point${choisi ? " choisi" : ""}" style="background:${choisi ? "#0F4C3A" : teinte}">${
        mini ? "" : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${picto}"/></svg>`
      }</span>`;
      L.marker([s.lat, s.lon], {
        icon: L.divIcon({ html, className: "repere", iconSize: [taille, taille] }),
        title: s.titre,
        alt: s.titre,
        keyboard: !mini,
        interactive: !mini,
        zIndexOffset: choisi ? 1000 : 0,
      })
        .on("click", () => choisir(s.id))
        .addTo(reperes);
    }
  });
</script>

<div class="carte" class:mini bind:this={conteneur} role={mini ? undefined : "region"} aria-label={mini ? undefined : "Carte des sorties"} aria-hidden={mini || undefined}></div>

<style>
  .carte {
    height: 100%;
    background: #e8f2ec;
  }
  .mini {
    pointer-events: none;
  }
  :global(.repere .point) {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    border-radius: 50%;
    border: 3px solid #fff;
    box-shadow: 0 4px 12px rgba(15, 42, 34, 0.25);
    color: #0f4c3a;
  }
  :global(.repere .point.choisi) {
    color: #fff;
  }
  :global(.repere svg) {
    width: 55%;
    height: 55%;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  :global(.repere:focus-visible) {
    outline: 3px solid #ff8fb8;
    outline-offset: 2px;
    border-radius: 50%;
  }
</style>
