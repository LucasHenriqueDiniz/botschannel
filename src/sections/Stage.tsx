import { useEffect, useMemo, useRef, useState } from "react";
import type { Area, Copy } from "../lib/copy";
import { AREAS } from "../lib/copy";
import { ease, isCalm, isLite, loopWhileVisible } from "../lib/env";
import type { BlockId, Ch, Edge, NodeId, P, Seg } from "../lib/flow";
import { along, BLOCK_COLOR, CHANNELS, edgeSegs, nodeHeight, NODES, optionLabels, optionY, replySegs, TALL, toPath, viewOf, WIDE } from "../lib/flow";
import type { Mover, Pick, Talk, Trip } from "../lib/talk";
import { Conversation, EMPTY } from "../lib/talk";
import { Robot } from "../Robot";
import { Phone } from "./Phone";

const IDS = Object.keys(WIDE.nodes) as NodeId[];
const CHS: Ch[] = [0, 1, 2];
/** Ordem em que o fluxo se desenha ao abrir. */
const BORN: Record<NodeId, number> = { start: 150, welcome: 420, women: 780, about: 900, social: 1020, send: 1240, db: 1360, end: 1480 };

const progress = (trip: { t: number; ms: number }) => ease(Math.max(0, Math.min(1, trip.t / trip.ms)));

type Body = { home: P; at: P; v: P; held: boolean };
/** `to` é o bloco em que o balão pousa; a carga não muda o balão de lugar e não tem. */
type Run = { key: string; back: boolean; load: boolean; to?: NodeId; from: P; t: number; ms: number; done: () => void };
/** O balão de cada aplicativo guarda o bloco em que a conversa dele parou. Só o do celular da frente aparece.
 *  `pack` é a carga da consulta ao banco: ela viaja e o balão espera na ficha. */
type Token = { at: P; pack: P; node: NodeId; trip: Run | null; glow: number };

