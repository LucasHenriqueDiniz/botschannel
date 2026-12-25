import { useSyncExternalStore } from "react";

const media = (query: string) => {
  const m = window.matchMedia(query);
  return {
    get: () => m.matches,
    sub: (cb: () => void) => {
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    }
  };
};

const wide = media("(min-width: 1060px)");
const roomy = media("(min-width: 900px)");
const calm = media("(prefers-reduced-motion: reduce)");

export const useWide = () => useSyncExternalStore(wide.sub, wide.get);
/** Cabe o editor de fluxo com os painéis dos lados. */
export const useRoomy = () => useSyncExternalStore(roomy.sub, roomy.get);
export const useCalm = () => useSyncExternalStore(calm.sub, calm.get);
export const isCalm = calm.get;

/** Chama `cb(true|false)` quando o elemento entra ou sai da tela, ou a aba some. */
export const watchVisible = (el: Element, cb: (on: boolean) => void, margin = "0px"): (() => void) => {
  let near = false;
  const tell = () => cb(near && !document.hidden);
  const io = new IntersectionObserver(([e]) => {
    near = e.isIntersecting;
    tell();
  }, { rootMargin: margin });
  io.observe(el);
  document.addEventListener("visibilitychange", tell);
  return () => {
    io.disconnect();
    document.removeEventListener("visibilitychange", tell);
  };
};

/** Laço de quadros que só roda com o elemento na tela. */
export const loopWhileVisible = (el: Element, frame: (now: number, dt: number) => void, onVisible?: (on: boolean) => void): (() => void) => {
  let id = 0;
  let last = 0;
  const tick = (now: number) => {
    const dt = Math.min(48, last ? now - last : 16);
    last = now;
    frame(now, dt);
    id = requestAnimationFrame(tick);
  };
  const stop = watchVisible(el, (on) => {
    cancelAnimationFrame(id);
    last = 0;
    if (on) id = requestAnimationFrame(tick);
    onVisible?.(on);
  });
  return () => {
    stop();
    cancelAnimationFrame(id);
  };
};

export const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
