import type { Connection, FinalConnectionState, Node, NodeChange } from "@xyflow/react";
import { Background, ConnectionLineType, ReactFlow, ReactFlowProvider, useReactFlow, useStore } from "@xyflow/react";
import "@xyflow/react/dist/base.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Lang } from "../../lib/copy.ts";
import { isCalm, useRoomy } from "../../lib/env.ts";
import { Logo } from "../../Robot";
import { Editor, EXAMPLES, Mini } from "./Editor.tsx";
import { Emulator } from "./Emulator.tsx";
import type { Card, Flow } from "./flow.ts";
import { addAfter, addBlock, addCard, blockOf, canLink, disconnect, duplicateBlock, edgeFrom, edgeKey, END, link, newId, OUT, outsOf, patchBlock, patchCard, removeBlock, setVar, START, tall, WIDTH } from "./flow.ts";
import type { Name } from "./icons.tsx";
import { Glyph } from "./icons.tsx";
import type { Loose } from "./Nodes.tsx";
import { Desk, edgeTypes, nodeTypes } from "./Nodes.tsx";
import type { Panel } from "./Side.tsx";
import { Dock, Flows, Search, Settings, Tray, Variables } from "./Side.tsx";
import "./studio.css";
import type { TalkState } from "./talk.ts";
import { EMPTY, Talk } from "./talk.ts";
import type { Ability, Words } from "./words.ts";
import { WORDS } from "./words.ts";

type Props = {
  lang: Lang;
  flow: Flow;
  names: string[];
  current: number;
  onFlow: (f: Flow) => void;
  onOpen: (i: number) => void;
  onCreate: () => void;
  onBack: () => void;
  onLeave: () => void;
  onTips: () => void;
  /** Avisos para o passeio. */
  onPicked: () => void;
  onTested: () => void;
};

export const Studio = (props: Props) => (
  <ReactFlowProvider>
    <Bench key={props.current} {...props} />
  </ReactFlowProvider>
);

const pace = (ms: number) => new Promise<void>((go) => setTimeout(go, isCalm() ? ms / 4 : ms));
/** O começo do fluxo: START e o primeiro bloco. */
const START_VIEW = (f: Flow) => ({ nodes: [{ id: START }, { id: edgeFrom(f, START, OUT)?.to ?? END }], padding: 0.08, maxZoom: 1 });
const typing = (el: EventTarget | null) => el instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);

/** O card que cada habilidade cria. O de ler resposta traz junto uma variável livre. */
const blank = (a: Ability, w: Words, flow: Flow): [Card, Flow] => {
  const id = newId();
  const n = w.fresh;
  const some = (count: number) => Array.from({ length: count }, (_, i) => ({ id: newId(), text: `${n.option} ${i + 1}` }));
  const media = (kind: "image" | "video" | "file", message: string): Card => ({ id, type: "media", kind, message, src: EXAMPLES[kind][0] });
  switch (a) {
    case "text":
      return [{ id, type: "message", message: n.text }, flow];
    case "image":
      return [media("image", ""), flow];
    case "video":
      return [media("video", ""), flow];
    case "file":
      return [media("file", w.edit.kinds.file), flow];
    case "button":
      return [{ id, type: "link", text: n.site, url: "https://example.com/" }, flow];
    case "single":
      return [{ id, type: "singleChoice", message: n.question, options: some(2), save: "" }, flow];
    case "menu":
      return [{ id, type: "menu", title: w.cards.menu, description: n.question, footer: "", button: w.emulator.see, options: some(3), save: "" }, flow];
    case "wait":
      return [{ id, type: "wait", seconds: 2 }, flow];
    case "read": {
      let name = n.answer;
      for (let i = 2; flow.vars.some((v) => v.name === name); i++) name = `${n.answer}${i}`;
      return [{ id, type: "capture", message: n.ask, save: name }, setVar(flow, { name, type: "string", description: "", start: "" })];
    }
  }
};
const freshTitle = (flow: Flow, base: string) => {
  let title = base;
  for (let i = 2; flow.blocks.some((b) => b.title === title); i++) title = `${base} ${i}`;
  return title;
};

