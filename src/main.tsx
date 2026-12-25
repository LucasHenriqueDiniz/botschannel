import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles.css";

// Espera a letra por um instante, para o título não mudar de tamanho depois de aparecer.
const font = document.fonts.load("900 1em Gabarito").catch(() => {});
const limit = new Promise((go) => setTimeout(go, 700));

void Promise.race([font, limit]).then(() => createRoot(document.getElementById("root")!).render(<App />));
