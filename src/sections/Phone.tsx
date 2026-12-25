import { useLayoutEffect, useRef } from "react";
import { Line } from "../Icon";
import type { Area, Copy } from "../lib/copy";
import { AREAS } from "../lib/copy";
import { isCalm } from "../lib/env";
import type { Ch } from "../lib/flow";
import { CHANNELS } from "../lib/flow";
import { PHOTOS, photoUrl } from "../lib/photos";
import type { Msg, Pick, Talk } from "../lib/talk";
import { GURIAS, Out } from "../Out";
import { Robot } from "../Robot";

type Place = "front" | "left" | "right";
type Props = { ch: Ch; c: Copy; talk: Talk; place: Place; onFront: () => void; onPick: (v: Pick) => void };

const pickLabel = (v: Pick, c: Copy): string =>
  AREAS.includes(v as Area) ? c.areas[v as Area] : v === "women" || v === "about" || v === "social" ? c.flow[v] : c.chat[v as "menu" | "another" | "close" | "restart"];

export function Phone({ ch, c, talk, place, onFront, onPick }: Props) {
  const list = useRef<HTMLDivElement>(null);
  const height = useRef(0);
  const used = useRef(false);
  const { id, name } = CHANNELS[ch];
  const behind = place !== "front";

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
    if (talk.picks.length && !behind && used.current && document.activeElement === document.body) list.current!.querySelector("button")?.focus({ preventScroll: true });
  }, [talk.picks, behind]);

  const pick = (v: Pick) => {
    used.current = true;
    list.current!.ariaLive = "polite";
    onPick(v);
  };

  const raise = () => {
    used.current = true;
    onFront();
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
            {talk.picks.length > 0 && (
              <div className={`picks ${talk.picks.length > 3 ? "picks--many" : ""}`}>
                <p className="turn">{c.chat.turn}</p>
                {talk.picks.map((v) => (
                  <button key={v} type="button" className={talk.pressing === v ? "pressing" : ""} onClick={() => pick(v)}>
                    {pickLabel(v, c)}
                    {talk.pressing === v && <Hand />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      {behind && (
        <button type="button" className="phone-raise" onClick={raise} aria-label={`${c.hero.front}: ${name}`}>
          <b>{name}</b>
        </button>
      )}
    </section>
  );
}

const Hand = () => (
  <svg className="hand" viewBox="0 0 48 56" aria-hidden="true">
    <path d="M18 34V9a5 5 0 0 1 10 0v15l10 2.5q6 1.5 5 8l-2 11q-1.5 8-9 8h-7q-5 0-8-4L6 37q-2-4 1.5-6t6.5 1z" fill="#fff" stroke="#1e191b" strokeWidth="4" strokeLinejoin="round" />
  </svg>
);

function Bubble({ m, c }: { m: Msg; c: Copy }) {
  if (m.who === "note") return <p className="note">{c.chat.ended}</p>;
  if (m.who === "me") return <p className="bubble bubble--me">{m.say === "hi" ? c.chat.hi : pickLabel(m.say, c)}</p>;
  const from = m.from && (
    <small className="from">
      {c.chat.block} <b>{c.flow[m.from]}</b>
    </small>
  );
  return (
    <>
      {from}
      <Said m={m} c={c} />
    </>
  );
}

function Said({ m, c }: { m: Extract<Msg, { who: "bot" }>; c: Copy }) {
  if (m.say === "card") {
    const [name, text, alt] = c.people[m.area];
    return (
      <div className="bubble bubble--bot bubble--card">
        <img className={`card-photo ${PHOTOS[m.area].whole ? "card-photo--whole" : ""}`} src={photoUrl(m.area)} width={480} height={360} alt={alt} />
        <b>{name}</b>
        <span>{text}</span>
      </div>
    );
  }
  if (m.say === "links")
    return (
      <p className="bubble bubble--bot bubble--links">
        <span>{c.flow.rowFb}</span>
        <Out href={GURIAS} hint={c.hero.newTab}>
          {c.flow.rowIg}
          <Line d="M7 17L17 7M8 7h9v9" />
        </Out>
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
