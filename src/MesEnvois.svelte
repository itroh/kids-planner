<script lang="ts">
  import type { SupabaseClient } from "@supabase/supabase-js";
  import { cheminPour, type Capture } from "./lib/captures.ts";
  import { dateLongue } from "./lib/affichage.ts";
  import { textes } from "./textes.ts";

  let { base, captures, recharger }: { base: SupabaseClient; captures: Capture[]; recharger: () => Promise<void> } = $props();

  let progression = $state<{ fait: number; total: number } | null>(null);
  let echecs = $state<File[]>([]);
  let message = $state<string | null>(null);
  let lancementRate = $state(false);
  let apercus = $state<Record<string, string>>({});

  async function envoyer(fichiers: File[]) {
    if (!fichiers.length) return;
    message = null;
    echecs = [];
    progression = { fait: 0, total: fichiers.length };
    const envoyees: string[] = [];
    for (const f of fichiers) {
      const chemin = cheminPour(f);
      const { error } = await base.storage.from("captures").upload(chemin, f, { contentType: f.type });
      if (error) echecs.push(f);
      else envoyees.push(chemin);
      progression.fait++;
    }
    progression = null;
    if (envoyees.length) {
      // shortcut: si cette ligne échoue, les images restent dans le stockage sans ligne ; à nettoyer à la main si ça arrive.
      const { error } = await base.from("captures").insert(envoyees.map((chemin) => ({ chemin })));
      if (error) {
        echecs = fichiers;
        message = textes.envoiRate;
        return;
      }
      await lancer(envoyees.length);
    }
    message = textes.bilanEnvoi(envoyees.length, echecs.length);
    await recharger();
  }

  // Une ligne dans envois lance la tâche planifiée (webhook Supabase) ; elle lit toutes les captures en attente.
  async function lancer(nb: number) {
    const { error } = await base.from("envois").insert({ nb });
    lancementRate = !!error;
  }

  async function cestBon(c: Capture) {
    const { error } = await base.from("captures").update({ etat: "publiee" }).eq("chemin", c.chemin);
    if (error) message = textes.erreurEcriture;
    else await base.storage.from("captures").remove([c.chemin]);
    await recharger();
  }

  async function supprimer(c: Capture) {
    await base.storage.from("captures").remove([c.chemin]);
    const { error } = await base.from("captures").delete().eq("chemin", c.chemin);
    if (error) message = textes.erreurEcriture;
    await recharger();
  }

  // Les images encore stockées (en attente, à revoir, illisibles) : un lien signé d'une heure pour les voir.
  $effect(() => {
    const chemins = captures.filter((c) => c.etat !== "publiee" && c.etat !== "ecartee").map((c) => c.chemin);
    if (!chemins.length) return;
    base.storage.from("captures").createSignedUrls(chemins, 3600).then(({ data }) => {
      apercus = Object.fromEntries((data ?? []).flatMap((d) => (d.path && d.signedUrl ? [[d.path, d.signedUrl]] : [])));
    });
  });
</script>

<a class="retour" href="#/">{textes.retour}</a>
<h1>{textes.ajouterSorties}</h1>
<p class="info">{textes.ajouterExplication}</p>

<label class="bouton choisir" class:occupe={progression}>
  {progression ? textes.envoiEnCours(progression.fait, progression.total) : textes.choisirCaptures}
  <input
    type="file"
    accept="image/*"
    multiple
    disabled={!!progression}
    onchange={(e) => {
      envoyer([...(e.currentTarget.files ?? [])]);
      e.currentTarget.value = "";
    }}
  />
</label>

{#if message}<p class="info" role="status">{message}</p>{/if}
{#if echecs.length}<button class="bouton secondaire" onclick={() => envoyer(echecs)}>{textes.renvoyer}</button>{/if}
{#if lancementRate}
  <p class="info" role="alert">{textes.lancementRate}</p>
  <button class="bouton secondaire" onclick={() => lancer(0)}>{textes.relancer}</button>
{/if}

<h2>{textes.mesEnvois}</h2>
{#if captures.length === 0}<p class="info">{textes.aucunEnvoi}</p>{/if}
<ol>
  {#each captures as c (c.chemin)}
    <li class="envoi">
      {#if apercus[c.chemin]}<img src={apercus[c.chemin]} alt={textes.apercu} />{/if}
      <div>
        <p><strong>{textes.etats[c.etat]}</strong> · {dateLongue(c.envoyeeLe.slice(0, 10))}</p>
        {#if c.motif}<p>{c.motif}</p>{/if}
        {#each c.sortieIds as id (id)}<p><a href="#/sortie/{encodeURIComponent(id)}">{textes.voirSortie}</a></p>{/each}
        {#if c.etat === "a_revoir"}<button class="bouton secondaire" onclick={() => cestBon(c)}>{textes.cestBon}</button>{/if}
        {#if c.etat === "illisible"}<button class="bouton secondaire" onclick={() => supprimer(c)}>{textes.supprimer}</button>{/if}
      </div>
    </li>
  {/each}
</ol>

<style>
  h1,
  h2 {
    font-family: "Bricolage Grotesque", sans-serif;
    font-weight: 800;
    margin: 0;
  }
  .info {
    margin: 0;
    color: #4a5f57;
  }
  .retour {
    min-height: 44px;
    display: inline-flex;
    align-items: center;
    color: #0f4c3a;
    font-weight: 700;
  }
  .bouton {
    min-height: 44px;
    padding: 0 16px;
    border-radius: 999px;
    border: 2px solid #0f4c3a;
    background: #fff;
    color: #0f4c3a;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
    justify-self: start;
    display: inline-flex;
    align-items: center;
  }
  .choisir {
    background: #0f4c3a;
    color: #fff;
  }
  .choisir.occupe {
    opacity: 0.7;
    cursor: wait;
  }
  .choisir:focus-within,
  .bouton:focus-visible {
    outline: 3px solid #ff8fb8;
    outline-offset: 2px;
  }
  /* le champ reste atteignable au clavier, le libellé fait le bouton */
  .choisir input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 12px;
  }
  .envoi {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    border: 1px solid #d5e2dc;
    border-radius: 14px;
    padding: 12px;
  }
  .envoi img {
    width: 72px;
    border-radius: 8px;
  }
  .envoi p {
    margin: 0 0 4px;
  }
  .envoi a {
    color: #0f4c3a;
    font-weight: 700;
    min-height: 44px;
    display: inline-flex;
    align-items: center;
  }
</style>
