import { useEffect, useRef, useState } from "react";
import type { PlatformCopy } from "./copy";

/** O que cada dica aponta, pelo atributo data-tour. */
const POINTS = ["tiles", "take", "flow", "block", "test"] as const;
export const LAST = POINTS.length - 1;

type Box = { left: number; top: number; right: number; bottom: number };

/** Passeio por cima da plataforma. Nada fica travado: dá para usar o que está iluminado. */
export function Tour({ p, step, text, onStep, onEnd }: { p: PlatformCopy; step: number; text: string; onStep: (n: number) => void; onEnd: () => void }) {
  const [box, setBox] = useState<Box | null>(null);
  const next = useRef<HTMLButtonElement>(null);
  const t = p.tour;

  useEffect(() => {
    const find = () => [...document.querySelectorAll(`[data-tour="${POINTS[step]}"]`)];
    // Dentro do fluxo não há o que rolar: o editor já mostra o bloco.
    for (const x of find()) if (!x.closest(".react-flow")) x.scrollIntoView({ block: "nearest", behavior: "instant" });
    next.current?.focus({ preventScroll: true });
    let id = 0;
    let last = "";
    // Acompanha o alvo enquanto a tela se ajeita ou rola.
    const follow = () => {
      const all = find().map((x) => x.getBoundingClientRect());
      const now: Box = {
        left: Math.min(...all.map((r) => r.left)),
        top: Math.min(...all.map((r) => r.top)),
        right: Math.max(...all.map((r) => r.right)),
        bottom: Math.max(...all.map((r) => r.bottom))
      };
      const key = Object.values(now).map(Math.round).join();
      if (key !== last) setBox(all.length ? now : null);
      last = key;
      id = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(id);
  }, [step]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && onEnd();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onEnd]);

  const { innerWidth: W, innerHeight: H } = window;
  const width = Math.min(350, W - 24);
  const place: React.CSSProperties = { width, left: 12, bottom: 12 };
  if (box) {
    place.left = Math.max(12, Math.min(W - width - 12, (box.left + box.right - width) / 2));
    if (box.bottom + 190 < H) Object.assign(place, { top: box.bottom + 18, bottom: "auto" });
    // Ao lado, se couber: em cima ela taparia a conversa.
    else if (box.left > width + 40) Object.assign(place, { left: box.left - width - 20, bottom: Math.max(12, H - box.bottom) });
    // Alvo alto em tela baixa: a dica sobe para deixar a conversa à vista.
    else if (box.top > 190) Object.assign(place, box.bottom - box.top > 160 ? { top: 68, bottom: "auto" } : { bottom: H - box.top + 18 });
  }

  return (
    <>
      {box && <div className="spot" style={{ left: box.left - 8, top: box.top - 8, width: box.right - box.left + 16, height: box.bottom - box.top + 16 }} />}
      <div className="tour" role="dialog" aria-label={t.label} style={place}>
        <p>{text}</p>
        <footer>
          <small>
            {step + 1} {t.of} {POINTS.length}
          </small>
          {step < LAST && (
            <button type="button" className="tour-skip" onClick={onEnd}>
              {t.skip}
            </button>
          )}
          <button ref={next} type="button" className="act act--main" onClick={() => (step < LAST ? onStep(step + 1) : onEnd())}>
            {step < LAST ? t.next : t.end}
          </button>
        </footer>
      </div>
    </>
  );
}
