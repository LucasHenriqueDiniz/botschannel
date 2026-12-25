import { useEffect, useRef, useState } from "react";
import { Line } from "../Icon";
import type { Copy } from "../lib/copy";
import { isCalm } from "../lib/env";
import { CHANNELS } from "../lib/flow";
import { Robot } from "../Robot";
import { Sheet } from "../Sheet";
import type { PlatformCopy } from "./copy";
import type { Chat, Said, Status } from "./data";
import { STATUS, TONE } from "./data";
import { Dot } from "./Overview";
import { Barred, Face, firstName, roleText, SIGN, teamText } from "./parts";
import type { Perm, Staff } from "./staff.ts";
import { can, memberOf, roleOf } from "./staff.ts";

export type Move = "take" | "close" | "reopen" | { person: number } | { team: number };

type ChatsProps = {
  c: Copy;
  p: PlatformCopy;
  chats: Chat[];
  filter: Status;
  open: Chat | null;
  count: Record<Status, number>;
  staff: Staff;
  company: string;
  /** Aplicativos ligados em Configurações. */
  apps: boolean[];
  onFilter: (s: Status) => void;
  onOpen: (id: number | null) => void;
  onMove: (chat: Chat, move: Move) => void;
  onSay: (chat: Chat, said: { reply: number } | { text: string }) => void;
};

/** O texto de uma fala, com os nomes de quem está na equipe agora. */
export const sayer = (p: PlatformCopy, staff: Staff, company: string) => {
  const name = (id: number) => {
    const m = memberOf(staff, id);
    return m ? firstName(m.name) : p.former;
  };
  const say = (l: Said): string => {
    if (l.who === "note") return p.notes[l.note](name(l.by), l.to ?? "");
    if ("text" in l) return l.text;
    if ("nod" in l) return p.nods[l.nod];
    if ("reply" in l) return l.who === "team" ? p.replies(name(l.by), company)[l.reply] : p.answers[l.reply];
    return p.people[l.person][l.line];
  };
  return { name, say };
};

