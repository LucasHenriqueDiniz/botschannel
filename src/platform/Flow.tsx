import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Line } from "../Icon";
import { isCalm } from "../lib/env";
import type { P } from "../lib/flow";
import { Robot } from "../Robot";
import type { FlowCopy, PlatformCopy } from "./copy";

type TextId = "ask" | "a" | "b" | "c";
type Id = "start" | TextId | "end";
type Out = "start" | "ask0" | "ask1" | "ask2" | "a" | "b" | "c";
export type Flow = { texts: Partial<Record<TextId, string>>; links: Partial<Record<Out, Id>>; moved: Partial<Record<Id, P>> };

const IDS: Id[] = ["start", "ask", "a", "b", "c", "end"];
const OUTS: Out[] = ["start", "ask0", "ask1", "ask2", "a", "b", "c"];
const owner = (o: Out): Id => (o.startsWith("ask") ? "ask" : (o as Id));

const LINKS: Flow["links"] = { start: "ask", ask0: "a", ask1: "b", ask2: "c", a: "end", b: "end", c: "end" };
/** O primeiro fluxo vem com uma opção solta, para a pessoa ligar. */
export const FLOWS: Flow[] = [{ ...LINKS, ask0: undefined }, LINKS, LINKS].map((links) => ({ texts: {}, links, moved: {} }));

const HEAD = 38;
const TEXT = 74;
const OPT = 42;
const HEIGHT: Record<Id, number> = { start: 42, ask: HEAD + TEXT + OPT * 3 + 12, a: HEAD + TEXT + 10, b: HEAD + TEXT + 10, c: HEAD + TEXT + 10, end: 42 };

type Plan = { wide: boolean; W: number; H: number; at: Record<Id, P>; w: Record<Id, number> };
const WIDE: Plan = {
  wide: true,
  W: 850,
  H: 600,
  at: { start: [62, 206], ask: [272, 206], a: [576, 82], b: [576, 280], c: [576, 478], end: [784, 280] },
  w: { start: 96, ask: 240, a: 226, b: 226, c: 226, end: 80 }
};
const TALL: Plan = {
  wide: false,
  W: 390,
  H: 880,
  at: { start: [200, 34], ask: [200, 210], a: [200, 440], b: [200, 588], c: [200, 736], end: [200, 848] },
  w: { start: 96, ask: 280, a: 256, b: 256, c: 256, end: 80 }
};

/** Ponto e direção em que o fio sai do bloco. Em tela estreita as opções saem pela esquerda e as respostas, pela direita. */
const leave = (o: Out, plan: Plan, at: Record<Id, P>): { p: P; n: P } => {
  const id = owner(o);
  const [x, y] = at[id];
  if (id === "start" && !plan.wide) return { p: [x, y + HEIGHT.start / 2], n: [0, 1] };
  if (id !== "ask") return { p: [x + plan.w[id] / 2, y], n: [1, 0] };
  const side = plan.wide ? 1 : -1;
  return { p: [x + (side * plan.w.ask) / 2, y - HEIGHT.ask / 2 + HEAD + TEXT + OPT * (Number(o[3]) + 0.5)], n: [side, 0] };
};
const enter = (id: Id, from: P, plan: Plan, at: Record<Id, P>): { p: P; n: P } => {
  const [x, y] = at[id];
  if (plan.wide) return { p: [x - plan.w[id] / 2, y], n: [-1, 0] };
  if (id === "ask" || !from[0]) return { p: [x, y - HEIGHT[id] / 2], n: [0, -1] };
  return { p: [x + (from[0] * plan.w[id]) / 2, y], n: from };
};
const curve = (a: P, an: P, b: P, bn: P, wide: boolean) => {
  const far = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d = wide ? Math.max(40, far * 0.42) : 16 + far * 0.1;
  return `M${a}C${a[0] + an[0] * d} ${a[1] + an[1] * d} ${b[0] + bn[0] * d} ${b[1] + bn[1] * d} ${b}`;
};

type Entry = { who: "me" | "bot" | "note"; text: string };
const wait = (ms: number) => new Promise<void>((go) => setTimeout(go, isCalm() ? 0 : ms));

type Props = {
  p: PlatformCopy;
  words: FlowCopy;
  flow: Flow;
  onFlow: (f: (x: Flow) => Flow) => void;
  onBack: () => void;
  onLinked: () => void;
  onTest: () => void;
};

