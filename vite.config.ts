import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // A plataforma de exemplo e o Resgate RS são outras páginas: o site não baixa o código delas.
  build: { rollupOptions: { input: ["index.html", "plataforma.html", "resgate-rs.html"] } }
});
