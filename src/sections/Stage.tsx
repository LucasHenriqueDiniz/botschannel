import { useEffect, useMemo, useRef, useState } from "react";
import type { Copy } from "../lib/copy";
import { ease, isCalm, loopWhileVisible } from "../lib/env";
import type { Ch, Edge, NodeId, P, Seg } from "../lib/flow";
import { along, BLOCK_COLOR, CHANNELS, edgeFor, edgeSegs, nodeHeight, NODES, optionLabels, optionY, TALL, toPath, WIDE } from "../lib/flow";
import type { Mover, Pick, Talk } from "../lib/talk";
import { Conversation, EMPTY } from "../lib/talk";
import { Robot } from "../Robot";
import { Phone } from "./Phone";

const IDS = Object.keys(WIDE.nodes) as NodeId[];
const CHS: Ch[] = [0, 1, 2];
/** Ordem em que o fluxo se desenha ao abrir. */
const BORN: Record<NodeId, number> = { start: 150, welcome: 420, women: 780, about: 900, social: 1020, send: 1240, end: 1420 };

const progress = (trip: { t: number; ms: number }) => ease(Math.max(0, Math.min(1, trip.t / trip.ms)));

type Body = { home: P; at: P; v: P; held: boolean };
type Token = { at: P; node: NodeId | null; trip: { key: string; back: boolean; from: P; t: number; ms: number; done: () => void } | null; glow: number };

