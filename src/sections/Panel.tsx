import { useEffect, useRef, useState } from "react";
import type { Copy } from "../lib/copy";
import { isCalm } from "../lib/env";
import type { Ch } from "../lib/flow";
import { CHANNELS } from "../lib/flow";
import { Logo, Robot } from "../Robot";

type Tab = "overview" | "chats" | "bots";
type Status = "waiting" | "active" | "history";
type Line = { who: "them" | "bot" | "team"; person: number; line: number } | { who: "them" | "team"; reply: number } | { who: "note"; note: "took" | "closed" | "reopened" };
type Chat = { id: number; ch: Ch; status: Status; time: string; lines: Line[]; typing?: boolean };

const TABS: Tab[] = ["overview", "chats", "bots"];
const STATUS: Status[] = ["waiting", "active", "history"];
const CHS: Ch[] = [0, 1, 2];
/** Tons dos aplicativos para o gráfico em fundo escuro, conferidos para daltonismo e contraste. */
const TONE = ["#1fa86a", "#2f8fdc", "#e8478c"];

const spoken = (person: number, ...who: ("them" | "bot" | "team")[]): Line[] => who.map((w, i) => ({ who: w, person, line: i + 1 }));
const CHATS: Chat[] = [
  { id: 0, ch: 0, status: "waiting", time: "14:32", lines: spoken(0, "them", "bot") },
  { id: 1, ch: 2, status: "waiting", time: "14:28", lines: spoken(1, "them", "bot") },
  { id: 2, ch: 1, status: "active", time: "14:20", lines: spoken(2, "them", "bot", "team") },
  { id: 3, ch: 0, status: "active", time: "14:05", lines: spoken(3, "them", "bot", "team") },
  { id: 4, ch: 1, status: "history", time: "11:47", lines: spoken(4, "them", "bot") },
  { id: 5, ch: 2, status: "history", time: "10:12", lines: spoken(5, "them", "bot") }
];
/** Mensagens de mentira por dia, uma linha por aplicativo. */
const WEEK = [
  [18, 24, 21, 30, 34, 26, 17],
  [9, 12, 15, 11, 18, 14, 8],
  [12, 10, 16, 19, 22, 28, 12]
];
const BOTS = [
  { on: true, apps: [true, true, true] },
  { on: true, apps: [true, true, false] },
  { on: false, apps: [true, false, true] }
];

const Dot = ({ ch }: { ch: Ch }) => <i className="dot" style={{ background: TONE[ch] }} />;

const ICONS: Record<Tab, string> = {
  overview: "M4 20V11M10 20V4M16 20v-7M22 20H2",
  chats: "M4 5h16v11h-8l-5 4v-4H4z",
  bots: "M5 9h14v10H5zM12 9V5M9 13v2M15 13v2"
};

