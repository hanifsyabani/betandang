import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { offlineBuild } from "./scripts/pwa.ts";

export default defineConfig({
  plugins: [tailwindcss(), svelte(), offlineBuild()],
  resolve: {
    alias: { $lib: fileURLToPath(new URL("./src/lib", import.meta.url)) }
  },
  server: {
    port: 5173
  }
});
