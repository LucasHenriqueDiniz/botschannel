import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Langs } from "../Langs";
import type { Copy, Lang } from "../lib/copy";
import { COPY } from "../lib/copy";
import { isCalm } from "../lib/env";
import type { Ch } from "../lib/flow";
import { useLang } from "../lib/lang";
import { Logo, Robot } from "../Robot";
import { Bots, isAwake } from "./Bots";
import type { Move } from "./Chats";
import { Chats, sayer } from "./Chats";
import type { Company } from "./company.ts";
import { AWAY_BOT, awayIn, clock, COMPANY, withCompany } from "./company.ts";
import type { Alerts } from "./Config";
import { Config } from "./Config";
import type { PlatformCopy } from "./copy";
import { PLATFORM } from "./copy";
import type { Bot, Chat, Said, Status } from "./data";
import { BOTS, CHATS, newcomer, STAFF, tally } from "./data";
import type { Tab } from "./Menu";
import { Menu, TABS } from "./Menu";
import { Overview, Sample } from "./Overview";
import { firstName, roleText, teamText } from "./parts";
import type { Member, Perm, Staff } from "./staff.ts";
import { can, isKept, memberOf, removeMember, roleOf } from "./staff.ts";
import type { Flow } from "./studio/flow.ts";
import { emptyFlow } from "./studio/flow.ts";
import { SAMPLES } from "./studio/samples.ts";
import { WORDS } from "./studio/words.ts";
import type { Seat } from "./TeamScreen";
import { TeamScreen } from "./TeamScreen";
import type { Toast } from "./Toasts";
import { ping, Toasts } from "./Toasts";
import type { Step } from "./Tour";
import { STEPS, Tour } from "./Tour";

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

/** Só o jeito do menu fica guardado, no navegador da pessoa. */
const FOLD = "menu";
const folding = {
  get: () => {
    try {
      return localStorage.getItem(FOLD) === "thin";
    } catch {
      return false; // armazenamento bloqueado pelo navegador
    }
  },
  set: (thin: boolean) => {
    try {
      if (thin) localStorage.setItem(FOLD, "thin");
      else localStorage.removeItem(FOLD);
    } catch {
      // sem armazenamento, vale só nesta visita
    }
  }
};

export function Platform() {
  const [lang, pick] = useLang(PLATFORM);
  const [gate, setGate] = useState<"shut" | "opening" | "open">("shut");
  /** Quem saiu volta para a mesma conta, e tudo continua como estava. */
  const [user, setUser] = useState<string | null>(null);
  // Recomeçar troca a chave: tudo lá dentro nasce de novo.
  const [round, setRound] = useState(0);
  const c = COPY[lang];
  const p = PLATFORM[lang];

  useEffect(() => void getStudio().catch(() => {}), []);
  const enter = () => {
    setGate("opening");
    setTimeout(() => setGate("open"), isCalm() ? 0 : 620);
  };
  const restart = () => {
    folding.set(false);
    setRound((n) => n + 1);
  };
  const leave = (who: string) => {
    setUser(who);
    setGate("shut");
  };

  return (
    <>
      {(gate !== "shut" || user) && <Inside key={round} c={c} p={p} lang={lang} onLang={pick} guided={round === 0} ready={gate === "open"} onRestart={restart} onLeave={leave} />}
      {gate !== "open" && <Login c={c} p={p} lang={lang} onLang={pick} user={user ?? STAFF.members[STAFF.me].user} back={!!user} opening={gate === "opening"} onEnter={enter} />}
    </>
  );
}

type Shell = { c: Copy; p: PlatformCopy; lang: Lang; onLang: (l: Lang) => void };

