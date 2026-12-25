import { useEffect, useRef } from "react";
import { Line } from "../Icon";
import type { PlatformCopy } from "./copy";
import { SIGN } from "./parts";

export type Toast = { id: number; title?: string; text: string; onOpen?: () => void };

let audio: AudioContext | undefined;
/** Duas notas curtas, feitas na hora: não há arquivo de som. A primeira sai do toque que liga o som, e é ele que libera o áudio no navegador. */
export const ping = () => {
  try {
    audio ??= new AudioContext();
    if (audio.state !== "running") void audio.resume();
    const now = audio.currentTime;
    [660, 990].forEach((hz, i) => {
      const tone = audio!.createOscillator();
      const gain = audio!.createGain();
      const at = now + i * 0.11;
      tone.frequency.value = hz;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(0.14, at + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.3);
      tone.connect(gain).connect(audio!.destination);
      tone.start(at);
      tone.stop(at + 0.32);
    });
  } catch {
    // sem saída de som, o aviso na tela basta
  }
};

export const Toasts = ({ p, all, onDrop }: { p: PlatformCopy; all: Toast[]; onDrop: (id: number) => void }) => (
  <div className="toasts" role="status">
    {all.map((t) => (
      <Item key={t.id} p={p} toast={t} onDrop={onDrop} />
    ))}
  </div>
);

function Item({ p, toast, onDrop }: { p: PlatformCopy; toast: Toast; onDrop: (id: number) => void }) {
  const timer = useRef(0);
  const drop = () => onDrop(toast.id);
  const wait = () => {
    clearTimeout(timer.current);
    // O que leva a algum lugar fica mais tempo.
    timer.current = window.setTimeout(drop, toast.onOpen ? 8000 : 4500);
  };
  const hold = () => clearTimeout(timer.current);
  useEffect(() => {
    wait();
    return hold;
  }, []);
  const text = (
    <>
      {toast.title && <b>{toast.title}</b>}
      <span>{toast.text}</span>
    </>
  );
  return (
    <div className="toast" onPointerEnter={hold} onPointerLeave={wait} onFocus={hold} onBlur={wait}>
      {toast.onOpen ? (
        <button
          type="button"
          className="toast-text"
          onClick={() => {
            toast.onOpen!();
            drop();
          }}
        >
          {text}
        </button>
      ) : (
        <p className="toast-text">{text}</p>
      )}
      <button type="button" className="toast-drop" aria-label={p.dismiss} onClick={drop}>
        <Line d={SIGN.close} size={18} />
      </button>
    </div>
  );
}