export function Stage({ c, wide }: { c: Copy; wide: boolean }) {
  const l = wide ? WIDE : TALL;
  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [talk, setTalk] = useState<Talk>(EMPTY);
  const [front, setFront] = useState<Ch>(0);
  const conversation = useRef<Conversation>(null!);
  const bodies = useRef<Record<NodeId, Body>>(null!);
  const labels = useMemo(() => ({ welcome: optionLabels("welcome", c), women: optionLabels("women", c) }), [c]);

  useEffect(() => {
    const el = root.current!;
    const g = svg.current!;
    const calm = isCalm();
    const find = <T extends Element>(sel: string) => g.querySelector<T & SVGElement>(sel)!;
    const nodeEls = Object.fromEntries(IDS.map((id) => [id, find(`[data-node="${id}"]`)])) as Record<NodeId, SVGGElement>;
    const edgeEls = l.edges.map((e) => [...g.querySelectorAll<SVGPathElement>(`[data-edge="${e.id}"] path`)]);
    const cableEls = CHS.map((ch) => [...g.querySelectorAll<SVGPathElement>(`[data-cable="${ch}"] path`)]);
    const trailEls = CHS.map((ch) => find<SVGPathElement>(`[data-trail="${ch}"]`));
    const tokenEls = CHS.map((ch) => find<SVGGElement>(`[data-token="${ch}"]`));

    const body = (bodies.current = Object.fromEntries(
      IDS.map((id) => {
        const { x, y } = l.nodes[id];
        return [id, { home: [x, y], at: [x, y], v: [0, 0], held: false }];
      })
    ) as unknown as Record<NodeId, Body>);
    const tokens: Token[] = CHS.map((ch) => ({ at: [l.phones[ch].x, l.phones[ch].y], node: null, trip: null, glow: 0 }));
    const segs = new Map<string, Seg[]>();
    const pointer = { x: 0, y: 0, on: false };
    let age = calm ? 9999 : 0;

    const geometry = () => {
      const pos = Object.fromEntries(IDS.map((id) => [id, body[id].at])) as Record<NodeId, P>;
      for (const e of l.edges) segs.set(e.id, edgeSegs(e, pos, l));
      for (const ch of CHS) segs.set(`cable-${ch}`, l.cable(ch, pos.start));
    };

    const seat = (ch: Ch, id: NodeId): P => {
      const [x, y] = body[id].at;
      const pill = id === "start" || id === "end";
      return [x + (ch - 1) * (pill ? 26 : 32) + (pill ? 0 : l.nodes[id].w / 2 - 56), y - nodeHeight(id, l) / 2 - (pill ? 15 : 17)];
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
      CHS.forEach((ch) => grow(cableEls[ch], toPath(segs.get(`cable-${ch}`)!), 0, 620));
      CHS.forEach((ch) => {
        const t = tokens[ch];
        const trail = trailEls[ch];
        if (t.trip) {
          trail.setAttribute("d", toPath(segs.get(t.trip.key)!));
          const k = progress(t.trip);
          trail.setAttribute("stroke-dasharray", t.trip.back ? `0 ${1 - k} ${Math.max(0.001, k)} 2` : `${Math.max(0.001, k)} 2`);
        }
        trail.style.opacity = String(t.glow);
        const tilt = t.trip ? Math.sin(now / 90) * 9 : 0;
        tokenEls[ch].setAttribute("transform", `translate(${t.at[0].toFixed(1)} ${t.at[1].toFixed(1)}) rotate(${tilt.toFixed(1)})`);
        tokenEls[ch].style.opacity = age > 300 ? "1" : "0";
      });
    };

    const step = (now: number, dt: number) => {
      age += dt;
      // Na cena em pé os blocos não flutuam: parada, ela não redesenha e poupa o celular.
      let moving = wide || age < 2400;
      const drift = wide ? 1 : 0;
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
      CHS.forEach((ch) => {
        const t = tokens[ch];
        moving ||= !!t.trip || t.glow > 0;
        if (t.trip) {
          t.trip.t += dt;
          t.glow = t.trip.t > 0 ? 1 : 0;
          const k = progress(t.trip);
          const [x, y] = along(segs.get(t.trip.key)!, t.trip.back ? 1 - k : k);
          // Sai de onde estava e entra no tubo sem pular.
          const mix = Math.max(0, Math.min(1, t.trip.t / 180));
          t.at = [t.trip.from[0] + (x - t.trip.from[0]) * mix, t.trip.from[1] + (y - t.trip.from[1]) * mix];
          if (t.trip.t >= t.trip.ms) {
            const { done } = t.trip;
            t.trip = null;
            done();
          }
        } else {
          t.glow = Math.max(0, t.glow - dt / 700);
          const to = t.node ? seat(ch, t.node) : ([l.phones[ch].x, l.phones[ch].y] as P);
          const k = 1 - Math.exp(-dt / 90);
          moving ||= Math.hypot(to[0] - t.at[0], to[1] - t.at[1]) > 0.05;
          t.at = [t.at[0] + (to[0] - t.at[0]) * k, t.at[1] + (to[1] - t.at[1]) * k];
        }
      });
      if (moving) draw(now);
    };

    const mover: Mover = {
      travel: (trip) => {
        const { key, ms, back } = "from" in trip ? leg(trip.from, trip.pick, trip.back) : { key: "", ms: 620, back: false };
        // Os três vão em fila pelo mesmo tubo: é um fluxo só para os três aplicativos.
        return Promise.all(
          CHS.map(
            (ch) =>
              new Promise<void>((done) => {
                tokens[ch].node = null;
                if (calm) return done();
                tokens[ch].trip = { key: key || `cable-${ch}`, back, from: tokens[ch].at, t: -80 * ch, ms, done };
              })
          )
        ).then(() => undefined);
      },
      arrive: (node) => {
        for (const id of IDS) nodeEls[id].classList.toggle("here", id === node);
        CHS.forEach((ch) => (tokens[ch].node = node));
        if (calm) {
          CHS.forEach((ch) => (tokens[ch].at = seat(ch, node)));
          draw(0);
        } else body[node].v[1] += 150;
      }
    };
    const leg = (from: NodeId, pick?: number, back = false) => ({
      key: pick !== undefined ? edgeFor(from, pick, l) : l.edges.find((e) => e.from === from)!.id,
      ms: from === "start" ? 300 : 500,
      back
    });

    const talker = (conversation.current = new Conversation(mover, calm, setTalk));
    draw(0);
    void talker.run();
    // Quem chega perto dos celulares assume a conversa: ela não anda mais sozinha.
    const takeOver = (e: Event) => {
      if ((e.target as Element).closest(".phones, .tabs")) talker.touch();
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
      if (e.pointerType !== "mouse" && !wide) {
        // No celular o toque dá um empurrão no bloco e a página continua rolando.
        if (!calm) body[id].v = [(body[id].at[0] - x) * 9, (body[id].at[1] - y) * 9 - 160];
        return;
      }
      held = { id, dx: body[id].at[0] - x, dy: body[id].at[1] - y };
      body[id].held = true;
      g.setPointerCapture(e.pointerId);
      e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      const [x, y] = local(e);
      Object.assign(pointer, { x, y, on: e.pointerType === "mouse" });
      if (!held) return;
      const b = body[held.id];
      const w = l.nodes[held.id].w / 2;
      const h = nodeHeight(held.id, l) / 2;
      b.at = [Math.max(w, Math.min(l.W - w, x + held.dx)), Math.max(h, Math.min(l.H - h, y + held.dy))];
      b.home = [...b.at];
      b.v = [0, 0];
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
          talker.tick(dt);
          step(now, dt);
        });

    return () => {
      stop();
      talker.stop();
      for (const type of ["pointerover", "pointerdown", "focusin"]) el.removeEventListener(type, takeOver);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      g.removeEventListener("pointerdown", down);
      g.removeEventListener("pointerup", up);
      g.removeEventListener("pointercancel", up);
    };
  }, [l, wide]);

  const choose = (ch: Ch, v: Pick) => {
    setFront(ch);
    conversation.current.choose(v);
  };

  return (
    <div className="stage-box">
      <div className={`stage stage--${l.name}`} ref={root}>
        <svg ref={svg} className="flow" viewBox={`0 0 ${l.W} ${l.H}`} aria-hidden="true">
          {CHS.map((ch) => (
            <Tube key={ch} attr={{ "data-cable": ch }} width={wide ? 15 : 13} color={CHANNELS[ch].color} />
          ))}
          {l.edges.map((e) => (
            <Tube key={e.id} attr={{ "data-edge": e.id }} width={tubeWidth(e, wide)} color="#fff1d6" />
          ))}
          {CHS.map((ch) => (
            <path key={ch} data-trail={ch} pathLength="1" fill="none" stroke={CHANNELS[ch].color} strokeWidth={wide ? 7 : 6} strokeLinecap="round" opacity="0" />
          ))}
          {IDS.map((id) => (
            <g key={id} data-node={id} className="node">
              {id === "start" || id === "end" ? (
                <g>
                  <rect x={-l.nodes[id].w / 2} y={-18} width={l.nodes[id].w} height={36} rx={14} fill={id === "start" ? "#37e06b" : "#ff3b46"} stroke="#1e191b" strokeWidth="4" />
                  <text textAnchor="middle" y="7" fontSize={wide ? 20 : 18} fontWeight="800" fill={id === "start" ? "#1e191b" : "#fff"}>
                    {c.flow[id]}
                  </text>
                </g>
              ) : (
                <Block id={id} c={c} wide={wide} options={id === "welcome" ? labels.welcome : id === "women" ? labels.women : []} />
              )}
            </g>
          ))}
          {CHS.map((ch) => (
            <g key={ch} data-token={ch} className="token">
              <path d="M-13-13h26a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6h-14l-9 8v-8h-3a6 6 0 0 1-6-6V-7a6 6 0 0 1 6-6z" fill={CHANNELS[ch].color} stroke="#1e191b" strokeWidth="4" strokeLinejoin="round" />
              <path d="M-9-2v.1M0-2v.1M9-2v.1" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
            </g>
          ))}
        </svg>
        <Robot wave className="stage-robot" />
        {!wide && (
          <div className="tabs">
            {CHS.map((ch) => (
              <button key={ch} type="button" aria-pressed={ch === front} style={{ "--c": CHANNELS[ch].color } as React.CSSProperties} onClick={() => setFront(ch)}>
                {CHANNELS[ch].name}
              </button>
            ))}
          </div>
        )}
        <div className="phones">
          {CHS.map((ch) => (
            <Phone key={ch} ch={ch} c={c} talk={talk} active={ch === front} place={wide ? "stand" : ch === front ? "front" : (ch - front + 3) % 3 === 1 ? "right" : "left"} onFront={() => setFront(ch)} onPick={(v) => choose(ch, v)} />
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

function Block({ id, c, wide, options }: { id: Exclude<NodeId, "start" | "end">; c: Copy; wide: boolean; options: string[] }) {
  const l = wide ? WIDE : TALL;
  const w = l.nodes[id].w;
  const h = nodeHeight(id, l);
  const spec = NODES[id];
  const rows = spec.rows.filter((r) => wide || r.compact !== false);
  const left = -w / 2;
  const top = -h / 2;
  const size = wide ? 13.5 : 12;
  return (
    <g>
      <rect x={left} y={top} width={w} height={h} rx="16" fill="#161719" stroke="#1e191b" strokeWidth="4" />
      <text x={left + 13} y={top + (wide ? 22 : 19)} fontSize={Math.min(wide ? 16 : 13.5, (w - 22) / (c.flow[id].length * 0.5))} fontWeight="800" fill="#fff">
        {c.flow[id]}
      </text>
      {rows.map((r, i) => {
        const y = top + l.head + i * (l.row + 5);
        return (
          <g key={r.label}>
            <rect x={left + 9} y={y} width={w - 18} height={l.row} rx="8" fill="#2a2c31" stroke={BLOCK_COLOR[r.type]} strokeWidth="2.5" />
            <circle cx={left + 21} cy={y + l.row / 2} r="4.5" fill={BLOCK_COLOR[r.type]} />
            <text x={left + 32} y={y + l.row / 2 + size * 0.34} fontSize={size} fontWeight="500" fill="#fff">
              {fit(c.flow[r.label], (w - 46) / (size * 0.465))}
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
            {wide && <circle cx={w / 2} cy={y} r="6" fill="#fff1d6" stroke="#1e191b" strokeWidth="3" />}
          </g>
        );
      })}
      <rect className="node-flash" x={left - 3} y={top - 3} width={w + 6} height={h + 6} rx="19" fill="none" stroke="#fff" strokeOpacity="0" strokeWidth="8" />
    </g>
  );
}
