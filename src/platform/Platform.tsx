import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Line } from "../Icon";
import { Langs } from "../Langs";
import type { Copy, Lang } from "../lib/copy";
import { COPY } from "../lib/copy";
import { isCalm } from "../lib/env";
import type { Ch } from "../lib/flow";
import { CHANNELS } from "../lib/flow";
import { useLang } from "../lib/lang";
import { Logo, Robot } from "../Robot";
import { Chats } from "./Chats";
import type { PlatformCopy } from "./copy";
import { PLATFORM } from "./copy";
import type { Chat, Note, Status } from "./data";
import { BOTS, CHATS, CHS, tally } from "./data";
import { Dot, Overview, Sample } from "./Overview";
import type { Flow } from "./studio/flow.ts";
import { emptyFlow } from "./studio/flow.ts";
import { SAMPLES } from "./studio/samples.ts";
import { WORDS } from "./studio/words.ts";
import { Tour } from "./Tour";

// O editor é pesado: desce enquanto a pessoa ainda está na entrada.
const getStudio = () => import("./studio/Studio.tsx");
const Studio = lazy(() =>
  getStudio().then(
    (m) => ({ default: m.Studio }),
    // A conexão caiu ou saiu versão nova no meio da visita: carregar a página de novo resolve os dois.
    () => {
      location.reload();
      return new Promise<never>(() => {});
    }
  )
);

type Tab = "overview" | "chats" | "bots";
const TABS: Tab[] = ["overview", "chats", "bots"];
const ICONS: Record<Tab, string> = {
  overview: "M4 20V11M10 20V4M16 20v-7M22 20H2",
  chats: "M4 5h16v11h-8l-5 4v-4H4z",
  bots: "M5 9h14v10H5zM12 9V5M9 13v2M15 13v2"
};

export function Platform() {
  const [lang, pick] = useLang(PLATFORM);
  const [gate, setGate] = useState<"shut" | "opening" | "open">("shut");
  // Recomeçar troca a chave: tudo lá dentro nasce de novo.
  const [round, setRound] = useState(0);
  const c = COPY[lang];
  const p = PLATFORM[lang];

  useEffect(() => void getStudio().catch(() => {}), []);
  const enter = () => {
    setGate("opening");
    setTimeout(() => setGate("open"), isCalm() ? 0 : 620);
  };

  return (
    <>
      {gate !== "shut" && <Inside key={round} c={c} p={p} lang={lang} onLang={pick} guided={round === 0} ready={gate === "open"} onRestart={() => setRound((n) => n + 1)} onLeave={() => setGate("shut")} />}
      {gate !== "open" && <Login c={c} p={p} lang={lang} onLang={pick} opening={gate === "opening"} onEnter={enter} />}
    </>
  );
}

type Shell = { c: Copy; p: PlatformCopy; lang: Lang; onLang: (l: Lang) => void };

/** Entrada de mentira: já vem preenchida e não tem campo para digitar. */
function Login({ c, p, lang, onLang, opening, onEnter }: Shell & { opening: boolean; onEnter: () => void }) {
  const l = p.login;
  return (
    <main className={`login ${opening ? "login--open" : ""}`}>
      <div className="login-brand">
        <div className="hashes" aria-hidden="true" />
        <h1>Bots Channel</h1>
        <p>{l.slogan}</p>
        <Robot wave />
      </div>
      <div className="login-side">
        <div className="login-top">
          <a href="/">‹ {p.back}</a>
          <Langs lang={lang} label={c.langLabel} onLang={onLang} />
        </div>
        <div className="login-form">
          <h2>
            <span aria-hidden="true"># </span>
            {l.title}
          </h2>
          <dl>
            <dt>{l.user}</dt>
            <dd>{l.guest}</dd>
            <dt>{l.pass}</dt>
            <dd aria-hidden="true">•••••••••</dd>
          </dl>
          <button type="button" className="big-button" onClick={onEnter} disabled={opening}>
            {l.enter} <span aria-hidden="true">→</span>
          </button>
          <p>{l.note}</p>
          <Sample c={c} />
        </div>
      </div>
    </main>
  );
}