export function Stage({ c, wide }: { c: Copy; wide: boolean }) {
  const l = wide ? WIDE : TALL;
  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [talks, setTalks] = useState<Talk[]>([EMPTY, EMPTY, EMPTY]);
  const [front, setFront] = useState<Ch>(0);
  const conversations = useRef<Conversation[]>([]);
  const bodies = useRef<Record<NodeId, Body>>(null!);
  /** Põe em cena o celular `ch`: o balão, o bloco aceso e a câmera passam a ser os dele. */
  const raise = useRef<(ch: Ch) => void>(() => {});
  const frontNow = useRef<Ch>(front);
  const labels = useMemo(() => ({ welcome: optionLabels("welcome", c), women: optionLabels("women", c) }), [c]);

  useEffect(() => {
    const el = root.current!;
    const g = svg.current!;
    const calm = isCalm();
    const find = <T extends Element>(sel: string) => g.querySelector<T & SVGElement>(sel)!;
    const nodeEls = Object.fromEntries(IDS.map((id) => [id, find(`[data-node="${id}"]`)])) as Record<NodeId, SVGGElement>;
    const edgeEls = l.edges.map((e) => [...g.querySelectorAll<SVGPathElement>(`[data-edge="${e.id}"] path`)]);
    const cableEls = [...g.querySelectorAll<SVGPathElement>("[data-cable] path")];
    const trailEl = find<SVGPathElement>("[data-trail]");
    const tokenEl = find<SVGGElement>("[data-token]");
    const packEl = find<SVGGElement>("[data-pack]");
    const camEl = find<SVGGElement>("[data-cam]");

    const body = (bodies.current = Object.fromEntries(
      IDS.map((id) => {
        const { x, y } = l.nodes[id];
        return [id, { home: [x, y], at: [x, y], v: [0, 0], held: false }];
      })
    ) as unknown as Record<NodeId, Body>);
    const tokens: Token[] = CHS.map(() => ({ at: l.phone(body.start.at), pack: [0, 0], node: "start", trip: null, glow: 0 }));
    const cam: P = [...body.start.at];
    const segs = new Map<string, Seg[]>();
    const pointer = { x: 0, y: 0, on: false };
    let age = calm ? 9999 : 0;
    /** Algo mudou fora do laço: o próximo quadro desenha mesmo com tudo parado. */
    let stale = false;

    const spots = () => Object.fromEntries(IDS.map((id) => [id, body[id].at])) as Record<NodeId, P>;
    const geometry = () => {
      const pos = spots();
      for (const e of l.edges) segs.set(e.id, edgeSegs(e, pos, l));
      segs.set("cable", l.cable(pos.start));
      const { trip } = tokens[frontNow.current];
      if (trip?.key.startsWith("reply-")) segs.set(trip.key, replySegs(Number(trip.key.slice(6)), segs, pos, l));
    };

    /** Onde o balão pousa: em cima do bloco no desenho aberto, no canto dele na janela do celular. */
    const seat = (id: NodeId): P => {
      const [x, y] = body[id].at;
      const top = y - nodeHeight(id, l) / 2;
      return wide ? [x + (id === "start" || id === "end" ? 0 : l.nodes[id].w / 2 - 62), top - 15] : [x + l.nodes[id].w / 2 - 6, top + 5];
    };

    /** Para onde a câmera olha: o bloco que fala ou o balão no meio do caminho. */
    const look = (): P => {
      const t = tokens[frontNow.current];
      if (!t.trip || t.trip.load || t.trip.key === "cable") return viewOf(t.node, spots());
      if (!t.trip.key.startsWith("women-")) return t.at;
      // Chegando à ficha, a câmera já se abre para o banco: ele está inteiro quando o pedido sai.
      const k = progress(t.trip);
      const near = t.trip.back ? 1 - k : k;
      const [x, y] = viewOf("send", spots());
      return [t.at[0] + (x - t.at[0]) * near, t.at[1] + (y - t.at[1]) * near];
    };

    const grow = (els: SVGPathElement[], d: string, from: number, ms: number) => {
      const k = Math.max(0, Math.min(1, (age - from) / ms));
      for (const p of els) {
        p.setAttribute("d", d);
        if (k < 1) p.setAttribute("stroke-dasharray", `${ease(k)} 2`);
        else p.removeAttribute("stroke-dasharray");
        p.style.visibility = k > 0 ? "visible" : "hidden";
      }
    };

    const draw = (now: number) => {
      geometry();
      for (const id of IDS) {
        const k = Math.max(0, Math.min(1, (age - BORN[id]) / 420));
        const pop = k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
        nodeEls[id].setAttribute("transform", `translate(${body[id].at[0].toFixed(1)} ${body[id].at[1].toFixed(1)}) scale(${Math.max(0, pop).toFixed(3)})`);
      }
      l.edges.forEach((e, i) => grow(edgeEls[i], toPath(segs.get(e.id)!), BORN[e.from] + 260, 420));
      grow(cableEls, toPath(segs.get("cable")!), 0, 620);
      const t = tokens[frontNow.current];
      if (t.trip) {
        trailEl.setAttribute("d", toPath(segs.get(t.trip.key)!));
        const k = progress(t.trip);
        trailEl.setAttribute("stroke-dasharray", t.trip.back ? `0 ${1 - k} ${Math.max(0.001, k)} 2` : `${Math.max(0.001, k)} 2`);
      }
      trailEl.style.opacity = String(t.glow);
      const tilt = t.trip ? Math.sin(now / 90) * 7 : 0;
      packEl.style.visibility = t.trip?.load ? "visible" : "hidden";
      if (t.trip?.load) packEl.setAttribute("transform", `translate(${t.pack[0].toFixed(1)} ${t.pack[1].toFixed(1)}) rotate(${(tilt * 0.6).toFixed(1)})`);
      tokenEl.setAttribute("transform", `translate(${t.at[0].toFixed(1)} ${t.at[1].toFixed(1)}) rotate(${(t.trip?.load ? 0 : tilt).toFixed(1)})`);
      tokenEl.style.opacity = age > 300 ? "1" : "0";
      if (!wide) camEl.setAttribute("transform", `translate(${(l.W / 2 - cam[0]).toFixed(1)} ${(l.H / 2 - cam[1]).toFixed(1)})`);
    };

    const step = (now: number, dt: number) => {
      age += dt;
      // Na cena em pé, e em aparelho lento, os blocos não flutuam: parada, ela não redesenha.
      const floats = wide && !isLite();
      let moving = floats || stale || age < 2400;
      stale = false;
      const drift = floats ? 1 : 0;
      for (const id of IDS) {
        const b = body[id];
        if (!b.held) {
          let tx = b.home[0] + Math.sin(now / 1700 + b.home[0]) * 3 * drift;
          let ty = b.home[1] + Math.cos(now / 1500 + b.home[1]) * 4 * drift;
          if (pointer.on) {
            // Os blocos se inclinam para quem passa por perto.
            const dx = pointer.x - b.home[0];
            const dy = pointer.y - b.home[1];
            const pull = 16 * Math.exp(-(dx * dx + dy * dy) / 52000);
            const far = Math.hypot(dx, dy) || 1;
            tx += (dx / far) * pull;
            ty += (dy / far) * pull;
          }
          const s = dt / 1000;
          b.v[0] = (b.v[0] + (tx - b.at[0]) * 120 * s) * Math.exp(-9 * s);
          b.v[1] = (b.v[1] + (ty - b.at[1]) * 120 * s) * Math.exp(-9 * s);
          b.at[0] += b.v[0] * s;
          b.at[1] += b.v[1] * s;
          moving ||= Math.hypot(b.v[0], b.v[1]) > 0.5 || Math.hypot(tx - b.at[0], ty - b.at[1]) > 0.05;
        }
      }
      geometry();
      const t = tokens[frontNow.current];
      moving ||= !!t.trip || t.glow > 0;
      if (t.trip) {
        t.trip.t += dt;
        t.glow = 1;
        const k = progress(t.trip);
        const [x, y] = along(segs.get(t.trip.key)!, t.trip.back ? 1 - k : k);
        // Sai de onde estava e entra no tubo sem pular.
        const mix = Math.min(1, t.trip.t / 180);
        t[t.trip.load ? "pack" : "at"] = [t.trip.from[0] + (x - t.trip.from[0]) * mix, t.trip.from[1] + (y - t.trip.from[1]) * mix];
        if (t.trip.t >= t.trip.ms) {
          const { done, to } = t.trip;
          // Já conta como chegado neste quadro: senão o balão e a câmera dariam um passo de volta ao bloco de antes.
          if (to) t.node = to;
          t.trip = null;
          done();
        }
      } else t.glow = Math.max(0, t.glow - dt / 700);
      if (!t.trip || t.trip.load) {
        const to = seat(t.node);
        const k = 1 - Math.exp(-dt / 90);
        moving ||= Math.hypot(to[0] - t.at[0], to[1] - t.at[1]) > 0.05;
        t.at = [t.at[0] + (to[0] - t.at[0]) * k, t.at[1] + (to[1] - t.at[1]) * k];
      }
      if (!wide) {
        const to = look();
        const k = 1 - Math.exp(-dt / 150);
        moving ||= Math.hypot(to[0] - cam[0], to[1] - cam[1]) > 0.05;
        cam[0] += (to[0] - cam[0]) * k;
        cam[1] += (to[1] - cam[1]) * k;
      }
      if (moving) draw(now);
    };

    const light = () => {
      const { node, trip } = tokens[frontNow.current];
      for (const id of IDS) nodeEls[id].classList.toggle("here", (!trip || trip.load) && id === node && id !== "start");
    };

    const mover = (ch: Ch): Mover => ({
      travel: (trip) => {
        const t = tokens[ch];
        const { key, ms, back, load, to } = route(trip);
        if (key === "cable") Object.assign(t, { at: l.phone(body.start.at), node: "start" });
        if (key === "send-db" && !back) t.pack = [...segs.get(key)![0][0]];
        return new Promise<void>((done) => {
          t.trip = { key, back, load, to, from: load ? t.pack : t.at, t: 0, ms, done };
          if (key === "cable") light();
        });
      },
      arrive: (node, jump) => {
        const t = tokens[ch];
        t.node = node;
        if (jump) t.at = seat(node);
        if (ch !== frontNow.current) return;
        light();
        if (jump) place();
        else body[node].v[1] += 150;
      }
    });
    /** Deixa tudo no lugar final, sem esperar o próximo quadro. */
    const place = () => {
      const [x, y] = look();
      cam[0] = x;
      cam[1] = y;
      draw(0);
    };
    raise.current = () => {
      light();
      stale = true;
      if (calm) place();
    };
    const route = (trip: Trip): Omit<Run, "from" | "t" | "done"> => {
      if ("cable" in trip) return { key: "cable", ms: 620, back: false, load: false, to: "start" };
      if ("load" in trip) {
        if (trip.load === "reply") return { key: `reply-${trip.pick}`, ms: wide ? 950 : 420, back: false, load: true };
        return { key: "send-db", ms: 480, back: trip.load === "data", load: true };
      }
      const { from, pick, back = false } = trip;
      const tube = l.edges.find((e) => e.from === from && (pick === undefined || e.out === pick))!;
      return { key: tube.id, ms: from === "start" ? 300 : 500, back, load: false, to: back ? from : tube.to };
    };

    // O da frente se apresenta sozinho; os de trás já esperam na primeira pergunta.
    const talkers = (conversations.current = CHS.map((ch) => new Conversation(mover(ch), calm, ch !== frontNow.current, (t) => setTalks((all) => all.map((x, i) => (i === ch ? t : x))))));
    draw(0);
    for (const t of talkers) void t.run();
    // Quem chega perto dos celulares assume a conversa: ela não anda mais sozinha.
    const takeOver = (e: Event) => {
      if ((e.target as Element).closest(".phones, .tabs")) for (const t of talkers) t.touch();
    };
    for (const type of ["pointerover", "pointerdown", "focusin"]) el.addEventListener(type, takeOver);

    const local = (e: PointerEvent): P => {
      const r = g.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * l.W, ((e.clientY - r.top) / r.height) * l.H];
    };
    let held: { id: NodeId; dx: number; dy: number } | null = null;
    const down = (e: PointerEvent) => {
      const id = (e.target as Element).closest<SVGElement>("[data-node]")?.dataset.node as NodeId | undefined;
      if (!id) return;
      const [x, y] = local(e);
      if (!wide) {
        // No celular o toque dá um empurrão no bloco e a página continua rolando.
        if (!calm) body[id].v = [0, -160];
        return;
      }
      held = { id, dx: body[id].at[0] - x, dy: body[id].at[1] - y };
      body[id].held = true;
      g.setPointerCapture(e.pointerId);
      e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      const [x, y] = local(e);
      Object.assign(pointer, { x, y, on: wide && e.pointerType === "mouse" });
      if (!held) return;
      const b = body[held.id];
      const w = l.nodes[held.id].w / 2;
      const h = nodeHeight(held.id, l) / 2;
      b.at = [Math.max(w, Math.min(l.W - w, x + held.dx)), Math.max(h, Math.min(l.H - h, y + held.dy))];
      b.home = [...b.at];
      b.v = [0, 0];
      stale = true;
      if (calm) draw(0);
    };
    const up = () => {
      if (held) body[held.id].held = false;
      held = null;
    };
    const leave = () => (pointer.on = false);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    g.addEventListener("pointerdown", down);
    g.addEventListener("pointerup", up);
    g.addEventListener("pointercancel", up);

    const stop = calm
      ? () => {}
      : loopWhileVisible(el, (now, dt) => {
          talkers[frontNow.current].tick(dt);
          step(now, dt);
        });

    return () => {
      stop();
      for (const t of talkers) t.stop();
      for (const type of ["pointerover", "pointerdown", "focusin"]) el.removeEventListener(type, takeOver);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      g.removeEventListener("pointerdown", down);
      g.removeEventListener("pointerup", up);
      g.removeEventListener("pointercancel", up);
    };
  }, [l, wide]);

  const bring = (ch: Ch) => {
    frontNow.current = ch;
    setFront(ch);
    raise.current(ch);
  };

  const choose = (v: Pick) => {
    // Em tela baixa, a cena sobe o bastante para a resposta e o bloco aparecerem inteiros.
    const { top, bottom } = root.current!.getBoundingClientRect();
    const hidden = Math.min(bottom - window.innerHeight + 8, top - document.querySelector<HTMLElement>(".bar")!.offsetHeight - 4);
    if (hidden > 1) window.scrollBy({ top: hidden, behavior: isCalm() ? "instant" : "smooth" });
    conversations.current[front].choose(v);
  };

  const app = CHANNELS[front];
  const { query } = talks[front];
  const shown = wide ? CHS : [front];
  return (
    <div className="stage-box">
      <div className={`stage stage--${l.name}`} ref={root} style={{ "--app": app.color } as React.CSSProperties}>
        <svg ref={svg} className="flow" viewBox={`0 0 ${l.W} ${l.H}`} aria-hidden="true">
          <g data-cam>
            <Tube attr={{ "data-cable": "" }} width={wide ? 17 : 15} color="var(--app)" />
            {l.edges.map((e) => (
              <Tube key={e.id} attr={{ "data-edge": e.id }} width={tubeWidth(e, wide)} color="#fff1d6" />
            ))}
            <path data-trail pathLength="1" fill="none" stroke="var(--app)" strokeWidth={wide ? 7 : 6} strokeLinecap="round" opacity="0" />
            {IDS.map((id) => (
              <g key={id} data-node={id} className="node">
                {id === "start" || id === "end" ? (
                  <g>
                    <rect className="node-flash" x={-l.nodes[id].w / 2 - 4} y={-22} width={l.nodes[id].w + 8} height={44} rx={18} fill="none" strokeOpacity="0" strokeWidth="8" />
                    <rect x={-l.nodes[id].w / 2} y={-18} width={l.nodes[id].w} height={36} rx={14} fill={id === "start" ? "#37e06b" : "#ff3b46"} stroke="#1e191b" strokeWidth="4" />
                    <text textAnchor="middle" y="7" fontSize={wide ? 20 : 18} fontWeight="800" fill={id === "start" ? "#1e191b" : "#fff"}>
                      {c.flow[id]}
                    </text>
                  </g>
                ) : id === "db" ? (
                  <Records c={c} wide={wide} lit={query && query.step !== "asked" ? query.area : null} />
                ) : (
                  <Block id={id} c={c} wide={wide} options={id === "welcome" ? labels.welcome : id === "women" ? labels.women : []} person={id === "send" && query?.step === "filled" ? c.people[query.area] : undefined} />
                )}
              </g>
            ))}
            <g data-pack className="token" style={{ visibility: "hidden" }}>
              {query && (query.step === "asked" ? <Tag text={c.areas[query.area]} wide={wide} /> : <IdCard wide={wide} />)}
            </g>
            <g data-token className="token">
              {wide ? (
                <>
                  <path d="M-46-15h92a13 13 0 0 1 13 13v4a13 13 0 0 1-13 13h-76l-12 9v-9h-4a13 13 0 0 1-13-13v-4a13 13 0 0 1 13-13z" fill="var(--app)" stroke="#1e191b" strokeWidth="4" strokeLinejoin="round" />
                  <text textAnchor="middle" y="6" fontSize="17" fontWeight="800" fill="#1e191b">
                    {app.name}
                  </text>
                </>
              ) : (
                <>
                  <path d="M-11-11h22a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6h-12l-8 7v-7h-2a6 6 0 0 1-6-6V-5a6 6 0 0 1 6-6z" fill="var(--app)" stroke="#1e191b" strokeWidth="3.5" strokeLinejoin="round" />
                  <path d="M-8-1v.1M0-1v.1M8-1v.1" stroke="#1e191b" strokeWidth="4.5" strokeLinecap="round" />
                </>
              )}
            </g>
          </g>
        </svg>
        {wide && <Robot wave className="stage-robot" />}
        {!wide && (
          <div className="tabs">
            {CHS.map((ch) => (
              <button key={ch} type="button" aria-pressed={ch === front} style={{ "--c": CHANNELS[ch].color } as React.CSSProperties} onClick={() => bring(ch)}>
                {CHANNELS[ch].name}
              </button>
            ))}
          </div>
        )}
        <div className="phones">
          {shown.map((ch) => (
            <Phone key={ch} ch={ch} c={c} talk={talks[ch]} place={ch === front ? "front" : (ch - front + 3) % 3 === 1 ? "right" : "left"} onFront={() => bring(ch)} onPick={choose} />
          ))}
        </div>
      </div>
    </div>
  );
}

