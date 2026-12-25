import { useEffect, useState } from "react";
import type { Lang } from "./copy";

const saved = {
  get: () => {
    try {
      return localStorage.getItem("lang");
    } catch {
      return null; // armazenamento bloqueado pelo navegador
    }
  },
  set: (l: Lang) => {
    try {
      localStorage.setItem("lang", l);
    } catch {
      // sem armazenamento, a escolha vale só nesta visita
    }
  }
};

const firstLang = (): Lang => {
  const asked = new URLSearchParams(location.search).get("lang") ?? saved.get();
  if (asked === "pt" || asked === "en") return asked;
  return navigator.language.toLowerCase().startsWith("pt") ? "pt" : "en";
};

/** O idioma da visita, igual no site e na plataforma. */
export const useLang = (copy: Record<Lang, { title: string }>): [Lang, (l: Lang) => void] => {
  const [lang, setLang] = useState<Lang>(firstLang);
  const { title } = copy[lang];
  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    document.title = title;
  }, [lang, title]);
  return [
    lang,
    (l) => {
      saved.set(l);
      setLang(l);
    }
  ];
};
