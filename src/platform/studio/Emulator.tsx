import { useEffect, useRef, useState } from "react";
import type { Lang } from "../../lib/copy.ts";
import { isCalm } from "../../lib/env.ts";
import { Robot } from "../../Robot";
import { Mini, safeUrl } from "./Editor.tsx";
import type { Choice, Flow, Option } from "./flow.ts";
import { blockOf, isChoice, optionsOf } from "./flow.ts";
import { Glyph } from "./icons.tsx";
import type { Entry, TalkState, Tick } from "./talk.ts";
import type { Words } from "./words.ts";

type Props = {
  w: Words;
  lang: Lang;
  flow: Flow;
  talk: TalkState;
  onSend: (text: string) => void;
  onChoose: (o: Option) => void;
  onClear: () => void;
  onGo: (block: string) => void;
  /** Só na tela estreita, onde ele abre por cima do fluxo. */
  onClose?: () => void;
};

export function Emulator({ w, lang, flow, talk, onSend, onChoose, onClear, onGo, onClose }: Props) {
  const e = w.emulator;
  const [text, setText] = useState("");
  /** Pergunta com a lista aberta. */
  const [list, setList] = useState<number | null>(null);
  const chat = useRef<HTMLDivElement>(null);
  const { log, typing, status, here } = talk;
  const asking = log.findLast((x) => x.kind === "ask" && x.open);
  const opened = asking && asking.id === list && asking.kind === "ask" ? asking : null;

  /** A pergunta aberta mostra o card como ele está agora no fluxo. */
  const now = (x: Extract<Entry, { kind: "ask" }>): Choice => {
    const c = x.open && blockOf(flow, x.block)?.cards.find((y) => y.id === x.card.id);
    return c && isChoice(c) ? ({ ...x.card, options: c.options, ...(c.type === "menu" && { button: c.button }) } as Choice) : x.card;
  };
  const count = asking?.kind === "ask" ? optionsOf(now(asking)).length : 0;
  useEffect(() => {
    chat.current?.scrollTo({ top: chat.current.scrollHeight, behavior: isCalm() ? "auto" : "smooth" });
  }, [log.length, typing, count]);

  const send = () => {
    const said = text.trim();
    if (!said) return;
    setText("");
    setList(null);
    onSend(said);
  };
  const choose = (o: Option) => {
    setList(null);
    onChoose(o);
    chat.current?.focus({ preventScroll: true });
  };
  const time = (at: number) => new Date(at).toLocaleTimeString(lang === "pt" ? "pt-BR" : "en-US", { hour: "2-digit", minute: "2-digit" });
  const speaker = here && blockOf(flow, here.block);

  return (
    <section className="emu" aria-label={e.title}>
      <header className="emu-top">
        <b>{e.title}</b>
        <i className={`emu-dot ${status === "running" ? "emu-dot--on" : ""}`} />
        <small role="status">{status === "running" ? (typing ? (typing === "media" ? e.sending : e.typing) : asking ? e.waiting : e.on) : e.off}</small>
        <Mini n="refresh" label={e.clear} onClick={onClear} />
        {onClose && <Mini n="close" label={e.close} onClick={onClose} />}
      </header>
      {onClose && speaker && status === "running" && (
        <p className="emu-now">
          {e.talking} <b>{speaker.title}</b>
        </p>
      )}
      <div className="emu-chat" ref={chat} tabIndex={-1} role="log" aria-live="polite">
        {log.length === 0 && (
          <div className="emu-idle">
            <Robot asleep />
            <p>{e.idle}</p>
          </div>
        )}
        {log.length > 0 && <p className="emu-note">{e.today}</p>}
        {log.map((x) => {
          if (x.kind === "stop")
            return (
              <div key={x.id} className="emu-note emu-note--stop">
                {x.text}
                <button type="button" onClick={() => onGo(x.block)}>
                  {e.goTo}
                </button>
              </div>
            );
          if (x.who === "note" && x.kind === "text")
            return (
              <p key={x.id} className="emu-note">
                {x.text}
              </p>
            );
          const at = <time>{time(x.at)}</time>;
          if (x.kind === "ask") {
            const c = now(x);
            return (
              <div key={x.id} className="emu-ask">
                <div className="emu-msg">
                  {c.type === "menu" ? (
                    <>
                      <b>{c.title}</b>
                      <span>{c.description}</span>
                      {c.footer && <small>{c.footer}</small>}
                    </>
                  ) : (
                    <span>{c.message}</span>
                  )}
                  {at}
                </div>
                {c.type === "menu" ? (
                  <button type="button" className="emu-reply" disabled={!x.open} onClick={() => setList(x.id)}>
                    <Glyph n="menu" size={16} />
                    {c.button || e.see}
                  </button>
                ) : (
                  c.options.map((o) => (
                    <button key={o.id} type="button" className={`emu-reply ${x.picked === o.id ? "emu-reply--picked" : ""}`} disabled={!x.open} onClick={() => choose(o)}>
                      {o.text || "…"}
                    </button>
                  ))
                )}
              </div>
            );
          }
          return (
            <div key={x.id} className={`emu-msg emu-msg--${x.who} ${x.kind === "media" && x.media !== "file" ? "emu-msg--media" : ""}`}>
              {x.kind === "media" && <Media key={x.src} media={x.media} src={x.src} text={x.text} broken={e.broken} />}
              {x.kind === "link" && (
                <a href={safeUrl(x.url) ? x.url : undefined} target="_blank" rel="noopener noreferrer">
                  <Glyph n="link" size={16} />
                  {x.text}
                </a>
              )}
              {x.kind !== "link" && !(x.kind === "media" && x.media === "file") && x.text && <span>{x.text}</span>}
              {at}
              {x.kind === "text" && x.tick && <Ticks tick={x.tick} label={e.ticks[x.tick]} />}
            </div>
          );
        })}
        {typing && (
          <p className="emu-msg emu-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </p>
        )}
      </div>
      <form
        className="emu-write"
        onSubmit={(x) => {
          x.preventDefault();
          send();
        }}
      >
        <textarea
          rows={1}
          value={text}
          maxLength={300}
          placeholder={e.placeholder}
          aria-label={e.placeholder}
          enterKeyHint="send"
          onChange={(x) => setText(x.target.value)}
          onKeyDown={(x) => {
            if (x.key !== "Enter" || x.shiftKey || x.nativeEvent.isComposing) return;
            x.preventDefault();
            send();
          }}
        />
        <button type="submit" aria-label={e.send} disabled={!text.trim()}>
          <Glyph n="send" />
        </button>
      </form>
      {opened && <List w={w} card={now(opened)} onClose={() => setList(null)} onSend={choose} />}
    </section>
  );
}