function Bench({ lang, flow, names, current, onFlow, onOpen, onCreate, onBack, onLeave, onTips, onPicked, onTested }: Props) {
  const w = WORDS[lang];
  const wide = useRoomy();
  const rf = useReactFlow();
  const canvas = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  /** O que ocupa a parte de baixo na tela estreita. */
  const [front, setFront] = useState<"flow" | "edit" | "talk">("flow");
  const [loose, setLinking] = useState<Loose | null>(null);
  /** Bloco que vai receber o próximo card da bandeja. Sem ele, ela cria um bloco. */
  const [into, setInto] = useState<string | null>(null);
  /** Card que espera a variável que está sendo criada. */
  const [forCard, setForCard] = useState<string | null>(null);
  const [snap, setSnap] = useState(false);
  const [pan, setPan] = useState(false);
  const block = picked ? blockOf(flow, picked) : undefined;
  /** Apagar ou desfazer pode levar embora a ponta que esperava ligação, ou o bloco que ia receber o card. */
  const from = loose && blockOf(flow, loose.from);
  const linking = from && outsOf(from).includes(loose.out) ? loose : null;
  const host = into ? blockOf(flow, into) : undefined;
  useEffect(() => {
    if (panel !== "variables") setForCard(null);
  }, [panel]);

  // ---- Mudanças, com desfazer
  const live = useRef({ flow, w, wide });
  live.current = { flow, w, wide };
  const past = useRef<Flow[]>([]);
  const next = useRef<Flow[]>([]);
  const last = useRef({ tag: "", at: 0 });
  const put = (f: Flow) => {
    live.current.flow = f;
    onFlow(f);
  };
  const change = (f: Flow, tag = "") => {
    const old = live.current.flow;
    if (f === old) return;
    const t = Date.now();
    // Digitar uma palavra é uma mudança só, não uma por letra.
    if (!tag || tag !== last.current.tag || t - last.current.at > 1500) past.current.push(old);
    last.current = { tag, at: t };
    next.current = [];
    put(f);
  };
  const step = (from: Flow[], to: Flow[]) => {
    const f = from.pop();
    if (!f) return;
    to.push(live.current.flow);
    last.current = { tag: "", at: 0 };
    put(f);
  };
  const undo = () => step(past.current, next.current);
  const redo = () => step(next.current, past.current);

  // ---- Emulador
  const [talk, setTalk] = useState<TalkState>(EMPTY);
  const emu = useMemo(() => new Talk(() => live.current.flow, () => live.current.w.talk, setTalk, pace), []);
  useEffect(() => () => emu.stop(), [emu]);
  const test = () => {
    setPanel(null);
    setLinking(null);
    setFront("talk");
    emu.start(w.emulator.hello);
    onTested();
  };

  // ---- Levar a vista até um bloco
  const show = useCallback(
    (id: string, always = false) => {
      const b = blockOf(live.current.flow, id);
      const box = canvas.current?.getBoundingClientRect();
      if (!b || !box) return;
      const size = rf.getInternalNode(id)?.measured;
      const [bw, bh] = [size?.width ?? WIDTH, size?.height ?? tall(b)];
      const a = rf.flowToScreenPosition({ x: b.x, y: b.y });
      const z = rf.flowToScreenPosition({ x: b.x + bw, y: b.y + Math.min(bh, 260) });
      if (!always && a.x >= box.left && z.x <= box.right && a.y >= box.top + 50 && z.y <= box.bottom - 10) return;
      const zoom = Math.max(0.6, Math.min(1, (box.width - 40) / bw, always ? 1 : rf.getZoom()));
      // Bloco mais alto que a janela: mostra o começo dele.
      const y = b.y + Math.min(bh / 2, (box.height / 2 - 16) / zoom);
      void rf.setCenter(b.x + bw / 2, y, { zoom, duration: isCalm() ? 0 : 450 });
    },
    [rf]
  );
  const fit = () => void rf.fitView({ padding: 0.06, maxZoom: 1, duration: isCalm() ? 0 : 350 });
  const speaking = talk.status === "running" ? talk.here?.block : undefined;
  useEffect(() => {
    if (speaking) show(speaking, !live.current.wide);
  }, [speaking, show]);
  const height = useStore((s) => s.height);
  useEffect(() => {
    // A janela do fluxo encolheu para dar lugar ao painel: o bloco da vez continua à vista.
    if (live.current.wide || front === "flow") return;
    const id = front === "edit" ? picked : emu.state.here?.block;
    if (id) show(id, true);
  }, [height, front, picked, show, emu]);

  const pick = (id: string | null) => {
    setPicked(id);
    if (id && live.current.flow.blocks.some((b) => b.id === id && b.kind === "block")) {
      setFront("edit");
      onPicked();
    }
  };
  const go = (id: string) => {
    setPanel(null);
    pick(id);
    show(id, true);
  };

  // ---- Fios
  const wire = (from: string, out: string, to: string) => {
    change(link(live.current.flow, from, out, to));
    setLinking(null);
  };
  const port = (l: Loose) => {
    setPanel(null);
    setFront("flow");
    // No celular o destino quase sempre está fora da tela.
    if (!wide) fit();
    setLinking((old) => (old?.from === l.from && old.out === l.out ? null : l));
  };
  const dropWire = (e: MouseEvent | TouchEvent, state: FinalConnectionState) => {
    const from = state.fromHandle;
    if (state.isValid || !from?.id || from.type !== "source") return;
    const at = "changedTouches" in e ? e.changedTouches[0] : e;
    const under = document.elementFromPoint(at.clientX, at.clientY);
    const id = under?.closest<HTMLElement>(".react-flow__node")?.dataset.id;
    if (id) return void (canLink(from.nodeId, id) && wire(from.nodeId, from.id, id));
    // Soltar no vazio cria o bloco ali mesmo.
    const start = rf.flowToScreenPosition(state.from!);
    if (!under?.closest(".react-flow__pane") || Math.hypot(at.clientX - start.x, at.clientY - start.y) < 60) return;
    const p = rf.screenToFlowPosition({ x: at.clientX, y: at.clientY });
    const [f, made] = addBlock(live.current.flow, { title: freshTitle(live.current.flow, w.tray.newBlock), cards: [] }, p.x - WIDTH / 2, p.y, true);
    change(link(f, from.nodeId, from.id, made));
    pick(made);
  };

  // ---- Blocos e cards novos
  const onBlock = (id: string) => {
    setInto(id);
    setPanel("tray");
  };
  const fresh = () => {
    setInto(null);
    setPanel(panel === "tray" && !into ? null : "tray");
  };
  const add = (a: Ability, target: string | null, at?: { x: number; y: number }) => {
    const [card, f] = blank(a, w, live.current.flow);
    setPanel(null);
    if (target) {
      change(addCard(f, target, card));
      return go(target);
    }
    const made = { title: freshTitle(f, w.cards[card.type]), cards: [card] };
    const lonely = !f.blocks.some((b) => b.kind === "block");
    const after = picked && blockOf(f, picked)?.kind === "block" ? picked : lonely ? START : null;
    let g: Flow, id: string;
    if (at) [g, id] = addBlock(f, made, at.x - WIDTH / 2, at.y - 20, true);
    else if (after) [g, id] = addAfter(f, made, after);
    else {
      const box = canvas.current!.getBoundingClientRect();
      const p = rf.screenToFlowPosition({ x: box.left + box.width / 2, y: box.top + 80 });
      [g, id] = addBlock(f, made, p.x - WIDTH / 2, p.y);
    }
    change(g);
    pick(id);
    if (!at) requestAnimationFrame(() => show(id, !wide));
  };
  const drop = (e: React.DragEvent) => {
    const a = e.dataTransfer.getData("text/ability") as Ability;
    if (!a) return;
    e.preventDefault();
    const id = (e.target as Element).closest<HTMLElement>(".react-flow__node")?.dataset.id;
    add(a, id && blockOf(flow, id)?.kind === "block" ? id : null, rf.screenToFlowPosition({ x: e.clientX, y: e.clientY }));
  };
  const twin = (id: string) => {
    const [f, copy] = duplicateBlock(live.current.flow, id);
    change(f);
    pick(copy);
    requestAnimationFrame(() => show(copy, !wide));
  };
  const erase = (id: string) => {
    change(removeBlock(live.current.flow, id));
    setPicked(null);
    setFront("flow");
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (linking) setLinking(null);
        else if (panel) setPanel(null);
        else if (!wide && front !== "flow") setFront("flow");
        else setPicked(null);
        return;
      }
      if (typing(e.target)) return;
      const k = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      // Num botão do painel, Delete não pode levar o bloco inteiro.
      const onCanvas = !(e.target instanceof Element && e.target.closest(".st-edit, .st-dock, .emu"));
      const act = mod && k === "z" ? (e.shiftKey ? redo : undo) : mod && k === "y" ? redo : mod && k === "d" && block ? () => twin(block.id) : !mod && (k === "delete" || k === "backspace") && block && onCanvas ? () => erase(block.id) : null;
      if (!act) return;
      e.preventDefault();
      act();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  // ---- O que o React Flow desenha
  const [sizes, setSizes] = useState<Record<string, { width: number; height: number }>>({});
  const [moving, setMoving] = useState<Record<string, { x: number; y: number }>>({});
  const linkable = linking?.from;
  const nodes = useMemo(
    (): Node[] =>
      flow.blocks.map((b) => ({
        id: b.id,
        type: b.kind,
        data: {},
        position: moving[b.id] ?? { x: b.x, y: b.y },
        measured: sizes[b.id],
        selected: b.id === picked,
        // No dedo, só o bloco escolhido anda. Nos outros, o gesto move o fluxo.
        draggable: wide || b.id === picked,
        className: linkable && canLink(linkable, b.id) ? "st-can" : undefined,
        ariaLabel: b.title
      })),
    [flow.blocks, moving, sizes, picked, wide, linkable]
  );
  const edges = useMemo(() => {
    const at = (id: string) => ({ ...blockOf(flow, id)!, ...moving[id] });
    return flow.edges.map((e) => {
      const [a, b] = [at(e.from), at(e.to)];
      // De uma opção para a coluna da frente, o fio chega pelo lado. Da saída de baixo, só se o destino não estiver abaixo.
      const side = e.out === OUT ? b.x > a.x + WIDTH * 0.8 && b.y < a.y + (sizes[a.id]?.height ?? tall(a)) + 40 : b.x > a.x + WIDTH * 0.8;
      return { id: edgeKey(e), source: e.from, sourceHandle: e.out, target: e.to, targetHandle: side ? "side" : "top", type: "wire", focusable: false, selectable: false };
    });
  }, [flow, moving, sizes]);
  // A primeira vista espera o tamanho de verdade dos blocos. Em tela larga cabe tudo; na estreita, o começo.
  const [seen, setSeen] = useState(false);
  const measured = flow.blocks.every((b) => sizes[b.id]);
  useEffect(() => {
    if (seen || !measured) return;
    void rf.fitView(wide ? { padding: 0.06, minZoom: 0.4, maxZoom: 1 } : START_VIEW(live.current.flow)).then(() => setSeen(true));
  }, [seen, measured, wide, rf]);
  const onNodes = (changes: NodeChange[]) => {
    for (const c of changes) {
      if (c.type === "dimensions" && c.dimensions) setSizes((s) => ({ ...s, [c.id]: c.dimensions! }));
      if (c.type === "select" && c.selected && !linking) setPicked(c.id);
      if (c.type !== "position" || !c.position) continue;
      const { x, y } = c.position;
      if (c.dragging) setMoving((m) => ({ ...m, [c.id]: { x, y } }));
      else {
        setMoving({});
        const b = blockOf(live.current.flow, c.id)!;
        if (b.x !== x || b.y !== y) change(patchBlock(live.current.flow, c.id, { x: Math.round(x), y: Math.round(y) }), `move-${c.id}`);
      }
    }
  };
  const desk = { w, flow, linking, here: talk.status === "running" ? talk.here : null, trail: talk.trail, onPort: port, onCut: (l: Loose) => change(link(live.current.flow, l.from, l.out, null)), onAddCard: onBlock };

  // ---- Peças da tela
  const toggle = (p: Panel) => () => setPanel(panel === p ? null : p);
  const titles: Record<Panel, string> = { menu: w.studio, flow: w.rail.flow, variables: w.vars.title, tray: host ? `${w.tray.into} “${host.title}”` : w.tray.newBlock, search: w.rail.search, settings: w.rail.settings, user: w.rail.user, help: w.help.title };
  const running = talk.status === "running";
  const back = () => {
    setPanel(null);
    if (!wide) setFront("flow");
  };
  const flowsList = <Flows w={w} names={names} current={current} onOpen={(i) => (i === current ? setPanel(null) : onOpen(i))} onCreate={onCreate} onBack={onBack} />;
  const dock = panel && (
    <Dock title={titles[panel]} close={w.tray.close} onClose={() => setPanel(null)}>
      {panel === "flow" && flowsList}
      {panel === "menu" && (
        <>
          {flowsList}
          <hr />
          <div className="st-list">
            {(["search", "settings", "user", "help"] as const).map((p) => (
              <button key={p} type="button" onClick={() => setPanel(p)}>
                <Glyph n={p} size={18} />
                {w.rail[p]}
              </button>
            ))}
          </div>
        </>
      )}
      {panel === "tray" && <Tray w={w} wide={wide} onPick={(a) => add(a, host?.id ?? null)} />}
      {panel === "variables" && (
        <Variables
          key={forCard}
          w={w}
          flow={flow}
          talk={talk}
          fresh={forCard !== null}
          onChange={change}
          onMade={(save) => {
            if (forCard && picked) change(patchCard(live.current.flow, picked, forCard, { save }));
            if (forCard) setPanel(null);
            setForCard(null);
          }}
        />
      )}
      {panel === "search" && <Search w={w} flow={flow} onBlock={go} onAbility={(a) => add(a, null)} />}
      {panel === "settings" && <Settings w={w} flow={flow} onChange={change} />}
      {panel === "user" && (
        <div className="st-list">
          {([[w.prefs.snap, snap, setSnap], [w.prefs.pan, pan, setPan]] as const).map(([name, on, set]) => (
            <button key={name} type="button" role="switch" aria-checked={on} onClick={() => set(!on)}>
              <span>{name}</span>
              <i className="st-check" />
            </button>
          ))}
          <button type="button" onClick={onLeave}>
            <Glyph n="back" size={18} />
            {w.prefs.leave}
          </button>
        </div>
      )}
      {panel === "help" && (
        <>
          <dl className="st-keys">
            {w.help.keys.map(([k, what]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{what}</dd>
              </div>
            ))}
          </dl>
          <button
            type="button"
            className="st-more"
            onClick={() => {
              setPanel(null);
              void rf.fitView({ ...START_VIEW(flow), duration: 0 }).then(onTips);
            }}
          >
            {w.help.tips}
          </button>
        </>
      )}
    </Dock>
  );
  const editor = block?.kind === "block" ? (
    <Editor
      key={block.id}
      w={w}
      flow={flow}
      block={block}
      onChange={change}
      onAddCard={() => onBlock(block.id)}
      onNewVar={(card) => {
        setForCard(card);
        setPanel("variables");
      }}
      onNewBlock={(out) => {
        const [f, id] = addAfter(live.current.flow, { title: freshTitle(flow, w.tray.newBlock), cards: [] }, block.id, out);
        change(f);
        pick(id);
        requestAnimationFrame(() => show(id, !wide));
      }}
      onDuplicate={() => twin(block.id)}
      onDisconnect={() => change(disconnect(flow, block.id))}
      onDelete={() => erase(block.id)}
    />
  ) : (
    <div className="st-none">
      <b>{block ? block.title : w.edit.none}</b>
      <p>{block ? w.edit.startEnd : w.edit.noneHint}</p>
    </div>
  );
  const emulator = (
    <Emulator
      w={w}
      lang={lang}
      flow={flow}
      talk={talk}
      onSend={(text) => {
        emu.send(text);
        onTested();
      }}
      onChoose={(o) => emu.choose(o)}
      onClear={() => emu.reset()}
      onGo={go}
      onClose={wide ? undefined : back}
    />
  );
  const tool = (n: Name, label: string, onClick: () => void, off = false, id?: string) => (
    <button type="button" className="st-tool" aria-label={label} title={label} disabled={off} onClick={onClick} data-tour={id}>
      <Glyph n={n} solid={n === "play"} />
    </button>
  );
  const zoom = Math.round((useStore((s) => s.transform[2]) * 100) / 5) * 5;
  const history = (
    <>
      {tool("undo", w.bar.undo, undo, !past.current.length)}
      {tool("redo", w.bar.redo, redo, !next.current.length)}
    </>
  );

  return (
    <Desk.Provider value={desk}>
      <div className={`st ${wide ? "st--wide" : `st--narrow st--${front}`} ${linking ? "st--linking" : ""} ${running ? "st--running" : ""}`}>
        {wide ? (
          <nav className="st-rail" aria-label={w.studio}>
            <button type="button" className="st-logo" title={w.rail.menu} aria-label={w.rail.menu} aria-expanded={panel === "flow"} onClick={toggle("flow")}>
              <Logo size={34} />
            </button>
            <hr />
            {(["flow", "agents", "library", "hooks", "settings"] as const).map((n) => {
              const off = n === "agents" || n === "library" || n === "hooks";
              const label = off ? `${w.rail[n]}: ${w.notHere}` : w.rail[n];
              return (
                <button key={n} type="button" className="st-tool" disabled={off} title={label} aria-label={label} aria-expanded={off ? undefined : panel === n} onClick={off ? undefined : toggle(n as Panel)}>
                  <Glyph n={n} size={24} />
                </button>
              );
            })}
            <span />
            {(["variables", "search", "help", "user"] as const).map((n) => (
              <button key={n} type="button" className="st-tool" title={w.rail[n]} aria-label={w.rail[n]} aria-expanded={panel === n} onClick={toggle(n)}>
                <Glyph n={n} size={24} />
              </button>
            ))}
          </nav>
        ) : (
          <header className="st-top">
            {tool("menu", w.rail.menu, toggle("menu"))}
            <h2>{flow.name}</h2>
            <button type="button" className="st-play" data-tour="test" onClick={test}>
              <Glyph n="play" size={17} solid />
              {w.bar.play}
            </button>
          </header>
        )}

        <div className={`st-canvas ${seen ? "" : "st-canvas--blank"}`} ref={canvas} aria-label={w.canvas} role="region" onDrop={drop} onDragOver={(e) => e.dataTransfer.types.includes("text/ability") && e.preventDefault()}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            onNodesChange={onNodes}
            onConnect={(c: Connection) => wire(c.source, c.sourceHandle ?? OUT, c.target)}
            onConnectEnd={dropWire}
            isValidConnection={(c) => canLink(c.source, c.target)}
            onNodeClick={(_, n) => (linking ? canLink(linking.from, n.id) && wire(linking.from, linking.out, n.id) : pick(n.id))}
            onPaneClick={() => {
              setLinking(null);
              setPicked(null);
              setPanel(null);
              if (front === "edit") setFront("flow");
            }}
            minZoom={0.25}
            maxZoom={1.6}
            snapToGrid={snap}
            snapGrid={[16, 16]}
            panOnScroll={pan}
            connectionLineType={ConnectionLineType.Bezier}
            connectionRadius={34}
            connectOnClick={false}
            selectionKeyCode={null}
            multiSelectionKeyCode={null}
            deleteKeyCode={null}
            zoomOnDoubleClick={false}
            nodeDragThreshold={4}
            ariaLabelConfig={{ "node.a11yDescription.default": w.aria.node, "node.a11yDescription.keyboardDisabled": w.aria.node, "node.a11yDescription.ariaLiveMessage": () => w.aria.moved, "handle.ariaLabel": w.aria.port }}
          >
            <Background color="#6b6b6b" gap={16} size={1} />
          </ReactFlow>
          <svg className="st-defs" aria-hidden="true">
            <linearGradient id="st-gradient">
              <stop offset="0%" stopColor="#ae53ba" />
              <stop offset="100%" stopColor="#2a8af6" />
            </linearGradient>
          </svg>
          {wide && (
            <div className="st-bar" role="toolbar" aria-label={w.studio}>
              <button type="button" className="st-play st-play--add" onClick={fresh} aria-expanded={panel === "tray"}>
                <Glyph n="add" size={17} />
                {w.bar.add}
              </button>
              <hr />
              {tool("fit", w.bar.fit, fit)}
              {tool("out", w.bar.out, () => void rf.zoomOut())}
              <span>{zoom}%</span>
              {tool("in", w.bar.in, () => void rf.zoomIn())}
              <hr />
              {history}
              {tool("save", `${w.bar.save}: ${w.bar.saveOff}`, () => {}, true)}
              <button type="button" className="st-play" data-tour="test" onClick={test}>
                <Glyph n="play" size={17} solid />
                {w.bar.play}
              </button>
            </div>
          )}
          {linking && (
            <div className="st-linking" role="status">
              {w.link.pick}
              {edgeFrom(flow, linking.from, linking.out) && (
                <button
                  type="button"
                  onClick={() => {
                    change(link(flow, linking.from, linking.out, null));
                    setLinking(null);
                  }}
                >
                  {w.link.unlink}
                </button>
              )}
              <button type="button" onClick={() => setLinking(null)}>
                {w.link.cancel}
              </button>
            </div>
          )}
          {!wide && front === "flow" && !linking && (
            <div className="st-tools">
              <button type="button" className="st-play st-play--add" onClick={fresh}>
                <Glyph n="add" size={18} />
                {w.bar.add}
              </button>
              {history}
              {tool("fit", w.bar.fit, fit)}
              {tool("variables", w.rail.variables, toggle("variables"))}
            </div>
          )}
        </div>

        {wide ? (
          <aside className="st-right">
            <section className="st-edit" aria-label={w.edit.edit}>
              {editor}
            </section>
            {emulator}
          </aside>
        ) : (
          front !== "flow" && (
            <aside className="st-sheet">
              {front === "talk" ? (
                emulator
              ) : (
                <section className="st-edit" aria-label={w.edit.edit}>
                  <header>
                    <b>{w.edit.edit}</b>
                    <Mini n="close" label={w.edit.close} onClick={back} />
                  </header>
                  {editor}
                </section>
              )}
            </aside>
          )
        )}
        {dock}
      </div>
    </Desk.Provider>
  );
}
