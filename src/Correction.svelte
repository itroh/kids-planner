<script lang="ts">
  import type { Sortie } from "../scripts/sorties.ts";
  import type { Correction } from "./lib/corrections.ts";
  import { textes } from "./textes.ts";

  // Le panneau du crayon (gérante) : il remonte du bas, le même dans la liste et sur la carte (DEC-30).
  let { s, corriger, fermer }: { s: Sortie; corriger: (c: Correction) => void; fermer: () => void } = $props();

  let panneau: HTMLDialogElement;
  let enregistre = $state(false);
  const AGES: (number | null)[] = [null, ...Array.from({ length: 13 }, (_, i) => i)];

  $effect(() => {
    panneau.showModal();
  });

  function choisir(c: Correction) {
    corriger(c);
    enregistre = true;
  }
</script>

<!-- Un appui hors du panneau (sur le fond assombri) le ferme, comme la touche Échap. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog bind:this={panneau} aria-labelledby="titre-correction" onclose={fermer} onclick={(e) => e.target === panneau && panneau.close()}>
  <div class="poignee" aria-hidden="true"></div>
  <div class="tete">
    <div>
      <p class="discret">{textes.modifier}</p>
      <h2 id="titre-correction">{s.titre}</h2>
    </div>
    <button class="fermer" onclick={() => panneau.close()} aria-label={textes.fermer}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
    </button>
  </div>

  {#each [{ cle: "ageMin", libelle: textes.ageMinimum, valeur: s.ageMin }, { cle: "ageMax", libelle: textes.ageMaximum, valeur: s.ageMax }] as champ (champ.cle)}
    <fieldset>
      <legend>{champ.libelle}</legend>
      <div class="puces">
        {#each AGES as a (a)}
          <button aria-pressed={champ.valeur === a} onclick={() => choisir({ [champ.cle]: a })}>
            {a === null ? textes.nonPrecise : textes.ageEnfant(a)}
          </button>
        {/each}
      </div>
    </fieldset>
  {/each}

  <p class="statut" role="status">{enregistre ? textes.enregistre : ""}</p>
  <hr />
  <button class="secondaire" onclick={() => corriger({ masquee: true })}>{textes.masquer}</button>
  <button class="principal" onclick={() => panneau.close()}>{textes.fermer}</button>
</dialog>

<style>
  dialog {
    width: 100%;
    max-width: 480px;
    margin: auto auto 0;
    box-sizing: border-box;
    border: 0;
    border-radius: 28px 28px 0 0;
    padding: 10px 20px 28px;
    display: grid;
    gap: 14px;
    color: #0f2a22;
    font: inherit;
  }
  dialog::backdrop {
    background: rgba(15, 42, 34, 0.45);
  }
  .poignee {
    width: 40px;
    height: 5px;
    border-radius: 3px;
    background: #d5e2dc;
    justify-self: center;
  }
  .tete {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
  }
  .discret {
    margin: 0;
    font-size: 0.875rem;
    font-weight: 700;
    color: #4a5f57;
  }
  h2 {
    margin: 0;
    font-family: "Bricolage Grotesque", sans-serif;
    font-weight: 800;
    font-size: 1.25rem;
    line-height: 1.15;
  }
  .fermer {
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: 999px;
    border: 0;
    background: #f2f7f4;
    display: grid;
    place-items: center;
    cursor: pointer;
  }
  .fermer svg {
    width: 18px;
    height: 18px;
    fill: none;
    stroke: #0f4c3a;
    stroke-width: 2.4;
    stroke-linecap: round;
  }
  fieldset {
    border: 0;
    margin: 0;
    padding: 0;
    min-width: 0;
  }
  legend {
    font-weight: 700;
    font-size: 0.875rem;
    margin-bottom: 8px;
  }
  .puces {
    display: flex;
    gap: 6px;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .puces button,
  .secondaire,
  .principal {
    flex: none;
    min-height: 44px;
    padding: 0 14px;
    border-radius: 999px;
    border: 2px solid #d5e2dc;
    background: #fff;
    color: #0f2a22;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }
  .puces button[aria-pressed="true"],
  .principal {
    border-color: #0f4c3a;
    background: #0f4c3a;
    color: #fff;
  }
  .secondaire {
    border-color: #0f4c3a;
    color: #0f4c3a;
  }
  .statut {
    margin: 0;
    min-height: 1.4em;
    font-weight: 700;
    color: #0f4c3a;
  }
  hr {
    width: 100%;
    border: 0;
    border-top: 1px solid #e6eeea;
    margin: 0;
  }
  button:focus-visible {
    outline: 3px solid #ff8fb8;
    outline-offset: 2px;
  }
</style>
