import { useEffect, useState } from "react";
import type { Lang } from "./lib/copy";
import { COPY } from "./lib/copy";
import { isCalm, useWide } from "./lib/env";
import { Logo, Robot } from "./Robot";
import { Path } from "./sections/Path";
import { Stage } from "./sections/Stage";
import { Gap, Story } from "./sections/Story";
import { Studio } from "./sections/Studio";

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

export function App() {
  const [lang, setLang] = useState<Lang>(firstLang);
  const wide = useWide();
  const c = COPY[lang];

  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    document.title = c.title;
  }, [lang, c]);

  // Os olhos do robô seguem o ponteiro.
  useEffect(() => {
    if (isCalm()) return;
    let ask = 0;
    let at = { x: 0, y: 0 };
    const look = () => {
      ask = 0;
      for (const r of document.querySelectorAll<SVGElement>(".stage-robot")) {
        const b = r.getBoundingClientRect();
        const dx = at.x - (b.left + b.width / 2);
        const dy = at.y - (b.top + b.height * 0.36);
        const far = Math.max(140, Math.hypot(dx, dy));
        r.style.setProperty("--ex", `${((dx / far) * 11).toFixed(1)}px`);
        r.style.setProperty("--ey", `${((dy / far) * 8).toFixed(1)}px`);
      }
    };
    const move = (e: PointerEvent) => {
      at = { x: e.clientX, y: e.clientY };
      ask ||= requestAnimationFrame(look);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(ask);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  const pick = (l: Lang) => {
    saved.set(l);
    setLang(l);
  };

  return (
    <>
      <a className="skip" href="#main">
        {c.skip}
      </a>
      <main id="main">
      <div className="hero">
        <div className="hashes" aria-hidden="true" />
        <header className="top wrap">
          <span className="brand">
            <Logo />
            Bots Channel
          </span>
          <span className="closed">{c.closed}</span>
          <div className="langs" role="group" aria-label={c.langLabel}>
            {(["pt", "en"] as Lang[]).map((l) => (
              <button key={l} type="button" aria-pressed={l === lang} onClick={() => pick(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </header>
          <div className="hero-text wrap">
            <h1>
              {c.hero.title[0]} <span>{c.hero.title[1]}</span>
            </h1>
            <div>
              <p className="lead">{c.hero.lead}</p>
              <p className="hint">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="#fff" stroke="#1e191b" strokeWidth="2.4" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 3l14 9-6 1.5 4 6-3 2-4-6.5L5 19z" />
                </svg>
                {wide ? c.hero.hintWide : c.hero.hintTall}
              </p>
            </div>
          </div>
          <Stage c={c} wide={wide} />
          <p className="note-origin wrap">{c.hero.note}</p>
        <Wave to="var(--night)" />
      </div>
      <Path c={c} wide={wide} />
      <div className="seam seam--sun">
        <Wave to="var(--sun)" />
      </div>
      <Studio c={c} />
      <div className="seam seam--violet">
        <Wave to="var(--violet)" />
      </div>
      <Story c={c} lang={lang} />
      <div className="seam seam--ink">
        <Wave to="var(--ink)" />
      </div>
      </main>
      <footer className="end">
        <div className="hashes hashes--dark" aria-hidden="true" />
        <div className="wrap end-in">
          <div className="bed">
            <Robot asleep />
          </div>
          <div>
            <h2>{c.end.title}</h2>
            <p>{c.end.text}</p>
            <Gap id="pessoas" lang={lang} />
            <p className="end-links">
              <a href="https://github.com/LucasHenriqueDiniz/botschannel">{c.end.code}</a>
              <a href="https://lucashdo.com">{c.end.portfolio}</a>
            </p>
            <small>{c.end.marks}</small>
          </div>
        </div>
      </footer>
    </>
  );
}

/** A onda que separava as seções no site original. */
function Wave({ to }: { to: string }) {
  return (
    <div className="wave" aria-hidden="true">
      <svg viewBox="0 0 2880 90" preserveAspectRatio="none">
        <path d="M0 50Q180 0 360 50T720 50T1080 50T1440 50T1800 50T2160 50T2520 50T2880 50V90H0z" fill={to} />
      </svg>
    </div>
  );
}