const tubeWidth = (e: Edge, wide: boolean) => (typeof e.out === "number" && e.from === "women" ? 11 : wide ? 15 : 13);

function Tube({ attr, width, color }: { attr: Record<string, string | number>; width: number; color: string }) {
  return (
    <g {...attr} fill="none" strokeLinecap="round">
      <path pathLength="1" stroke="#1e191b" strokeWidth={width} />
      <path pathLength="1" stroke={color} strokeWidth={width - 8} />
    </g>
  );
}

/** Corta com reticências o que não cabe na linha do bloco. */
const fit = (text: string, max: number) => (text.length <= max ? text : `${text.slice(0, Math.floor(max) - 1).trimEnd()}…`);

/** O pedido que vai ao banco: o nome da área, na cor das opções do menu. */
function Tag({ text, wide }: { text: string; wide: boolean }) {
  const size = wide ? 15 : 13;
  const w = text.length * size * 0.56 + 22;
  return (
    <>
      <rect x={-w / 2} y={-14} width={w} height={28} rx="14" fill={BLOCK_COLOR.menu} stroke="#1e191b" strokeWidth="4" />
      <text textAnchor="middle" y={size * 0.34} fontSize={size} fontWeight="800" fill="#1e191b">
        {text}
      </text>
    </>
  );
}

