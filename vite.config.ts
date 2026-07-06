import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
// On a production build we serve from GitHub Pages under /weather-app/, but the
// dev server stays at the root so `npm run dev` works normally.
export default defineConfig(({ command }) => ({
  base: command === "build" ? "/weather-app/" : "/",
  plugins: [react()],
}));