export function Chats({ c, p, chats, filter, open, count, staff, company, apps, onFilter, onOpen, onMove, onSay }: ChatsProps) {
  const log = useRef<HTMLDivElement>(null);
  const [moving, setMoving] = useState(false);
  const { name, say } = sayer(p, staff, company);
  const last = (x: Chat) => say([...x.lines].reverse().find((l) => l.who !== "note")!);
  const shown = chats.filter((x) => x.status === filter);
  const teamName = (id: number | undefined) => {
    const t = staff.teams.find((x) => x.id === id);
    return t && teamText(p, t)[0];
  };
  const mine = !!open && open.owner === staff.me;
  /** O que ainda faz sentido pedir nesta conversa. */
  const asks: Perm[] = open?.status === "history" ? ["reply"] : open?.status === "waiting" ? ["reply", "transfer"] : ["reply", "transfer", "close"];

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: isCalm() ? "auto" : "smooth" });
  }, [open?.lines.length, open?.typing, open?.id]);

  if (!can(staff, "view"))
    return (
      <div className="shut">
        <Robot asleep />
        <Barred p={p} staff={staff} perms={["view"]} />
      </div>
    );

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
                  {(x.owner !== null && x.status !== "history") || teamName(x.team) ? (
                    <em>
                      {x.owner !== null && x.status !== "history" && <Face name={memberOf(staff, x.owner)?.name ?? "?"} tone={memberOf(staff, x.owner)?.tone ?? "#c3cbd1"} size={20} />}
                      {x.owner !== null && x.status !== "history" ? name(x.owner) : teamName(x.team)}
                    </em>
                  ) : null}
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
              <button type="button" className="desk-back" onClick={() => onOpen(null)} aria-label={p.goBack}>
                ‹
              </button>
              <span className="desk-who">
                <b>{p.people[open.id][0]}</b>
                <small>
                  <Dot ch={open.ch} />
                  {CHANNELS[open.ch].name}
                  {open.status === "active" && open.owner !== null && `, ${p.withWho(name(open.owner))}`}
                  {open.status === "waiting" && teamName(open.team) && `, ${teamName(open.team)}`}
                </small>
              </span>
              <span className={`state state--${open.status}`}>{c.panel.status[open.status]}</span>
              {open.status !== "history" && (
                <button type="button" className="act desk-tool" aria-label={p.transfer} disabled={!can(staff, "transfer")} onClick={() => setMoving(true)}>
                  <Line d={can(staff, "transfer") ? SIGN.move : SIGN.lock} size={22} />
                  <span>{p.transfer}</span>
                </button>
              )}
              {open.status === "active" && (
                <button type="button" className="act act--end desk-tool" aria-label={p.close} disabled={!can(staff, "close")} onClick={() => onMove(open, "close")}>
                  <Line d={can(staff, "close") ? SIGN.done : SIGN.lock} size={22} />
                  <span>{p.close}</span>
                </button>
              )}
            </header>
            <div className="desk-log" ref={log} role="log" tabIndex={0} aria-label={p.people[open.id][0]}>
              {open.lines.map((l, i) =>
                l.who === "note" ? (
                  <p key={i} className="note">
                    {say(l)}
                  </p>
                ) : (
                  <p key={i} className={`bubble ${l.who === "them" ? "bubble--bot" : `bubble--me bubble--${l.who}`}`}>
                    {l.who === "team" && <small className="bubble-by">{name(l.by)}</small>}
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
              {!apps[open.ch] ? (
                <Shut p={p} text={p.appOff(CHANNELS[open.ch].name)} />
              ) : !can(staff, "reply") ? (
                <>
                  <Barred p={p} staff={staff} perms={asks} />
                  <Shut p={p} />
                </>
              ) : (
                <>
                  {open.status === "waiting" && (
                    <button type="button" className="act act--main" onClick={() => onMove(open, "take")}>
                      {p.take}
                    </button>
                  )}
                  {open.status === "history" && (
                    <button type="button" className="act act--main" onClick={() => onMove(open, "reopen")}>
                      {p.reopen}
                    </button>
                  )}
                  {open.status === "active" && !mine && (
                    <Shut p={p} text={p.notYours(name(open.owner ?? -1))}>
                      <button type="button" className="act act--main" onClick={() => onMove(open, "take")}>
                        {p.take}
                      </button>
                    </Shut>
                  )}
                  {open.status === "active" && mine && <Write key={`${open.id}-${staff.me}`} p={p} replies={p.replies(name(staff.me), company)} onSay={(s) => onSay(open, s)} />}
                  <Barred p={p} staff={staff} perms={asks} />
                </>
              )}
            </footer>
            {moving && (
              <Sheet title={p.transferTitle(p.people[open.id][0])} onClose={() => setMoving(false)}>
                {(close) => {
                  const go = (m: Move) => () => {
                    close();
                    onMove(open, m);
                  };
                  const people = staff.members.filter((m) => m.id !== open.owner && can(staff, "reply", m.id));
                  return (
                    <>
                      {people.length > 0 && <h3>{p.toPerson}</h3>}
                      <div className="sheet-list">
                        {people.map((m) => (
                          <button key={m.id} type="button" onClick={go({ person: m.id })}>
                            <Face name={m.name} tone={m.tone} size={42} />
                            <span>
                              <b>{m.name}</b>
                              <small>{roleText(p, roleOf(staff, m.id))[0]}</small>
                            </span>
                          </button>
                        ))}
                      </div>
                      {staff.teams.length > 0 && <h3>{p.toTeam}</h3>}
                      <div className="sheet-list">
                        {staff.teams.map((t) => (
                          <button key={t.id} type="button" onClick={go({ team: t.id })}>
                            <span className="sheet-sign">
                              <Line d={SIGN.team} />
                            </span>
                            <span>
                              <b>{teamText(p, t)[0]}</b>
                              <small>{teamText(p, t)[1]}</small>
                            </span>
                          </button>
                        ))}
                      </div>
                      <footer>
                        <button type="button" className="act" onClick={close}>
                          {p.cancel}
                        </button>
                      </footer>
                    </>
                  );
                }}
              </Sheet>
            )}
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

/** A caixa de mensagem travada, com o motivo escrito em cima. */
const Shut = ({ p, text, children }: { p: PlatformCopy; text?: string; children?: React.ReactNode }) => (
  <>
    {text && (
      <div className="barred">
        <Line d={SIGN.lock} size={22} />
        <p>{text}</p>
      </div>
    )}
    <div className="write write--shut">
      <textarea rows={1} disabled aria-label={p.write} placeholder={p.locked} />
      <span className="write-send">
        <Line d={SIGN.lock} />
      </span>
    </div>
    {children}
  </>
);

function Write({ p, replies, onSay }: { p: PlatformCopy; replies: string[]; onSay: (said: { reply: number } | { text: string }) => void }) {
  const [text, setText] = useState("");
  const send = () => {
    if (!text.trim()) return;
    onSay({ text: text.trim() });
    setText("");
  };
  return (
    <>
      <div className="models" role="group" aria-label={p.templatesHint}>
        {replies.map((r, i) => (
          <button key={i} type="button" className="act" onClick={() => onSay({ reply: i })}>
            {r}
          </button>
        ))}
      </div>
      <form
        className="write"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <textarea
          rows={1}
          maxLength={400}
          value={text}
          aria-label={p.write}
          placeholder={p.write}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            send();
          }}
        />
        <button type="submit" className="write-send" aria-label={p.send} disabled={!text.trim()}>
          <Line d={SIGN.send} />
        </button>
      </form>
    </>
  );
}
