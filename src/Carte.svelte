<script lang="ts">
  import { untrack } from "svelte";
  import L from "leaflet";
  import "leaflet/dist/leaflet.css";
  import type { SortieAffichee } from "./lib/affichage.ts";
  import type { Point } from "./lib/geo.ts";

  let { sorties, centre, choisir }: { sorties: SortieAffichee[]; centre: Point; choisir: (id: string) => void } = $props();

  let conteneur: HTMLDivElement;
  let carte: L.Map | undefined;
  const reperes = L.layerGroup();

  $effect(() => {
    const depart = untrack(() => centre); // la carte se crée une fois ; le recentrage est l'effet suivant
    carte = L.map(conteneur, { zoomControl: false }).setView([depart.lat, depart.lon], 11);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(carte);
    reperes.addTo(carte);
    return () => carte?.remove();
  });

  $effect(() => {
    carte?.setView([centre.lat, centre.lon], carte.getZoom());
  });

  $effect(() => {
    reperes.clearLayers();
    for (const s of sorties) {
      // Des ronds dessinés plutôt que des icônes image : rien à charger, et la couleur suit DESIGN.md.
      L.circleMarker([s.lat, s.lon], { radius: 7, color: "#FFFFFF", weight: 2, fillColor: "#0F4C3A", fillOpacity: 1 })
        .bindTooltip(s.titre)
        .on("click", () => choisir(s.id))
        .addTo(reperes);
    }
  });
</script>

<div class="carte" bind:this={conteneur} role="region" aria-label="Carte des sorties"></div>

<style>
  .carte {
    height: 32vh;
    min-height: 180px;
    max-height: 360px;
    border-radius: 14px;
    overflow: hidden;
  }
</style>
