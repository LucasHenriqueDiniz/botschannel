import { useEffect, useSyncExternalStore } from "react";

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

/** A página nasce depois do carregamento: um endereço com #painel precisa rolar aqui. Quem recarrega ou volta fica onde estava. */
export const useHashStart = () =>
  useEffect(() => {
    const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (visit?.type === "reload" || visit?.type === "back_forward") return;
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }, []);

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

// ---- Aparelho lento
/** Acima deste tempo por quadro, o enfeite atrapalha a conversa. Quem está travado em 30 quadros por segundo para poupar bateria (33 ms) não é lento. */
const SLOW = 38;
const WINDOW = 1500;
/** Vale para a visita inteira: o que simplificou não volta a enfeitar. */
let lite = false;
export const isLite = () => lite;
/** Mede os quadros em janelas de um segundo e meio. Duas lentas seguidas tiram o enfeite; um engasgo só, não. */
const pacer = () => {
  let since = 0;
  let frames = 0;
  let slow = 0;
  return {
    reset: () => {
      since = 0;
      slow = 0;
    },
    frame: (now: number) => {
      if (lite) return;
      if (!since) {
        since = now;
        frames = 0;
        return;
      }
      frames++;
      if (now - since < WINDOW) return;
      slow = (now - since) / frames > SLOW ? slow + 1 : 0;
      since = now;
      frames = 0;
      if (slow < 2) return;
      lite = true;
      document.documentElement.classList.add("lite");
    }
  };
};

/** Laço de quadros que só roda com o elemento na tela. */
export const loopWhileVisible = (el: Element, frame: (now: number, dt: number) => void, onVisible?: (on: boolean) => void): (() => void) => {
  let id = 0;
  let last = 0;
  const pace = pacer();
  const tick = (now: number) => {
    pace.frame(now);
    // O limite evita salto depois de um engasgo. Quando todo quadro demora, ele deixaria a cena em câmera lenta.
    const dt = Math.min(lite ? 250 : 48, last ? now - last : 16);
    last = now;
    frame(now, dt);
    id = requestAnimationFrame(tick);
  };
  const stop = watchVisible(el, (on) => {
    cancelAnimationFrame(id);
    last = 0;
    pace.reset();
    if (on) id = requestAnimationFrame(tick);
    onVisible?.(on);
  });
  return () => {
    stop();
    cancelAnimationFrame(id);
  };
};

export const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
