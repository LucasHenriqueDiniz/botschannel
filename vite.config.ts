import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // A plataforma de exemplo é outra página: o site não baixa o código dela.
  build: { rollupOptions: { input: ["index.html", "plataforma.html"] } }
});
