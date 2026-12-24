import { useEffect, useRef } from "react";
import type { Copy } from "../lib/copy";
import { isCalm } from "../lib/env";

const COLORS = ["#37e06b", "#fff761", "#00b4eb", "#ff9f43", "#ff4f9a", "#ff3b46"];

/** O tubo da história: ondas de um lado ao outro no computador, linha reta no celular. */
const STEP = 240;
const WAVE = [1, 2, 3, 4, 5].reduce((d, i) => {
  const [x, from, to] = [100 + i * STEP, i % 2 ? 96 : 304, i % 2 ? 304 : 96];
  return `${d}C${x - STEP / 2} ${from} ${x - STEP / 2} ${to} ${x} ${to}`;
}, "M100 96");

export function Story({ c }: { c: Copy }) {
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
    <section className="story" id="historia" ref={root} aria-labelledby="story-title">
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
      </div>
    </section>
  );
}
