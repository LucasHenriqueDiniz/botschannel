import { useEffect, useRef, useState } from "react";
import type { Copy, Lang } from "./lib/copy";
import { COPY } from "./lib/copy";
import { isCalm, useWide } from "./lib/env";
import { Logo, Robot } from "./Robot";
import { Panel } from "./sections/Panel";
import { Path } from "./sections/Path";
import { Stage } from "./sections/Stage";
import { Story } from "./sections/Story";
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

  // A página nasce depois do carregamento: um endereço com #painel precisa rolar aqui.
  useEffect(() => {
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }, []);

  // Os olhos do robô seguem o ponteiro.
  useEffect(() => {
    if (isCalm()) return;
    let ask = 0;
    let at = { x: 0, y: 0 };
    const look = () => {
      ask = 0;
      const r = document.querySelector<SVGElement>(".stage-robot");
      if (!r) return;
      const b = r.getBoundingClientRect();
      const dx = at.x - (b.left + b.width / 2);
      const dy = at.y - (b.top + b.height * 0.36);
      const far = Math.max(140, Math.hypot(dx, dy));
      r.style.setProperty("--ex", `${((dx / far) * 11).toFixed(1)}px`);
      r.style.setProperty("--ey", `${((dy / far) * 8).toFixed(1)}px`);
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
      <Bar c={c} lang={lang} wide={wide} onLang={pick} />
      <main id="main">
        <div className="hero" id="conversa">
          <div className="hashes" aria-hidden="true" />
          <div className="hero-text wrap">
            <h1>
              {c.hero.title[0]} <span>{c.hero.title[1]}</span>
            </h1>
            <div>
              <p className="lead">{c.hero.lead}</p>
              <p className="hint">{wide ? c.hero.hintWide : c.hero.hintTall}</p>
            </div>
          </div>
          <Stage c={c} wide={wide} />
          <p className="note-origin wrap">{c.hero.note}</p>
          <Wave to="var(--night)" />
        </div>
        <Path c={c} wide={wide} />
        <Seam from="night" to="sun" />
        <Studio c={c} />
        <Seam from="sun" to="sky" />
        <Panel c={c} />
        <Seam from="sky" to="violet" />
        <Story c={c} />
        <Seam from="violet" to="ink" />
      </main>
      <End c={c} />
    </>
  );
}

const PARTS = ["conversa", "caminho", "editor", "painel", "historia", "quem"] as const;

/** Cabeçalho preso no topo, com a parte da página em que a pessoa está. */
function Bar({ c, lang, wide, onLang }: { c: Copy; lang: Lang; wide: boolean; onLang: (l: Lang) => void }) {
  const mark = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  const [here, setHere] = useState<string>("conversa");

  useEffect(() => {
    const top = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting));
    top.observe(mark.current!);
    // A parte ativa é a que cruza uma linha a um terço da janela.
    const parts = new IntersectionObserver((list) => list.forEach((e) => e.isIntersecting && setHere(e.target.id)), { rootMargin: "-33% 0px -66% 0px" });
    PARTS.forEach((id) => parts.observe(document.getElementById(id)!));
    return () => {
      top.disconnect();
      parts.disconnect();
    };
  }, []);

  return (
    <>
      <div ref={mark} className="bar-mark" aria-hidden="true" />
      <header className={`bar ${stuck ? "bar--stuck" : ""}`}>
        <div className="top wrap">
          <a className="brand" href="#conversa">
            <Logo />
            Bots Channel
          </a>
          {wide && (
            <nav aria-label={c.navLabel}>
              {PARTS.slice(1).map((id) => (
                <a key={id} href={`#${id}`} aria-current={here === id ? "true" : undefined}>
                  {c.nav[id]}
                </a>
              ))}
            </nav>
          )}
          <span className="closed">{c.closed}</span>
          <div className="langs" role="group" aria-label={c.langLabel}>
            {(["pt", "en"] as Lang[]).map((l) => (
              <button key={l} type="button" aria-pressed={l === lang} onClick={() => onLang(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </header>
    </>
  );
}

function End({ c }: { c: Copy }) {
  const e = c.end;
  return (
    <footer className="end" id="quem">
      <div className="hashes hashes--dark" aria-hidden="true" />
      <div className="wrap end-in">
        <div className="bed">
          <Robot asleep />
          <i>z</i>
          <i>z</i>
          <i>Z</i>
        </div>
        <div>
          <h2>{e.title}</h2>
          <p>{e.text}</p>
        </div>
        <section aria-labelledby="made">
          <h3 id="made">{e.made}</h3>
          <div className="people">
            <div className="person">
              <b>Lucas Diniz</b>
              <span>{e.lucas}</span>
              <p>
                <a href="https://github.com/LucasHenriqueDiniz">GitHub</a>
                <a href="https://lucashdo.com">{e.portfolio}</a>
              </p>
            </div>
            <div className="person person--two">
              <b>Gabriel Soares</b>
              <span>{e.gabriel}</span>
              <p>
                <a href="https://github.com/imgabrieldev">GitHub</a>
              </p>
            </div>
          </div>
        </section>
        <section aria-labelledby="left">
          <h3 id="left">{e.left}</h3>
          <div className="people">
            <a className="repo" href="https://github.com/BotsChannel">
              <b>BotsChannel</b>
              <span>{e.org}</span>
            </a>
            <a className="repo" href="https://github.com/BotsChannel/resgate-rs">
              <b>resgate-rs</b>
              <span>{e.rescue}</span>
            </a>
          </div>
        </section>
        <small>{e.marks}</small>
      </div>
    </footer>
  );
}

type Paint = "night" | "sun" | "sky" | "violet" | "ink";

const Seam = ({ from, to }: { from: Paint; to: Paint }) => (
  <div className="seam" style={{ background: `var(--${from})` }}>
    <Wave to={`var(--${to})`} />
  </div>
);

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
