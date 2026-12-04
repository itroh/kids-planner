<script lang="ts">
  import type { Sortie } from "../scripts/sorties.ts";
  import { dateLongue, horaire } from "./lib/affichage.ts";
  import { textes } from "./textes.ts";

  let { favoris, aujourdhui, heure, retirer }: { favoris: Sortie[]; aujourdhui: string; heure: string; retirer: (s: Sortie) => void } =
    $props();
</script>

<section>
  <a class="retour" href="#/">
    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" /></svg>
    {textes.retour}
  </a>
  <h1>{textes.mesFavoris}</h1>

  {#if favoris.length === 0}
    <p class="discret">{textes.aucunFavori}</p>
  {:else}
    <ol>
      {#each favoris as s (s.id)}
        <li>
          <a class="sortie" href={`#/sortie/${encodeURIComponent(s.id)}`}>
            <span class="quand">{dateLongue(s.date)} · {horaire(s, aujourdhui, heure)}</span>
            <span class="titre">{s.titre}</span>
            {#if s.ville}<span class="discret">{s.ville}</span>{/if}
          </a>
          <button onclick={() => retirer(s)} aria-label={`${textes.retirerFavori} : ${s.titre}`} title={textes.retirerFavori}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" /></svg>
          </button>
        </li>
      {/each}
    </ol>
  {/if}
</section>

<style>
  section {
    display: grid;
    gap: 16px;
  }
  .retour {
    justify-self: start;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 44px;
    color: #0f4c3a;
    font-weight: 700;
    text-decoration: none;
  }
  .retour svg {
    width: 18px;
    height: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
  }
  h1 {
    font-family: "Bricolage Grotesque", sans-serif;
    font-weight: 800;
    font-size: 1.75rem;
    margin: 0;
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 12px;
  }
  li {
    display: flex;
    gap: 12px;
    align-items: center;
    border: 1px solid #d5e2dc;
    border-radius: 14px;
    padding: 12px 12px 12px 16px;
  }
  .sortie {
    flex: 1;
    display: grid;
    gap: 2px;
    color: inherit;
    text-decoration: none;
    min-height: 44px;
  }
  .quand {
    font-weight: 700;
    color: #0f4c3a;
  }
  .titre {
    font-family: "Bricolage Grotesque", sans-serif;
    font-weight: 800;
    font-size: 1.1rem;
  }
  button {
    width: 48px;
    height: 48px;
    flex: none;
    display: grid;
    place-items: center;
    border-radius: 999px;
    border: 2px solid #0f4c3a;
    background: #fff;
    cursor: pointer;
    padding: 0;
  }
  button svg {
    width: 24px;
    height: 24px;
    fill: #ff8fb8;
    stroke: #0f4c3a;
    stroke-width: 2;
    stroke-linejoin: round;
  }
  .retour:focus-visible,
  .sortie:focus-visible,
  button:focus-visible {
    outline: 3px solid #ff8fb8;
    outline-offset: 2px;
  }
  .discret {
    margin: 0;
    color: #4a5f57;
  }
</style>