export function Panel({ c }: { c: Copy }) {
  const p = c.panel;
  const [tab, setTab] = useState<Tab>("overview");
  const [filter, setFilter] = useState<Status>("waiting");
  const [openId, setOpenId] = useState<number | null>(null);
  const [chats, setChats] = useState(CHATS);
  const [sent, setSent] = useState([0, 0, 0]);
  const [bots, setBots] = useState(BOTS);
  const app = useRef<HTMLDivElement>(null);
  const timers = useRef(new Map<number, number>());
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const count = (s: Status) => chats.filter((x) => x.status === s).length;
  const change = (id: number, f: (x: Chat) => Chat) => setChats((all) => all.map((x) => (x.id === id ? f(x) : x)));
  const tally = (ch: Ch) => setSent((n) => n.map((v, i) => (i === ch ? v + 1 : v)));

  // Em tela estreita, o painel sobe para o que acabou de abrir caber inteiro.
  const near = () => {
    if (window.innerWidth < 700) app.current!.scrollIntoView({ block: "start", behavior: isCalm() ? "instant" : "smooth" });
  };

  const go = (t: Tab) => {
    setTab(t);
    near();
  };

  const show = (s: Status) => {
    go("chats");
    setFilter(s);
    setOpenId(chats.find((x) => x.status === s)?.id ?? null);
  };

  const move = (chat: Chat, status: Status, note: "took" | "closed" | "reopened") => {
    clearTimeout(timers.current.get(chat.id));
    change(chat.id, (x) => ({ ...x, typing: false, status, lines: [...x.lines, { who: "note", note }] }));
    // A lista acompanha a conversa, para a pessoa não perder de vista o que acabou de mudar.
    setFilter(status);
  };

  const reply = (chat: Chat, i: number) => {
    change(chat.id, (x) => ({ ...x, typing: true, lines: [...x.lines, { who: "team", reply: i }] }));
    tally(chat.ch);
    const t = window.setTimeout(() => {
      change(chat.id, (x) => ({ ...x, typing: false, lines: [...x.lines, { who: "them", reply: i }] }));
      tally(chat.ch);
    }, isCalm() ? 0 : 1100);
    timers.current.set(chat.id, t);
  };

  return (
    <section className="panel" id="painel" aria-labelledby="panel-title">
      <div className="wrap">
        <div className="panel-top">
          <h2 id="panel-title">{p.title}</h2>
          <p>{p.lead}</p>
        </div>
        <div className="app" ref={app}>
          <header className="app-bar">
            <Logo size={38} />
            <b>Bots Channel</b>
            <span className="sample">
              <b>{p.tag}</b> <span>{p.tagText}</span>
            </span>
          </header>
          <nav className="app-menu" aria-label={p.menu}>
            {TABS.map((t) => (
              <button key={t} type="button" aria-current={t === tab ? "page" : undefined} onClick={() => go(t)}>
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={ICONS[t]} />
                </svg>
                {p.tabs[t]}
                {t === "chats" && count("waiting") > 0 && <span className="badge">{count("waiting")}</span>}
              </button>
            ))}
            <span className="app-robot" aria-hidden="true">
              <Robot wave />
            </span>
          </nav>
          <div className="app-page" key={tab}>
            {tab === "overview" && (
              <div className="overview">
                {STATUS.map((s) => (
                  <button key={s} type="button" className={`tile tile--${s}`} onClick={() => show(s)}>
                    <span>{p.status[s]}</span>
                    <strong>{count(s)}</strong>
                    <small>{p.open} ›</small>
                  </button>
                ))}
                <Week c={c} sent={sent} />
                <div className="card bots-card">
                  <h3>{p.botsOn}</h3>
                  <p className="big">
                    {bots.filter((b) => b.on).length} {p.of} {bots.length}
                  </p>
                  <div className="bots-row" aria-hidden="true">
                    {bots.map((b, i) => (
                      <span key={i} className={b.on ? "on" : ""}>
                        <Robot asleep={!b.on} />
                        <b>{p.bots[i][0]}</b>
                      </span>
                    ))}
                  </div>
                  <button type="button" className="act" onClick={() => go("bots")}>
                    {p.manage}
                  </button>
                </div>
              </div>
            )}
            {tab === "chats" && (
              <Chats c={c} chats={chats} filter={filter} open={chats.find((x) => x.id === openId) ?? null} count={count} onFilter={(s) => { setFilter(s); setOpenId(null); }} onOpen={(id) => { setOpenId(id); near(); }} onMove={move} onReply={reply} />
            )}
            {tab === "bots" && (
              <ul className="bots">
                {bots.map((b, i) => {
                  const [name, text] = p.bots[i];
                  const set = (f: (x: typeof b) => typeof b) => setBots((all) => all.map((x, n) => (n === i ? f(x) : x)));
                  return (
                    <li key={i} className={`card bot ${b.on ? "on" : ""}`}>
                      <span className="bot-face" aria-hidden="true">
                        <Robot asleep={!b.on} wave={b.on} />
                      </span>
                      <div className="bot-text">
                        <h3>{name}</h3>
                        <p>{text}</p>
                      </div>
                      <button type="button" className="switch" role="switch" aria-checked={b.on} aria-label={name} onClick={() => set((x) => ({ ...x, on: !x.on }))}>
                        <i />
                        <span>{b.on ? p.on : p.off}</span>
                      </button>
                      <div className="bot-apps">
                        {CHS.map((ch) => (
                          <button key={ch} type="button" className="chip" aria-pressed={b.apps[ch]} onClick={() => set((x) => ({ ...x, apps: x.apps.map((v, n) => (n === ch ? !v : v)) }))}>
                            <Dot ch={ch} />
                            {CHANNELS[ch].name}
                          </button>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Week({ c, sent }: { c: Copy; sent: number[] }) {
  const p = c.panel;
  const [apps, setApps] = useState([true, true, true]);
  const [day, setDay] = useState<number | null>(null);
  const value = (ch: Ch, d: number) => WEEK[ch][d] + (d === 6 ? sent[ch] : 0);
  const total = (d: number) => CHS.reduce<number>((n, ch) => n + (apps[ch] ? value(ch, d) : 0), 0);
  const top = Math.max(1, ...p.days.map((_, d) => total(d)));

  return (
    <div className="card week">
      <div className="week-top">
        <h3>{p.chart}</h3>
        <div className="week-apps">
          {CHS.map((ch) => (
            <button key={ch} type="button" className="chip" aria-pressed={apps[ch]} onClick={() => setApps((a) => a.map((v, i) => (i === ch ? !v : v)))}>
              <Dot ch={ch} />
              {CHANNELS[ch].name}
            </button>
          ))}
        </div>
      </div>
      <div className="bars" onPointerLeave={() => setDay(null)}>
        {p.days.map((name, d) => (
          <button key={d} type="button" className="day" aria-label={`${name}: ${total(d)}`} onPointerEnter={(e) => e.pointerType === "mouse" && setDay(d)} onFocus={() => setDay(d)} onBlur={() => setDay(null)} onClick={() => setDay(d)}>
            <span className="bar-plot">
              <b>{total(d) || ""}</b>
              <span className="stack" style={{ height: `${(total(d) / top) * 82}%` }}>
                {([2, 1, 0] as Ch[]).filter((ch) => apps[ch]).map((ch) => (
                  <i key={ch} style={{ flexGrow: value(ch, d), background: TONE[ch] }} />
                ))}
              </span>
            </span>
            <span>{name}</span>
            {day === d && total(d) > 0 && (
              <span className={`tip ${d < 2 ? "tip--left" : d > 4 ? "tip--right" : ""}`}>
                {CHS.filter((ch) => apps[ch]).map((ch) => (
                  <span key={ch}>
                    <i style={{ background: TONE[ch] }} />
                    <b>{value(ch, d)}</b> {CHANNELS[ch].name}
                  </span>
                ))}
              </span>
            )}
          </button>
        ))}
        {!apps.some(Boolean) && <p className="bars-none">{p.none}</p>}
      </div>
      <p className="week-hint">{p.chartHint}</p>
      <div className="only-reader">
      <table>
        <caption>{p.chart}</caption>
        <thead>
          <tr>
            <th>{p.day}</th>
            {CHANNELS.map((x) => (
              <th key={x.id}>{x.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {p.days.map((name, d) => (
            <tr key={d}>
              <th>{name}</th>
              {CHS.map((ch) => (
                <td key={ch}>{value(ch, d)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}

type ChatsProps = {
  c: Copy;
  chats: Chat[];
  filter: Status;
  open: Chat | null;
  count: (s: Status) => number;
  onFilter: (s: Status) => void;
  onOpen: (id: number | null) => void;
  onMove: (chat: Chat, to: Status, note: "took" | "closed" | "reopened") => void;
  onReply: (chat: Chat, i: number) => void;
};

function Chats({ c, chats, filter, open, count, onFilter, onOpen, onMove, onReply }: ChatsProps) {
  const p = c.panel;
  const log = useRef<HTMLDivElement>(null);
  const say = (l: Line): string => (l.who === "note" ? p[l.note] : "reply" in l ? (l.who === "team" ? p.replies : p.answers)[l.reply] : p.people[l.person][l.line]);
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
              {p.status[s]} <b>{count(s)}</b>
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
                ‹ {p.back}
              </button>
              <span className="desk-who">
                <b>{p.people[open.id][0]}</b>
                <small>
                  <Dot ch={open.ch} />
                  {CHANNELS[open.ch].name}
                </small>
              </span>
              <span className={`state state--${open.status}`}>{p.status[open.status]}</span>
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
            <footer className="desk-acts">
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
