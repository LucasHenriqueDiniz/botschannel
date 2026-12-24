import { useEffect, useRef } from "react";
import type { Copy, Lang } from "../lib/copy";
import { LACUNAS } from "../lib/copy";
import { isCalm } from "../lib/env";

const COLORS = ["#37e06b", "#fff761", "#00b4eb", "#ff9f43", "#ff3b46"];

/** O tubo da história: ondas de um lado ao outro no computador, linha reta no celular. */
const WAVE = "M100 96C250 96 250 304 400 304S550 96 700 96S850 304 1000 304S1150 96 1300 96";

export function Story({ c, lang }: { c: Copy; lang: Lang }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    const items = [...el.querySelectorAll<HTMLElement>(".story-item")];
    const set = (k: number) => {
      el.style.setProperty("--p", k.toFixed(4));
      items.forEach((x, i) => x.classList.toggle("on", k >= i / (items.length - 1) - 0.02));
    };
    if (isCalm()) return set(1);
    const line = el.querySelector(".story-line")!;
    let ask = 0;
    const read = () => {
      ask = 0;
      const r = line.getBoundingClientRect();
      const vh = window.innerHeight;
      // Desenha do momento em que o tubo aparece até ele chegar ao meio da tela.
      const span = Math.max(vh * 0.55, r.height - vh * 0.25);
      set(Math.max(0, Math.min(1, (vh * 0.88 - r.top) / span)));
    };
    const on = () => (ask ||= requestAnimationFrame(read));
    read();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(ask);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);

  return (
    <section className="story" ref={root} aria-labelledby="story-title">
      <div className="wrap">
        <h2 id="story-title">{c.story.title}</h2>
        <div className="story-line">
          <svg className="story-tube" viewBox="0 60 1400 280" aria-hidden="true" fill="none" strokeLinecap="round">
            <path d={WAVE} stroke="#1e191b" strokeWidth="34" />
            <path d={WAVE} stroke="#4a1fae" strokeWidth="20" />
            <path className="story-fill" d={WAVE} pathLength="1" stroke="#ffa500" strokeWidth="20" />
          </svg>
          <ol>
            {c.story.items.map(([when, what], i) => (
              <li key={i} className="story-item" style={{ "--i": i, "--c": COLORS[i] } as React.CSSProperties}>
                <span className="story-knot">{i === 0 ? "START" : i === c.story.items.length - 1 ? "END" : ""}</span>
                <div>
                  <h3>{when}</h3>
                  <p>{what}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <Gap id="motivo" lang={lang} />
      </div>
    </section>
  );
}

/** Espaço para o que só o Lucas sabe. Vazio, some da página publicada. */
export function Gap({ id, lang }: { id: keyof typeof LACUNAS; lang: Lang }) {
  const gap = LACUNAS[id];
  if (gap[lang]) return <p className="gap-text">{gap[lang]}</p>;
  if (!import.meta.env.VITE_LACUNAS) return null;
  return <p className="gap-todo">{gap.pergunta}</p>;
}
