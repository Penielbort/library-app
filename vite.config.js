import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// "base" must match the repo name so assets load correctly on GitHub Pages
export default defineConfig({
  plugins: [react()],
  base: "/library-app/",
});
