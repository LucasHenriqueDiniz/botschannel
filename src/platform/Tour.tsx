import { useEffect, useRef, useState } from "react";
import type { PlatformCopy } from "./copy";

/** As dicas, em ordem. O nome é também o atributo data-tour do que ela aponta. */
export const STEPS = ["tiles", "take", "roles", "account", "hours", "flow", "block", "test"] as const;
export type Step = (typeof STEPS)[number];

type Box = { left: number; top: number; right: number; bottom: number };

/** Passeio por cima da plataforma. Nada fica travado: dá para usar o que está iluminado. */
export function Tour({ p, steps, step, text, onStep, onEnd }: { p: PlatformCopy; steps: Step[]; step: Step; text: string; onStep: (s: Step) => void; onEnd: () => void }) {
  const [box, setBox] = useState<Box | null>(null);
  const next = useRef<HTMLButtonElement>(null);
  const t = p.tour;
  const at = steps.indexOf(step);
  const last = at === steps.length - 1;

  useEffect(() => {
    const find = () => [...document.querySelectorAll(`[data-tour="${step}"]`)];
    // Dentro do fluxo não há o que rolar: o editor já mostra o bloco.
    for (const x of find()) if (!x.closest(".react-flow")) x.scrollIntoView({ block: "nearest", behavior: "instant" });
    next.current?.focus({ preventScroll: true });
    let id = 0;
    let seen = "";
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
      if (key !== seen) setBox(all.length ? now : null);
      seen = key;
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
    // Alvo alto: o que vem embaixo dele costuma ser o próximo passo, e fica livre quando há lugar do lado.
    const beside = box.left > width + 40;
    if (box.bottom + 190 < H && !(beside && box.bottom - box.top > 260)) Object.assign(place, { top: box.bottom + 18, bottom: "auto" });
    // Ao lado, se couber: em cima ela taparia a conversa.
    else if (beside) Object.assign(place, { left: box.left - width - 20, bottom: Math.max(12, H - box.bottom) });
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
            {at + 1} {t.of} {steps.length}
          </small>
          {!last && (
            <button type="button" className="tour-skip" onClick={onEnd}>
              {t.skip}
            </button>
          )}
          <button ref={next} type="button" className="act act--main" onClick={() => (last ? onEnd() : onStep(steps[at + 1]))}>
            {last ? t.end : t.next}
          </button>
        </footer>
      </div>
    </>
  );
}