/** Os dados que o banco devolve: foto, nome e descrição. */
const IdCard = ({ wide }: { wide: boolean }) => (
  <g transform={`scale(${wide ? 1 : 0.86})`} strokeLinecap="round" strokeLinejoin="round">
    <rect x="-29" y="-19" width="58" height="38" rx="9" fill="#fff1d6" stroke="#1e191b" strokeWidth="4" />
    <rect x="-22" y="-12" width="21" height="24" rx="5" fill={BLOCK_COLOR.media} />
    <circle cx="-11.5" cy="-4" r="4" fill="#1e191b" />
    <path d="M-18.5 11q1-8 7-8t7 8z" fill="#1e191b" />
    <path d="M6-6h15" stroke="#1e191b" strokeWidth="5" />
    <path d="M6 3h15M6 10h9" stroke={BLOCK_COLOR.message} strokeWidth="4" />
  </g>
);

/** O banco de dados, no jeito do armário de "O caminho de uma mensagem": uma gaveta por cientista. */
function Records({ c, wide, lit }: { c: Copy; wide: boolean; lit: Area | null }) {
  const l = wide ? WIDE : TALL;
  const { w } = l.nodes.db;
  const h = nodeHeight("db", l);
  const left = -w / 2;
  const top = -h / 2;
  const size = wide ? 13.5 : 12.5;
  const foot = wide ? 7 : 3;
  return (
    <g className={lit ? "records records--lit" : "records"}>
      <path d={`M${left + 26} ${top + h}v${foot}M${-left - 26} ${top + h}v${foot}`} className="records-feet" strokeWidth={wide ? 12 : 9} strokeLinecap="round" />
      <rect className="records-box" x={left} y={top} width={w} height={h} rx="16" strokeWidth="4" />
      <text x={left + 13} y={top + (wide ? 24 : 20)} fontSize={wide ? 17 : 14} fontWeight="800" fill="#fff">
        {c.flow.db}
      </text>
      {AREAS.map((area, i) => {
        const y = top + l.head + i * l.opt;
        return (
          <g key={area} data-record={area} className={area === lit ? "record record--lit" : "record"}>
            <rect x={left + 9} y={y + 1.5} width={w - 18} height={l.opt - 3} rx="6" />
            <text x={left + 18} y={y + l.opt / 2 + size * 0.34} fontSize={size} fontWeight="700">
              {c.people[area][0]}
            </text>
            {wide && (
              <text x={-left - 18} y={y + l.opt / 2 + size * 0.34} textAnchor="end" fontSize="12" fontWeight="500">
                {c.areas[area]}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

function Block({ id, c, wide, options, person }: { id: BlockId; c: Copy; wide: boolean; options: string[]; person?: string[] }) {
  const l = wide ? WIDE : TALL;
  const w = l.nodes[id].w;
  const h = nodeHeight(id, l);
  const spec = NODES[id];
  const rows = spec.rows.filter((r) => wide || r.compact !== false);
  const left = -w / 2;
  const top = -h / 2;
  const size = wide ? 14.5 : 12.5;
  return (
    <g>
      <rect className="node-box" x={left} y={top} width={w} height={h} rx="16" strokeWidth="4" />
      <text x={left + 13} y={top + (wide ? 24 : 20)} fontSize={Math.min(wide ? 17 : 14, (w - (wide ? 24 : 38)) / (c.flow[id].length * 0.5))} fontWeight="800" fill="#fff">
        {c.flow[id]}
      </text>
      {rows.map((r, i) => {
        const y = top + l.head + i * (l.row + 5);
        // As variáveis {{…}} viram o que o banco devolveu.
        const text = (r.label === "rowName" && person?.[0]) || (r.label === "rowDesc" && person?.[1]) || c.flow[r.label];
        return (
          <g key={person ? `${r.label}-on` : r.label} className={person && "row-on"} style={person && { animationDelay: `${i * 0.09}s` }}>
            <rect x={left + 9} y={y} width={w - 18} height={l.row} rx="8" fill="#2a2c31" stroke={BLOCK_COLOR[r.type]} strokeWidth="2.5" />
            {person && <rect x={left + 9} y={y} width={w - 18} height={l.row} rx="8" fill={BLOCK_COLOR[r.type]} fillOpacity="0.38" />}
            <circle cx={left + 21} cy={y + l.row / 2} r="4.5" fill={BLOCK_COLOR[r.type]} />
            <text x={left + 32} y={y + l.row / 2 + size * 0.34} fontSize={size} fontWeight={person ? 700 : 500} fill="#fff">
              {fit(text, (w - 46) / (size * 0.465))}
            </text>
          </g>
        );
      })}
      {options.map((o, i) => {
        const y = optionY(id, i, l);
        return (
          <g key={o}>
            <rect x={left + 9} y={y - l.opt / 2 + 1.5} width={w - 18} height={l.opt - 3} rx="6" fill={BLOCK_COLOR[spec.options!]} />
            <text x={left + 18} y={y + size * 0.34} fontSize={size} fontWeight="700" fill="#1e191b">
              {o}
            </text>
            <circle cx={w / 2} cy={y} r={wide ? 6 : 5} fill="#fff1d6" stroke="#1e191b" strokeWidth="3" />
          </g>
        );
      })}
      <rect className="node-flash" x={left - 3} y={top - 3} width={w + 6} height={h + 6} rx="19" fill="none" strokeOpacity="0" strokeWidth={wide ? 9 : 6} />
    </g>
  );
}