const firstTab = (): Tab => TABS.find((t) => `#${t}` === location.hash) ?? "overview";

function Inside({ c, p, lang, onLang, guided, ready, onRestart, onLeave }: Shell & { guided: boolean; ready: boolean; onRestart: () => void; onLeave: () => void }) {
  const [tab, setTab] = useState<Tab>(guided ? firstTab : "overview");
  const [filter, setFilter] = useState<Status>("waiting");
  const [openId, setOpenId] = useState<number | null>(null);
  const [chats, setChats] = useState(CHATS);
  const [sent, setSent] = useState([0, 0, 0]);
  const [bots, setBots] = useState(BOTS);
  /** Fluxos em que a pessoa mexeu. Os intocados seguem o idioma da tela. */
  const [flows, setFlows] = useState<(Flow | undefined)[]>([undefined, undefined, undefined]);
  const flowAt = (i: number) => flows[i] ?? SAMPLES[lang][i];
  /** Bot com o fluxo aberto. */
  const [editing, setEditing] = useState<number | null>(null);
  // Quem chega por um atalho para uma tela não passa pelo passeio.
  const [step, setStep] = useState<number | null>(guided && firstTab() === "overview" ? 0 : null);
  const page = useRef<HTMLDivElement>(null);
  const timers = useRef(new Map<number, number>());
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    history.replaceState(null, "", tab === "overview" ? location.pathname + location.search : `#${tab}`);
    page.current!.scrollTop = 0;
  }, [tab]);

  const count = tally(chats);
  const change = (id: number, f: (x: Chat) => Chat) => setChats((all) => all.map((x) => (x.id === id ? f(x) : x)));
  const add = (ch: Ch) => setSent((n) => n.map((v, i) => (i === ch ? v + 1 : v)));

  const go = (t: Tab) => {
    setTab(t);
    setEditing(null);
  };
  const show = (s: Status) => {
    go("chats");
    setFilter(s);
    setOpenId(chats.find((x) => x.status === s)?.id ?? null);
  };

  const move = (chat: Chat, status: Status, note: Note) => {
    clearTimeout(timers.current.get(chat.id));
    change(chat.id, (x) => ({ ...x, typing: false, status, lines: [...x.lines, { who: "note", note }] }));
    // A lista acompanha a conversa, para a pessoa não perder de vista o que acabou de mudar.
    setFilter(status);
  };
  const reply = (chat: Chat, i: number) => {
    change(chat.id, (x) => ({ ...x, typing: true, lines: [...x.lines, { who: "team", reply: i }] }));
    add(chat.ch);
    const t = window.setTimeout(() => {
      change(chat.id, (x) => ({ ...x, typing: false, lines: [...x.lines, { who: "them", reply: i }] }));
      add(chat.ch);
    }, isCalm() ? 0 : 1100);
    timers.current.set(chat.id, t);
  };

  /** Leva a pessoa até a tela da dica. */
  const guide = (n: number) => {
    setStep(n);
    if (n === 0) go("overview");
    if (n === 1) show("waiting");
    if (n >= 2) go("bots");
    if (n >= 3) setEditing(0);
  };
  const endTour = useCallback(() => setStep(null), []);
  /** Fazer o que a dica pede também passa para a próxima. */
  const did = (n: number) => {
    if (step === n) guide(n + 1);
  };
  const edit = (i: number) => {
    setEditing(i);
    if (i === 0) did(2);
  };
  const create = () => {
    setFlows((all) => [...all, emptyFlow(`${WORDS[lang].myFlow} ${all.length - 2}`)]);
    setEditing(flows.length);
    endTour();
  };

  return (
    <div className={`plat ${editing === null ? "" : "plat--studio"}`} inert={!ready}>
      <h1 className="only-reader">{p.heading}</h1>
      <header className="plat-bar">
        <a className="plat-back" href="/">
          ‹ <span className="long">{p.back}</span>
          <span className="short">{p.backShort}</span>
        </a>
        <span className="plat-brand">
          <Logo size={38} />
          <b>Bots Channel</b>
        </span>
        <Sample c={c} />
        <Langs lang={lang} label={c.langLabel} onLang={onLang} />
        <button type="button" className="plat-restart" onClick={onRestart}>
          {p.restart}
        </button>
      </header>

      <nav className="app-menu" aria-label={p.menu}>
        {TABS.map((t) => (
          <button key={t} type="button" aria-current={t === tab ? "page" : undefined} onClick={() => go(t)}>
            <Line d={ICONS[t]} />
            {p.tabs[t]}
            {t === "chats" && count.waiting > 0 && <span className="badge">{count.waiting}</span>}
          </button>
        ))}
        <button type="button" onClick={() => guide(0)}>
          <Line d="M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 18v.1" />
          {p.tips}
        </button>
        <span className="app-robot" aria-hidden="true">
          <Robot wave />
        </span>
      </nav>

      <main className="plat-page" ref={page} key={editing === null ? tab : "flow"}>
        {tab === "overview" && <Overview c={c} count={count} sent={sent} on={bots.map((b) => b.on)} onStatus={(s) => (step === 0 ? guide(1) : show(s))} onBots={() => go("bots")} />}
        {tab === "chats" && (
          <Chats
            c={c}
            p={p}
            chats={chats}
            filter={filter}
            open={chats.find((x) => x.id === openId) ?? null}
            count={count}
            onFilter={(s) => {
              setFilter(s);
              setOpenId(null);
            }}
            onOpen={setOpenId}
            onMove={move}
            onReply={reply}
          />
        )}
        {tab === "bots" && editing !== null && (
          <Suspense>
            <Studio
              lang={lang}
              flow={flowAt(editing)}
              names={flows.map((_, i) => flowAt(i).name)}
              current={editing}
              onFlow={(f) => setFlows((all) => all.map((x, i) => (i === editing ? f : x)))}
              onOpen={setEditing}
              onCreate={create}
              onBack={() => setEditing(null)}
              onLeave={onLeave}
              onTips={() => guide(3)}
              onPicked={() => did(3)}
              onTested={endTour}
            />
          </Suspense>
        )}
        {tab === "bots" && editing === null && (
          <ul className="bots">
            {bots.map((b, i) => {
              const set = (f: (x: typeof b) => typeof b) => setBots((all) => all.map((x, n) => (n === i ? f(x) : x)));
              const name = c.panel.bots[i];
              return (
                <li key={i} className={`card bot ${b.on ? "on" : ""}`}>
                  <span className="bot-face" aria-hidden="true">
                    <Robot asleep={!b.on} wave={b.on} />
                  </span>
                  <div className="bot-text">
                    <h3>{name}</h3>
                    <p>{p.botText[i]}</p>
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
                  <button type="button" className="act act--main bot-flow" data-tour={i === 0 ? "flow" : undefined} aria-label={`${p.openFlow}: ${name}`} onClick={() => edit(i)}>
                    {p.openFlow}
                  </button>
                </li>
              );
            })}
            {flows.slice(3).map((f, i) => (
              <li key={`my-${i}`} className="card bot bot--mine">
                <span className="bot-face" aria-hidden="true">
                  <Robot asleep />
                </span>
                <div className="bot-text">
                  <h3>{f!.name}</h3>
                </div>
                <button type="button" className="act act--main bot-flow" aria-label={`${p.openFlow}: ${f!.name}`} onClick={() => edit(i + 3)}>
                  {p.openFlow}
                </button>
              </li>
            ))}
            <li>
              <button type="button" className="act bot-new" onClick={create}>
                <Line d="M12 5v14M5 12h14" />
                {WORDS[lang].create}
              </button>
            </li>
          </ul>
        )}
      </main>
      {ready && step !== null && <Tour p={p} step={step} text={step === 1 && chats.find((x) => x.id === openId)?.status === "active" ? p.tour.taken : p.tour.steps[step]} onStep={guide} onEnd={endTour} />}
    </div>
  );
}
