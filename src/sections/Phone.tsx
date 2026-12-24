import { useLayoutEffect, useRef } from "react";
import { AreaArt } from "../AreaArt";
import type { Area, Copy } from "../lib/copy";
import { AREAS } from "../lib/copy";
import { isCalm } from "../lib/env";
import type { Ch, NodeId } from "../lib/flow";
import { CHANNELS } from "../lib/flow";
import type { Msg, Talk } from "../lib/talk";
import { Robot } from "../Robot";

type Place = "stand" | "front" | "left" | "right";
type Props = { ch: Ch; c: Copy; talk: Talk; place: Place; onFront: () => void; onPick: (v: string) => void };

const pickLabel = (v: string, c: Copy): string =>
  v === "restart" ? c.chat.restart : AREAS.includes(v as Area) ? c.areas[v as Area] : c.flow[v as NodeId];

export function Phone({ ch, c, talk, place, onFront, onPick }: Props) {
  const list = useRef<HTMLDivElement>(null);
  const height = useRef(0);
  const mine = useRef(false);
  const { id, name } = CHANNELS[ch];
  const behind = place === "left" || place === "right";

  // A conversa encosta embaixo por transform: sobe deslizando e nada na página muda de lugar.
  useLayoutEffect(() => {
    const el = list.current!;
    const settle = () => {
      const h = el.offsetHeight;
      const fresh = h < height.current * 0.6 || !height.current;
      height.current = h;
      el.style.transition = fresh || isCalm() ? "none" : "";
      el.style.transform = `translateY(${el.parentElement!.clientHeight - h}px)`;
    };
    settle();
    const ro = new ResizeObserver(settle);
    ro.observe(el);
    ro.observe(el.parentElement!);
    return () => ro.disconnect();
  }, [talk]);

  // Quem escolhe pelo teclado continua na conversa quando as próximas opções chegam.
  useLayoutEffect(() => {
    if (talk.options && mine.current && document.activeElement === document.body) list.current!.querySelector("button")?.focus({ preventScroll: true });
  }, [talk.options]);

  const pick = (v: string) => {
    mine.current = true;
    list.current!.ariaLive = "polite";
    onPick(v);
  };

  return (
    <section className={`phone phone--${id} phone--${place}`} aria-label={`${c.chat.conversation} ${name}`}>
      <p className="phone-app">{name}</p>
      <div className="phone-screen" inert={behind}>
        <header className="phone-head">
          <span className="phone-face">
            <Robot />
          </span>
          <span>
            <b>{c.chat.name}</b>
            <small>{talk.typing ? c.chat.typing : c.chat.online}</small>
          </span>
        </header>
        <div className="chat">
          <div className="chat-list" ref={list} role="log" aria-live="off">
            {talk.msgs.map((m) => (
              <Bubble key={m.id} m={m} c={c} />
            ))}
            {talk.typing && (
              <p className="bubble bubble--bot bubble--dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </p>
            )}
            {talk.options && (
              <div className={`picks picks--${talk.options.of}`}>
                {talk.options.picks.map((v) => (
                  <button key={v} type="button" onClick={() => pick(v)}>
                    {pickLabel(v, c)}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      {behind && <button type="button" className="phone-raise" onClick={onFront} tabIndex={-1} aria-label={`${c.hero.front}: ${name}`} />}
    </section>
  );
}

function Bubble({ m, c }: { m: Msg; c: Copy }) {
  if (m.who === "note") return <p className="note">{c.chat.ended}</p>;
  if (m.who === "me") return <p className="bubble bubble--me">{m.say === "hi" ? c.chat.hi : pickLabel(m.say, c)}</p>;
  if (m.say === "card") {
    const [name, text] = c.people[m.area];
    return (
      <div className="bubble bubble--bot bubble--card">
        <AreaArt area={m.area} />
        <b>{name}</b>
        <span>{text}</span>
      </div>
    );
  }
  if (m.say === "links")
    return (
      <p className="bubble bubble--bot bubble--links">
        <span>{c.flow.rowFb}</span>
        <span>{c.flow.rowIg}</span>
      </p>
    );
  if (m.say === "aboutLink")
    return (
      <p className="bubble bubble--bot bubble--links">
        <span>{c.msg.aboutLink}</span>
      </p>
    );
  return <p className="bubble bubble--bot">{c.msg[m.say]}</p>;
}
