<script lang="ts" module>
  import type { Point } from "./lib/geo.ts";

  // Un repère : une sortie (sa photo quand elle en a une) ou un lieu (son pictogramme), DEC-39.
  export interface Repere extends Point {
    id: string;
    titre: string;
    image?: string | null;
    picto?: string;
  }
</script>

<script lang="ts">
  import { untrack } from "svelte";
  import L from "leaflet";
  import "leaflet/dist/leaflet.css";
  import { MarkerClusterGroup } from "leaflet.markercluster";

  // mini : l'aperçu replié de la liste, sans geste ; le lien qui l'entoure ouvre la carte dépliée (DEC-30).
  let {
    reperes: points, centre, choisir, choisie = null, mini = false,
  }: { reperes: Repere[]; centre: Point; choisir: (id: string) => void; choisie?: string | null; mini?: boolean } = $props();

  let conteneur: HTMLDivElement;
  let carte: L.Map | undefined;
  // Sur la carte dépliée, les repères proches se regroupent en une bulle qui dit leur nombre ;
  // elle s'ouvre au zoom ou au toucher. La mini-carte, figée, garde de simples points.
  const grouper = !untrack(() => mini);
  const reperes = grouper
    ? new MarkerClusterGroup({
        showCoverageOnHover: false,
        maxClusterRadius: 44,
        disableClusteringAtZoom: 16,
        iconCreateFunction: (g) => {
          const bulle = document.createElement("span");
          bulle.className = "grappe";
          bulle.textContent = String(g.getChildCount());
          return L.divIcon({ html: bulle, className: "repere", iconSize: [40, 40] });
        },
      })
    : L.layerGroup();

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
    // Les types du module visent aussi Leaflet 2 : vus depuis Leaflet 1.9, ils ne déclarent pas tout ce que le groupe sait faire.
    carte.addLayer(reperes as unknown as L.Layer);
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
    const marqueurs: L.Marker[] = [];
    for (const s of points) {
      const choisi = s.id === choisie;
      const avecPhoto = !!s.image && !mini;
      const taille = mini ? 16 : avecPhoto ? (choisi ? 60 : 44) : s.picto ? (choisi ? 48 : 30) : choisi ? 34 : 24;
      // Construit en éléments, pas en texte HTML : l'adresse de l'image vient des sources.
      const point = document.createElement("span");
      point.className = `point${choisi ? " choisi" : ""}${avecPhoto ? " photo" : ""}${s.picto && !mini ? " lieu" : ""}`;
      if (avecPhoto) {
        const img = document.createElement("img");
        img.src = s.image!;
        img.alt = "";
        point.append(img);
      } else if (s.picto && !mini) {
        point.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path /></svg>';
        point.querySelector("path")!.setAttribute("d", s.picto);
      }
      const marqueur = L.marker([s.lat, s.lon], {
        icon: L.divIcon({ html: point, className: "repere", iconSize: [taille, taille] }),
        title: s.titre,
        alt: s.titre,
        keyboard: !mini,
        interactive: !mini,
        zIndexOffset: choisi ? 1000 : 0,
      })
        .on("click", () => choisir(s.id));
      marqueurs.push(marqueur);
    }
    if (reperes instanceof MarkerClusterGroup) reperes.addLayers(marqueurs);
    else for (const m of marqueurs) reperes.addLayer(m);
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
  /* Une sortie avec photo : la photo en rond ; touchée, un contour rose (DEC-39). */
  :global(.repere .point.photo) {
    overflow: hidden;
    background: #fff;
  }
  :global(.repere .point.photo img) {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  :global(.repere .point.photo.choisi) {
    border-color: #ff8fb8;
  }
  /* Un lieu : rond blanc et pictogramme vert ; touché, vert plein. */
  :global(.repere .point.lieu) {
    display: grid;
    place-items: center;
    background: #fff;
    color: #0f4c3a;
  }
  :global(.repere .point.lieu.choisi) {
    background: #0f4c3a;
    border-color: #fff;
    color: #fff;
  }
  :global(.repere .point.lieu svg) {
    width: 55%;
    height: 55%;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  /* Une bulle de repères proches : rond blanc, contour et nombre en vert jardin. */
  :global(.repere .grappe) {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    border-radius: 50%;
    border: 2px solid #0f4c3a;
    background: #fff;
    color: #0f4c3a;
    font-weight: 700;
    font-size: 0.9375rem;
    box-shadow: 0 6px 18px rgba(15, 42, 34, 0.16);
  }
  :global(.repere:focus-visible) {
    outline: 3px solid #ff8fb8;
    outline-offset: 2px;
    border-radius: 50%;
  }
</style>