export function FlowEditor({ p, words, flow, onFlow, onBack, onLinked, onTest }: Props) {
  const f = p.flow;
  const board = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{ plan: Plan; u: number }>({ plan: TALL, u: 1 });
  const [picked, setPicked] = useState<TextId | null>(null);
  const [from, setFrom] = useState<Out | null>(null);
  const [tip, setTip] = useState<P | null>(null);
  const [side, setSide] = useState<"flow" | "phone">("flow");
  const { plan, u } = fit;

  useLayoutEffect(() => {
    const el = board.current!;
    const measure = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w) return;
      setFit(w >= 660 ? { plan: WIDE, u: Math.min(1.35, (w - 20) / WIDE.W, Math.max(0.75, (h - 20) / WIDE.H)) } : { plan: TALL, u: Math.min(1.1, w / TALL.W) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const at = plan.wide ? { ...plan.at, ...flow.moved } : plan.at;
  const text = (id: TextId) => flow.texts[id] ?? words[id].text;
  const nameOf = (o: Out) => (o === "start" ? "START" : owner(o) === "ask" ? words.options[Number(o[3])] : words[o as "a"].name);

  // ---- Ligar blocos: arraste da bolinha até o bloco, ou toque nos dois.
  const link = (o: Out, to: Id | undefined) => {
    onFlow((x) => ({ ...x, links: { ...x.links, [o]: to } }));
    setFrom(null);
    setTip(null);
    if (to) onLinked();
  };
  const canEnter = (id: Id) => from !== null && id !== "start" && id !== owner(from);

  const drag = useRef<{ kind: "wire" | "block"; id: Out | Id; x: number; y: number; dx: number; dy: number; moved: boolean } | null>(null);
  const local = (e: React.PointerEvent): P => {
    const r = field.current!.getBoundingClientRect();
    return [(e.clientX - r.left) / u, (e.clientY - r.top) / u];
  };
  const down = (e: React.PointerEvent) => {
    const el = e.target as Element;
    const port = el.closest<HTMLElement>("[data-out]")?.dataset.out as Out | undefined;
    const id = el.closest<HTMLElement>("[data-block]")?.dataset.block as Id | undefined;
    const [x, y] = local(e);
    drag.current = null;
    if (port) drag.current = { kind: "wire", id: port, x: e.clientX, y: e.clientY, dx: 0, dy: 0, moved: false };
    else if (id && plan.wide && e.pointerType === "mouse" && !from) drag.current = { kind: "block", id, x: e.clientX, y: e.clientY, dx: at[id][0] - x, dy: at[id][1] - y, moved: false };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    // O botão foi solto fora do quadro.
    if (!e.buttons) return up(e);
    if (!d.moved) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
      d.moved = true;
      field.current!.setPointerCapture(e.pointerId);
      setPicked(null);
      if (d.kind === "wire") setFrom(d.id as Out);
    }
    const [x, y] = local(e);
    if (d.kind === "wire") return setTip([x, y]);
    const id = d.id as Id;
    const [w, h] = [plan.w[id] / 2, HEIGHT[id] / 2];
    onFlow((q) => ({ ...q, moved: { ...q.moved, [id]: [Math.max(w, Math.min(plan.W - w, x + d.dx)), Math.max(h, Math.min(plan.H - h, y + d.dy))] } }));
  };
  const up = (e: React.PointerEvent) => {
    const d = drag.current;
    // Clique sem arrastar: solta já, senão o bloco seguiria o mouse sem botão apertado.
    if (!d?.moved) return void (drag.current = null);
    if (d.kind === "wire") {
      const id = document.elementsFromPoint(e.clientX, e.clientY).map((x) => x.closest<HTMLElement>("[data-block]")?.dataset.block).find(Boolean) as Id | undefined;
      const o = d.id as Out;
      if (id && id !== "start" && id !== owner(o)) link(o, id);
      else {
        setFrom(null);
        setTip(null);
      }
    }
    // O clique que vem logo depois do arraste não conta.
    setTimeout(() => (drag.current = null));
  };
  const tapPort = (e: React.MouseEvent, o: Out) => {
    e.stopPropagation();
    if (drag.current?.moved) return;
    setPicked(null);
    setFrom(from === o ? null : o);
  };
  const tapBlock = (id: Id) => {
    if (drag.current?.moved) return;
    if (from) return void (canEnter(id) && link(from, id));
    if (id !== "start" && id !== "end") setPicked(id);
  };

  // ---- Testar: o celular percorre os fios como a pessoa os deixou.
  const turn = useRef(0);
  const [log, setLog] = useState<Entry[]>([]);
  const [typing, setTyping] = useState(false);
  const [asking, setAsking] = useState(false);
  const [here, setHere] = useState<Id | null>(null);
  const [lit, setLit] = useState<Out[]>([]);
  const live = useRef({ flow, text, nameOf });
  live.current = { flow, text, nameOf };
  const chat = useRef<HTMLDivElement>(null);
  useEffect(() => () => void turn.current++, []);
  useEffect(() => {
    chat.current?.scrollTo({ top: chat.current.scrollHeight, behavior: isCalm() ? "auto" : "smooth" });
  }, [log, typing, asking]);
  useEffect(() => {
    if (here && !plan.wide) field.current!.querySelector(`[data-block="${here}"]`)?.scrollIntoView({ block: "nearest", behavior: isCalm() ? "auto" : "smooth" });
  }, [here, plan]);

  const say = (who: Entry["who"], t: string) => setLog((all) => [...all, { who, text: t }]);
  const walk = async (first: Out) => {
    const mine = turn.current;
    for (let o = first, hops = 0; ; hops++) {
      const to = live.current.flow.links[o];
      if (!to) return say("note", `${f.stop} “${live.current.nameOf(o)}”.`);
      if (hops > 6) return say("note", f.loop);
      setLit((all) => [...all, o]);
      setTyping(to !== "end");
      await wait(to === "end" ? 350 : 800);
      if (mine !== turn.current) return;
      setTyping(false);
      setHere(to);
      if (to === "end") return say("note", f.ended);
      const line = live.current.text(to as TextId).trim();
      if (line) say("bot", line);
      if (to === "ask") return setAsking(true);
      o = to as Out;
    }
  };
  const test = () => {
    turn.current++;
    setPicked(null);
    setFrom(null);
    setSide("phone");
    setLog([{ who: "me", text: f.hi }]);
    setLit([]);
    setHere("start");
    setAsking(false);
    onTest();
    void walk("start");
  };
  const answer = (i: number) => {
    setAsking(false);
    say("me", words.options[i]);
    void walk(`ask${i}` as Out);
  };

  const loose = OUTS.find((o) => !flow.links[o]);
  const start = from && leave(from, plan, at);

  return (
    <div className={`flow-page flow-page--${side} ${plan.wide ? "flow-page--wide" : ""}`}>
      <header className="flow-bar">
        <button type="button" className="act" onClick={onBack}>
          ‹ {p.tabs.bots}
        </button>
        <h2>{words.ask.name}</h2>
        <button type="button" className="act flow-see" onClick={() => setSide("flow")}>
          {f.see}
        </button>
        <button type="button" className="act act--main flow-test" data-tour="test" onClick={test}>
          <Line d="M7 5l12 7-12 7z" size={22} />
          {log.length ? f.again : f.test}
        </button>
      </header>

      <div className="board" ref={board}>
        <div className={`field field--${plan.wide ? "wide" : "tall"} ${from ? "field--linking" : ""}`} ref={field} style={{ "--u": `${u}px`, width: plan.W * u, height: plan.H * u } as React.CSSProperties} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={(e) => e.key === "Escape" && setFrom(null)}>
          <svg viewBox={`0 0 ${plan.W} ${plan.H}`} aria-hidden="true">
            {OUTS.map((o) => {
              const to = flow.links[o];
              if (!to || (o === from && tip)) return null;
              const a = leave(o, plan, at);
              const b = enter(to, a.n, plan, at);
              return <path key={`${o}-${to}`} className={`wire ${lit.includes(o) ? "lit" : ""} ${o === from ? "wire--on" : ""}`} pathLength="1" d={curve(a.p, a.n, b.p, b.n, plan.wide)} />;
            })}
            {start && tip && <path className="wire wire--loose" d={curve(start.p, start.n, tip, [-start.n[0], -start.n[1]], plan.wide)} />}
          </svg>
          {IDS.map((id) => {
            const pill = id === "start" || id === "end";
            const style = { left: `calc(${at[id][0] - plan.w[id] / 2} * var(--u))`, top: `calc(${at[id][1] - HEIGHT[id] / 2} * var(--u))`, width: `calc(${plan.w[id]} * var(--u))`, height: `calc(${HEIGHT[id]} * var(--u))` };
            const cls = `${here === id ? "here" : ""} ${canEnter(id) ? "can" : ""} ${picked === id ? "picked" : ""}`;
            const name = pill ? id.toUpperCase() : words[id].name;
            const label = from ? `${f.to} ${name}` : `${f.edit} ${name}`;
            return (
              <div key={id} data-block={id} data-tour={id === "a" ? "loose" : undefined} className={`${pill ? `knot knot--${id}` : "block"} ${cls}`} style={style} onClick={() => tapBlock(id)}>
                {pill ? (
                  id === "end" && from ? <button type="button" aria-label={label}>{name}</button> : <b>{name}</b>
                ) : (
                  <>
                    <button type="button" className="block-main" aria-label={label}>
                      <b>{name}</b>
                      <span>{text(id) || f.noText}</span>
                    </button>
                    {id === "ask" && words.options.map((o) => <span key={o} className="block-option">{o}</span>)}
                  </>
                )}
              </div>
            );
          })}
          {OUTS.map((o) => {
            const { p: at0 } = leave(o, plan, at);
            return (
              <button key={o} type="button" data-out={o} data-tour={o === "ask0" ? "loose" : undefined} className={`port ${flow.links[o] ? "" : "port--loose"} ${o === from ? "port--on" : ""}`} style={{ left: at0[0] * u, top: at0[1] * u }} aria-pressed={o === from} aria-label={`${owner(o) === "ask" ? f.portOption : f.portBlock} ${nameOf(o)}`} onClick={(e) => tapPort(e, o)}>
                <i />
              </button>
            );
          })}
        </div>
      </div>

      <div className={`tool ${picked || from ? "tool--on" : ""}`}>
        {picked ? (
          <>
            <label htmlFor="block-text">
              {f.text} <b>{words[picked].name}</b>
            </label>
            <textarea id="block-text" key={picked} ref={focusEnd} rows={2} maxLength={120} value={text(picked)} onChange={(e) => onFlow((x) => ({ ...x, texts: { ...x.texts, [picked]: e.target.value } }))} />
            <button type="button" className="act act--main" onClick={() => setPicked(null)}>
              {f.done}
            </button>
          </>
        ) : from ? (
          <>
            <p role="status">
              <b>{nameOf(from)}.</b> {f.linking}
            </p>
            {flow.links[from] && (
              <button type="button" className="act" onClick={() => link(from, undefined)}>
                {f.unlink}
              </button>
            )}
            <button type="button" className="act" onClick={() => setFrom(null)}>
              {f.cancel}
            </button>
          </>
        ) : loose ? (
          <p>
            <b>{nameOf(loose)}</b> {f.loose}
          </p>
        ) : (
          <p>{f.hint}</p>
        )}
      </div>

      <section className="emulator" aria-label={f.emulator}>
        <header>
          <span className="phone-face">
            <Robot asleep={!log.length} />
          </span>
          <span>
            <b>{f.emulator}</b>
            <small>{typing ? f.typing : log.length ? f.online : p.off}</small>
          </span>
        </header>
        <div className="emulator-chat" ref={chat} role="log" aria-live="polite">
          {log.map((m, i) => (
            <p key={i} className={m.who === "note" ? "note" : `bubble bubble--${m.who}`}>
              {m.text}
            </p>
          ))}
          {typing && (
            <p className="bubble bubble--bot bubble--dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </p>
          )}
          {asking && (
            <div className="answers">
              {words.options.map((o, i) => (
                <button key={o} type="button" onClick={() => answer(i)}>
                  {o}
                </button>
              ))}
            </div>
          )}
          {!log.length && (
            <div className="emulator-idle">
              <Robot asleep />
              <p>{f.idle}</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

const focusEnd = (el: HTMLTextAreaElement | null) => {
  if (!el || document.activeElement === el) return;
  el.focus({ preventScroll: true });
  el.setSelectionRange(el.value.length, el.value.length);
};

