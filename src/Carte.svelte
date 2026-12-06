<script lang="ts">
  import { untrack } from "svelte";
  import L from "leaflet";
  import "leaflet/dist/leaflet.css";
  import type { SortieAffichee } from "./lib/affichage.ts";
  import type { Point } from "./lib/geo.ts";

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
      const choisi = s.id === choisie;
      const taille = mini ? 16 : choisi ? 34 : 24;
      // Des ronds dessinés plutôt que des images : rien à charger ; vert jardin, la sortie touchée en rose (DEC-31).
      const html = `<span class="point${choisi ? " choisi" : ""}"></span>`;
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
    display: block;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    border-radius: 50%;
    border: 3px solid #fff;
    background: #0f4c3a;
    box-shadow: 0 3px 10px rgba(15, 42, 34, 0.25);
  }
  :global(.repere .point.choisi) {
    background: #ff8fb8;
    border-width: 4px;
  }
  :global(.repere:focus-visible) {
    outline: 3px solid #ff8fb8;
    outline-offset: 2px;
    border-radius: 50%;
  }
</style>
