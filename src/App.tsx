import { useEffect, useRef, useState } from "react";
import type { Copy, Lang } from "./lib/copy";
import { AREAS, COPY } from "./lib/copy";
import { isCalm, useWide } from "./lib/env";
import { useLang } from "./lib/lang";
import { PHOTOS } from "./lib/photos";
import { Langs } from "./Langs";
import { GURIAS, Out } from "./Out";
import { Logo, Robot } from "./Robot";
import { Panel } from "./sections/Panel";
import { Path } from "./sections/Path";
import { Stage } from "./sections/Stage";
import { Studio } from "./sections/Studio";
import { Team } from "./sections/Team";
import { Uses } from "./sections/Uses";

export function App() {
  const [lang, pick] = useLang(COPY);
  const wide = useWide();
  const c = COPY[lang];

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
          <p className="note-db wrap">{c.hero.db}</p>
          <p className="note-origin wrap">
            {c.hero.note[0]}{" "}
            <Out href={GURIAS} hint={c.hero.newTab}>
              Include Gurias
            </Out>
            {c.hero.note[1]}
          </p>
          <Wave to="var(--night)" />
        </div>
        <Path c={c} wide={wide} />
        <Seam from="night" to="sun" />
        <Studio c={c} />
        <Seam from="sun" to="sky" />
        <Panel c={c} />
        <Seam from="sky" to="violet" />
        <Uses c={c} />
        <Seam from="violet" to="mint" />
        <Team c={c} />
        <Seam from="mint" to="ink" />
      </main>
      <End c={c} />
    </>
  );
}

const PARTS = ["caminho", "editor", "painel", "usos", "equipe"] as const;

/** Cabeçalho preso no topo: o aviso do encerramento e a parte da página em que a pessoa está. */
function Bar({ c, lang, wide, onLang }: { c: Copy; lang: Lang; wide: boolean; onLang: (l: Lang) => void }) {
  const mark = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  const [here, setHere] = useState<string>("conversa");

  useEffect(() => {
    const top = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting));
    top.observe(mark.current!);
    // A parte ativa é a que cruza uma linha a um terço da janela.
    const parts = new IntersectionObserver((list) => list.forEach((e) => e.isIntersecting && setHere(e.target.id)), { rootMargin: "-33% 0px -66% 0px" });
    ["conversa", ...PARTS].forEach((id) => parts.observe(document.getElementById(id)!));
    return () => {
      top.disconnect();
      parts.disconnect();
    };
  }, []);

  return (
    <>
      <div ref={mark} className="bar-mark" aria-hidden="true" />
      <header className={`bar ${stuck ? "bar--stuck" : ""}`}>
        <p className="notice">{c.notice}</p>
        <div className="top wrap">
          <a className="brand" href="#conversa">
            <Logo />
            Bots Channel
          </a>
          {wide && (
            <nav aria-label={c.navLabel}>
              {PARTS.map((id) => (
                <a key={id} href={`#${id}`} aria-current={here === id ? "true" : undefined}>
                  {c.nav[id]}
                </a>
              ))}
            </nav>
          )}
          <Langs lang={lang} label={c.langLabel} onLang={onLang} />
          <a className="enter" href="/plataforma">
            {c.enter}
          </a>
        </div>
      </header>
    </>
  );
}

function End({ c }: { c: Copy }) {
  const e = c.end;
  return (
    <footer className="end">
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
          <p className="end-foot">
            <a href="https://github.com/BotsChannel">{e.org}</a>
            <small>{e.marks}</small>
          </p>
          <Credits c={c} />
        </div>
      </div>
    </footer>
  );
}

/** Quem fez as fotos do cartão da cientista. As CC pedem autor, licença, link e o aviso do recorte. */
const Credits = ({ c }: { c: Copy }) => (
  <details className="credits">
    <summary>{c.end.credits}</summary>
    <ul>
      {AREAS.map((a) => {
        const { by = c.end.unknown, from, page, license } = PHOTOS[a];
        return (
          <li key={a}>
            {c.people[a][0]}.{" "}
            <a href={page}>
              {c.end.by}: {from ? `${by}, ${from}` : by}
            </a>
            , {license ? <a href={license[1]}>{license[0]}</a> : c.end.free}
          </li>
        );
      })}
    </ul>
    <p>{c.end.cut}</p>
  </details>
);

type Paint = "night" | "sun" | "sky" | "violet" | "mint" | "ink";

const Seam = ({ from, to }: { from: Paint; to: Paint }) => (
  <div className="seam" style={{ background: `var(--${from})` }}>
    <Wave to={`var(--${to})`} />
  </div>
);

/** A onda entre as seções, como no site antigo. */
function Wave({ to }: { to: string }) {
  return (
    <div className="wave" aria-hidden="true">
      <svg viewBox="0 0 2880 90" preserveAspectRatio="none">
        <path d="M0 50Q180 0 360 50T720 50T1080 50T1440 50T1800 50T2160 50T2520 50T2880 50V90H0z" fill={to} />
      </svg>
    </div>
  );
}
