import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";

// base relative : le même build marche en local et sous /kids-planner/ sur GitHub Pages.
export default defineConfig({ base: "./", plugins: [svelte()] });
