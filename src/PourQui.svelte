<script lang="ts">
  import type { Sortie } from "../scripts/sorties.ts";
  import { convientA } from "./lib/affichage.ts";
  import { textes } from "./textes.ts";

  let { s, ages }: { s: Sortie; ages: number[] } = $props();

  // DEC-07 : avec plusieurs âges, on dit pour qui la sortie va (« 6 ans ✓ · 3 ans ✗ »).
  const pourQui = $derived(ages.length > 1 ? [...ages].sort((a, b) => b - a).map((a) => ({ a, ok: convientA(s, a) })) : []);
</script>

{#if pourQui.length && pourQui[0]!.ok !== null}
  <ul class="pour-qui">
    {#each pourQui as { a, ok } (a)}
      <li class:non={!ok} aria-label={textes.convient(a, !!ok)}>
        {textes.ageEnfant(a)}
        {#if ok}
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" /></svg>
        {:else}
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
        {/if}
      </li>
    {/each}
  </ul>
{/if}

<style>
  .pour-qui {
    display: flex;
    gap: 12px;
    list-style: none;
    margin: 0;
    padding: 0;
    font-weight: 700;
    color: #0f4c3a;
  }
  .pour-qui li {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .pour-qui li.non {
    color: #4a5f57;
    font-weight: 400;
  }
  .pour-qui svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
  }
</style>