/** A lista que sobe na conversa: marca uma e envia. */
function List({ w, card, onClose, onSend }: { w: Words; card: Choice; onClose: () => void; onSend: (o: Option) => void }) {
  const [on, setOn] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const picked = card.options.find((o) => o.id === on);
  useEffect(() => box.current!.querySelector("input")?.focus({ preventScroll: true }), []);
  return (
    <div className="emu-list" role="dialog" aria-label={w.emulator.list} ref={box} onKeyDown={(x) => x.key === "Escape" && (x.stopPropagation(), onClose())}>
      <button type="button" className="emu-list-back" tabIndex={-1} aria-hidden="true" onClick={onClose} />
      <div>
        <header>
          <Mini n="close" label={w.edit.close} onClick={onClose} />
          <b>{(card.type === "menu" && card.button) || w.emulator.list}</b>
        </header>
        <div className="emu-list-rows">
          {card.options.map((o) => (
            <label key={o.id}>
              <span>{o.text || "…"}</span>
              <input type="radio" name="emu-list" checked={o.id === on} onChange={() => setOn(o.id)} />
            </label>
          ))}
        </div>
        <button type="button" className="emu-list-send" disabled={!picked} onClick={() => picked && onSend(picked)}>
          {w.emulator.listSend}
        </button>
      </div>
    </div>
  );
}

function Media({ media, src, text, broken }: { media: "image" | "video" | "file"; src: string; text: string; broken: string }) {
  const [bad, setBad] = useState(!safeUrl(src));
  if (bad) return <span className="emu-broken">{broken}</span>;
  if (media === "image") return <img src={src} alt={text} onError={() => setBad(true)} />;
  if (media === "video") return <video src={src} aria-label={text} controls playsInline preload="metadata" onError={() => setBad(true)} />;
  return (
    <a className="emu-file" href={src} target="_blank" rel="noopener noreferrer">
      <Glyph n="file" size={26} />
      <span>
        {text}
        <small>{src.split(".").at(-1)!.slice(0, 4).toUpperCase()}</small>
      </span>
    </a>
  );
}

const Ticks = ({ tick, label }: { tick: Tick; label: string }) => (
  <svg className={`emu-ticks ${tick === "read" ? "emu-ticks--read" : ""}`} viewBox="0 0 20 12" width="18" height="11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={label}>
    <path d={tick === "sent" ? "M6 6.5l3 3 6.5-7" : "M2 6.5l3 3L11.5 2.5M8.5 8l1.5 1.5L16.5 2.5"} />
  </svg>
);