/** Entrada de mentira: já vem preenchida e não tem campo para digitar. */
function Login({ c, p, lang, onLang, user, back, opening, onEnter }: Shell & { user: string; back: boolean; opening: boolean; onEnter: () => void }) {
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
            <dd>{user}</dd>
            <dt>{l.pass}</dt>
            <dd aria-hidden="true">•••••••••</dd>
          </dl>
          <button type="button" className="big-button" autoFocus={back} onClick={onEnter} disabled={opening}>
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
/** O que o cargo precisa poder para a dica fazer sentido. */
const NEEDS: Partial<Record<Step, Perm>> = { take: "view", roles: "team", hours: "company", flow: "flows", block: "flows", test: "flows" };
/** Quanto tempo depois do passeio chega uma conversa nova. */
const NEWS = 20000;

function Inside({ c, p, lang, onLang, guided, ready, onRestart, onLeave }: Shell & { guided: boolean; ready: boolean; onRestart: () => void; onLeave: (user: string) => void }) {
  const [tab, setTab] = useState<Tab>(guided ? firstTab : "overview");
  const [folded, setFolded] = useState(folding.get);
  const [accountOpen, setAccountOpen] = useState(false);
  const [filter, setFilter] = useState<Status>("waiting");
  const [openId, setOpenId] = useState<number | null>(null);
  const [chats, setChats] = useState(CHATS);
  const [sent, setSent] = useState([0, 0, 0]);
  const [bots, setBots] = useState(BOTS);
  const [staff, setStaff] = useState(STAFF);
  const [seat, setSeat] = useState<Seat>({ tab: "members", role: STAFF.roles[0].id });
  const [company, setCompany] = useState(COMPANY);
  const [apps, setApps] = useState([true, true, true]);
  const [alerts, setAlerts] = useState<Alerts>({ fresh: true, answer: true, sound: false });
  const [toasts, setToasts] = useState<Toast[]>([]);
  /** Fluxos em que a pessoa mexeu. Os intocados seguem o idioma da tela. */
  const [flows, setFlows] = useState<(Flow | undefined)[]>([undefined, undefined, undefined]);
  /** O do robô "Fora do horário" leva o horário e a mensagem de Configurações. */
  const away = useMemo(() => withCompany(flows[AWAY_BOT] ?? SAMPLES[lang][AWAY_BOT], company, lang), [flows[AWAY_BOT], company, lang]);
  const flowAt = (i: number) => (i === AWAY_BOT ? away : (flows[i] ?? SAMPLES[lang][i]));
  /** Bot com o fluxo aberto. */
  const [editing, setEditing] = useState<number | null>(null);
  // Quem chega por um atalho para uma tela não passa pelo passeio.
  const [step, setStep] = useState<Step | null>(guided && firstTab() === "overview" ? "tiles" : null);
  const timers = useRef(new Map<number, number>());
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    if (!ready) return;
    history.replaceState(null, "", tab === "overview" ? location.pathname + location.search : `#${tab}`);
  }, [tab, ready]);

  const me = memberOf(staff, staff.me)!;
  const count = tally(chats);
  const place = company.name ?? p.company;
  const { name, say } = sayer(p, staff, place);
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

  // ---- Avisos
  const toastId = useRef(0);
  const toast = (t: Omit<Toast, "id">) => setToasts((all) => [...all.slice(-2), { ...t, id: ++toastId.current }]);
  const drop = useCallback((id: number) => setToasts((all) => all.filter((t) => t.id !== id)), []);
  /** Conversa que está na frente da pessoa não precisa de aviso. */
  const alert = (chat: Chat, kind: "fresh" | "answer", said: Said) => {
    if (!ready || !can(staff, "view") || !alerts[kind]) return;
    if (alerts.sound) ping();
    if (tab === "chats" && openId === chat.id) return;
    toast({
      title: p.people[chat.id][0],
      text: say(said),
      onOpen: () => {
        go("chats");
        // Entre o aviso e o toque, a conversa pode ter mudado de lista.
        setFilter(live.current.chats.find((x) => x.id === chat.id)!.status);
        setOpenId(chat.id);
      }
    });
  };
  /** Quem responde daqui a pouco usa a tela de daqui a pouco, não a de agora. */
  const live = useRef({ alert, chats });
  live.current = { alert, chats };

  // ---- Conversas
  const move = (chat: Chat, m: Move) => {
    clearTimeout(timers.current.get(chat.id));
    const by = staff.me;
    const next = (status: Status, to: Partial<Chat>, line: Said) => {
      change(chat.id, (x) => ({ ...x, typing: false, status, ...to, lines: [...x.lines, line] }));
      // A lista acompanha a conversa, para a pessoa não perder de vista o que acabou de mudar.
      setFilter(status);
    };
    if (m === "take") return next("active", { owner: by, team: undefined }, { who: "note", note: "took", by });
    if (m === "reopen") return next("active", { owner: by, team: undefined }, { who: "note", note: "reopened", by });
    if (m === "close") return next("history", {}, { who: "note", note: "closed", by });
    const to = "person" in m ? name(m.person) : teamText(p, staff.teams.find((t) => t.id === m.team)!)[0];
    if ("person" in m) next("active", { owner: m.person, team: undefined }, { who: "note", note: "moved", by, to });
    else next("waiting", { owner: null, team: m.team }, { who: "note", note: "queued", by, to });
    toast({ text: p.moved(p.people[chat.id][0], to) });
  };
  const talk = (chat: Chat, said: { reply: number } | { text: string }) => {
    const line: Said = { who: "team", by: staff.me, ...said };
    const back: Said = "reply" in said ? { who: "them", reply: said.reply } : { who: "them", nod: chat.lines.length % p.nods.length };
    clearTimeout(timers.current.get(chat.id));
    change(chat.id, (x) => ({ ...x, typing: true, lines: [...x.lines, line] }));
    add(chat.ch);
    const t = window.setTimeout(() => {
      change(chat.id, (x) => ({ ...x, typing: false, lines: [...x.lines, back] }));
      add(chat.ch);
      live.current.alert(chat, "answer", back);
    }, isCalm() ? 0 : 1100);
    timers.current.set(chat.id, t);
  };
  // Uma pessoa nova escreve no meio da visita, por um aplicativo que esteja ligado.
  const known = chats.some((x) => x.id === 6);
  const door = ([1, 0, 2] as Ch[]).find((ch) => apps[ch]);
  useEffect(() => {
    if (!ready || step || known || door === undefined) return;
    const t = setTimeout(() => {
      const chat = newcomer(door, bots[0].on && bots[0].apps[door]);
      setChats((all) => [chat, ...all]);
      add(door);
      live.current.alert(chat, "fresh", chat.lines[0]);
    }, NEWS);
    return () => clearTimeout(t);
  }, [ready, step, known, door, bots]);

  // ---- Equipe e contas
  const crew = (next: Staff) => (isKept(next) ? setStaff(next) : toast({ text: p.staff.keeper }));
  const remove = (m: Member) => {
    const next = removeMember(staff, m.id);
    if (!isKept(next)) return toast({ text: p.staff.keeper });
    setStaff(next);
    // O que a pessoa atendia volta para a fila.
    for (const x of chats) if (x.owner === m.id && x.status === "active") clearTimeout(timers.current.get(x.id));
    setChats((all) => all.map((x) => (x.owner !== m.id ? x : x.status === "active" ? { ...x, typing: false, status: "waiting", owner: null, lines: [...x.lines, { who: "note", note: "returned", by: staff.me }] } : { ...x, owner: null })));
  };
  const enterAs = (id: number) => {
    const next = { ...staff, me: id };
    setStaff(next);
    toast({ text: p.account.now(memberOf(next, id)!.name, roleText(p, roleOf(next))[0]) });
  };

  // ---- Passeio
  /** Cada conta só passa pelo que o cargo dela deixa ver. */
  const steps = STEPS.filter((s) => !NEEDS[s] || can(staff, NEEDS[s]));
  /** Leva a pessoa até a tela da dica. */
  const guide = (s: Step) => {
    setStep(s);
    setAccountOpen(false);
    if (s === "tiles") go("overview");
    if (s === "take") show("waiting");
    if (s === "roles") {
      go("team");
      // O cargo que não responde é o melhor exemplo.
      setSeat({ tab: "roles", role: (staff.roles.find((r) => !r.can.includes("reply") && !r.can.includes("flows")) ?? staff.roles[staff.roles.length - 1]).id });
    }
    if (s === "account" && editing !== null) go("overview");
    if (s === "hours") go("config");
    if (s === "flow" || s === "block" || s === "test") go("bots");
    if (s === "block" || s === "test") setEditing(0);
  };
  const endTour = useCallback(() => setStep(null), []);
  // Trocou para uma conta que não passa por esta dica: o passeio acaba ali.
  const lost = step !== null && !steps.includes(step);
  useEffect(() => {
    if (lost) endTour();
  }, [lost]);
  /** Fazer o que a dica pede também passa para a próxima. */
  const did = (s: Step) => {
    const next = steps[steps.indexOf(s) + 1];
    if (step === s && next) guide(next);
  };
  const tip = () => {
    if (step !== "take") return p.tour.steps[step!];
    if (!can(staff, "reply")) return p.tour.watching;
    const status = chats.find((x) => x.id === openId)?.status;
    return status === "active" ? p.tour.taken : status === "waiting" ? p.tour.steps.take : p.tour.quiet;
  };

  // ---- Bots
  const edit = (i: number) => {
    setEditing(i);
    if (i === 0) did("flow");
  };
  const create = () => {
    setFlows((all) => [...all, emptyFlow(`${WORDS[lang].myFlow} ${all.length - 2}`)]);
    setEditing(flows.length);
    endTour();
  };
  const draw = (i: number, f: Flow) => {
    setFlows((all) => all.map((x, n) => (n === i ? f : x)));
    // A mensagem de fora do horário é a mesma nos dois lugares.
    const text = i === AWAY_BOT ? awayIn(f) : undefined;
    if (text !== undefined) setCompany((x: Company) => ({ ...x, away: text }));
  };
  const hours = company.opens === company.closes ? p.awakeAll : p.awake(clock(lang, company.closes), clock(lang, company.opens));

  return (
    <div className={`plat ${editing === null ? "" : "plat--studio"} ${folded ? "plat--thin" : ""}`} inert={!ready}>
      <header className="plat-bar">
        <h1 className="only-reader">{p.heading}</h1>
        <a className="plat-back" href="/">
          ‹ <span className="long">{p.back}</span>
          <span className="short">{p.backShort}</span>
        </a>
        <span className="plat-brand">
          <Logo size={38} />
          <span>
            <b>Bots Channel</b>
            <small>{place}</small>
          </span>
        </span>
        <Sample c={c} />
        <Langs lang={lang} label={c.langLabel} onLang={onLang} />
        <button type="button" className="plat-restart" onClick={onRestart}>
          {p.restart}
        </button>
      </header>

      <Menu
        p={p}
        tab={tab}
        waiting={count.waiting}
        staff={staff}
        folded={folded}
        accountOpen={accountOpen}
        onTab={go}
        onFold={(thin) => {
          setFolded(thin);
          folding.set(thin);
        }}
        onTips={() => guide("tiles")}
        onAccount={setAccountOpen}
        onSwitch={enterAs}
        onLeave={() => {
          endTour();
          onLeave(me.user);
        }}
      />

      {/* Tudo travado em Bots: sem botão para focar, o teclado precisa da própria tela para rolar. */}
      <main className="plat-page" key={editing === null ? tab : "flow"} tabIndex={tab === "bots" && !can(staff, "flows") && !can(staff, "bots") ? 0 : undefined}>
        <h2 className="only-reader">{p.tabs[tab]}</h2>
        {tab === "overview" && <Overview c={c} count={count} sent={sent} on={bots.map((b) => isAwake(b, apps))} linked={apps} onStatus={(s) => (step === "tiles" ? did("tiles") : show(s))} onBots={() => go("bots")} />}
        {tab === "chats" && (
          <Chats
            c={c}
            p={p}
            chats={chats}
            filter={filter}
            open={chats.find((x) => x.id === openId) ?? null}
            count={count}
            staff={staff}
            company={place}
            apps={apps}
            onFilter={(s) => {
              setFilter(s);
              setOpenId(null);
            }}
            onOpen={setOpenId}
            onMove={move}
            onSay={talk}
          />
        )}
        {tab === "bots" && editing !== null && (
          <Suspense>
            <Studio
              lang={lang}
              flow={flowAt(editing)}
              names={flows.map((_, i) => flowAt(i).name)}
              current={editing}
              onFlow={(f) => draw(editing, f)}
              onOpen={setEditing}
              onCreate={create}
              onBack={() => setEditing(null)}
              onLeave={() => {
                endTour();
                onLeave(me.user);
              }}
              onTips={() => guide("block")}
              onPicked={() => did("block")}
              onTested={endTour}
            />
          </Suspense>
        )}
        {tab === "bots" && editing === null && (
          <Bots
            c={c}
            p={p}
            bots={bots}
            apps={apps}
            staff={staff}
            awake={hours}
            awayBot={AWAY_BOT}
            mine={flows.slice(BOTS.length).map((f) => f!.name)}
            create={WORDS[lang].create}
            onBot={(i, f: (b: Bot) => Bot) => setBots((all) => all.map((x, n) => (n === i ? f(x) : x)))}
            onEdit={edit}
            onCreate={create}
          />
        )}
        {tab === "team" && <TeamScreen p={p} staff={staff} seat={seat} onSeat={setSeat} onStaff={crew} onRemove={remove} onEnter={enterAs} />}
        {tab === "config" && (
          <Config
            c={c}
            p={p}
            lang={lang}
            onLang={onLang}
            staff={staff}
            onStaff={crew}
            company={company}
            away={awayIn(away) ?? company.away ?? awayIn(SAMPLES[lang][AWAY_BOT])!}
            hour={away.vars.find((v) => v.linked)?.start ?? clock(lang, company.opens)}
            awayOn={isAwake(bots[AWAY_BOT], apps)}
            onCompany={setCompany}
            apps={apps}
            bots={bots}
            onApps={setApps}
            alerts={alerts}
            onAlerts={(a) => {
              if (a.sound && !alerts.sound) ping();
              setAlerts(a);
            }}
            onTest={() => {
              if (alerts.sound) ping();
              toast({ title: firstName(me.name), text: p.config.testText });
            }}
          />
        )}
      </main>
      <Toasts p={p} all={toasts} onDrop={drop} />
      {ready && step !== null && !accountOpen && !lost && <Tour p={p} steps={steps} step={step} text={tip()} onStep={guide} onEnd={endTour} />}
    </div>
  );
}
