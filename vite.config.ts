import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";

// base relative : le même build marche en local et sous un sous-dossier.
export default defineConfig({ base: "./", plugins: [svelte()] });
