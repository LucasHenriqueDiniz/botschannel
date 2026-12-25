import { useEffect, useRef } from "react";
import type { Copy } from "../lib/copy";
import { isCalm } from "../lib/env";
import { CHANNELS } from "../lib/flow";
import { Robot } from "../Robot";
import type { PlatformCopy } from "./copy";
import type { Chat, Note, Said, Status } from "./data";
import { STATUS, TONE } from "./data";
import { Dot } from "./Overview";

type ChatsProps = {
  c: Copy;
  p: PlatformCopy;
  chats: Chat[];
  filter: Status;
  open: Chat | null;
  count: Record<Status, number>;
  onFilter: (s: Status) => void;
  onOpen: (id: number | null) => void;
  onMove: (chat: Chat, to: Status, note: Note) => void;
  onReply: (chat: Chat, i: number) => void;
};

export function Chats({ c, p, chats, filter, open, count, onFilter, onOpen, onMove, onReply }: ChatsProps) {
  const log = useRef<HTMLDivElement>(null);
  const say = (l: Said): string => (l.who === "note" ? p[l.note] : "reply" in l ? (l.who === "team" ? p.replies : p.answers)[l.reply] : p.people[l.person][l.line]);
  const last = (x: Chat) => say([...x.lines].reverse().find((l) => l.who !== "note")!);
  const shown = chats.filter((x) => x.status === filter);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: isCalm() ? "auto" : "smooth" });
  }, [open?.lines.length, open?.typing, open?.id]);

  return (
    <div className={`chats ${open ? "chats--open" : ""}`}>
      <div className="inbox">
        <div className="inbox-tabs">
          {STATUS.map((s) => (
            <button key={s} type="button" aria-pressed={s === filter} onClick={() => onFilter(s)}>
              {c.panel.status[s]} <b>{count[s]}</b>
            </button>
          ))}
        </div>
        <ul>
          {shown.map((x) => (
            <li key={x.id}>
              <button type="button" className="talk" aria-pressed={x.id === open?.id} onClick={() => onOpen(x.id)}>
                <span className="talk-face" style={{ background: TONE[x.ch] }}>
                  {p.people[x.id][0][0]}
                </span>
                <span className="talk-text">
                  <b>{p.people[x.id][0]}</b>
                  <small>{x.time}</small>
                  <span>{last(x)}</span>
                </span>
              </button>
            </li>
          ))}
          {!shown.length && <li className="inbox-none">{p.empty}</li>}
        </ul>
      </div>
      <div className="desk">
        {open ? (
          <>
            <header className="desk-top">
              <button type="button" className="desk-back" onClick={() => onOpen(null)}>
                ‹ {p.goBack}
              </button>
              <span className="desk-who">
                <b>{p.people[open.id][0]}</b>
                <small>
                  <Dot ch={open.ch} />
                  {CHANNELS[open.ch].name}
                </small>
              </span>
              <span className={`state state--${open.status}`}>{c.panel.status[open.status]}</span>
            </header>
            <div className="desk-log" ref={log} role="log" tabIndex={0} aria-label={p.people[open.id][0]}>
              {open.lines.map((l, i) =>
                l.who === "note" ? (
                  <p key={i} className="note">
                    {say(l)}
                  </p>
                ) : (
                  <p key={i} className={`bubble ${l.who === "them" ? "bubble--bot" : `bubble--me bubble--${l.who}`}`}>
                    {say(l)}
                  </p>
                )
              )}
              {open.typing && (
                <p className="bubble bubble--bot bubble--dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </p>
              )}
            </div>
            <footer className="desk-acts" data-tour="take">
              {open.status === "waiting" && (
                <button type="button" className="act act--main" onClick={() => onMove(open, "active", "took")}>
                  {p.take}
                </button>
              )}
              {open.status === "active" && (
                <>
                  <p>{p.templatesHint}</p>
                  {p.replies.map((r, i) => (
                    <button key={i} type="button" className="act" aria-disabled={open.typing} onClick={() => !open.typing && onReply(open, i)}>
                      {r}
                    </button>
                  ))}
                  <button type="button" className="act act--end" onClick={() => onMove(open, "history", "closed")}>
                    {p.close}
                  </button>
                </>
              )}
              {open.status === "history" && (
                <button type="button" className="act act--main" onClick={() => onMove(open, "active", "reopened")}>
                  {p.reopen}
                </button>
              )}
            </footer>
          </>
        ) : (
          <p className="desk-none">
            <Robot />
            {p.choose}
          </p>
        )}
      </div>
    </div>
  );
}
