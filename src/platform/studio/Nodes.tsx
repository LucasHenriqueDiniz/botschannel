import type { EdgeProps, NodeProps } from "@xyflow/react";
import { BaseEdge, EdgeLabelRenderer, getBezierPath, Handle, Position, useNodeConnections, useUpdateNodeInternals } from "@xyflow/react";
import { createContext, memo, useContext, useEffect } from "react";
import type { Card, Flow } from "./flow.ts";
import { blockOf, edgeFrom, optionsOf, OUT, outsOf, START } from "./flow.ts";
import { CARD_ICON, Glyph } from "./icons.tsx";
import type { Words } from "./words.ts";

export type Loose = { from: string; out: string };
/** O que os blocos precisam saber da mesa de trabalho. */
type DeskValue = {
  w: Words;
  flow: Flow;
  linking: Loose | null;
  here: { block: string; card?: string } | null;
  trail: string[];
  onPort: (l: Loose) => void;
  onCut: (l: Loose) => void;
  onAddCard: (block: string) => void;
};
export const Desk = createContext<DeskValue>(null!);

/** Por onde o fio chega: por cima, ou pelo lado quando ele vem da coluna anterior. A porta lateral só aparece em uso. */
function Doors() {
  const side = useNodeConnections({ handleType: "target", handleId: "side" }).length > 0;
  const top = useNodeConnections({ handleType: "target", handleId: "top" }).length > 0;
  return (
    <>
      <Handle type="target" position={Position.Top} id="top" className={`st-in ${side && !top ? "st-in--idle" : ""}`} />
      <Handle type="target" position={Position.Left} id="side" className={`st-in st-in--side ${side ? "" : "st-in--idle"}`} />
    </>
  );
}

/** Bolinha de onde sai o fio: arraste até o destino, ou toque nela e depois nele. */
function Port({ block, out, name, side }: { block: string; out: string; name: string; side: Position }) {
  const { w, flow, linking, onPort } = useContext(Desk);
  const on = linking?.from === block && linking.out === out;
  return (
    <Handle type="source" id={out} position={side} className={`st-port ${edgeFrom(flow, block, out) ? "st-port--linked" : ""} ${on ? "st-port--on" : ""}`}>
      <button
        type="button"
        aria-label={`${w.link.port} ${name}`}
        aria-pressed={on}
        onClick={(e) => {
          e.stopPropagation();
          onPort({ from: block, out });
        }}
      />
    </Handle>
  );
}

export const cardText = (c: Card, w: Words): string => {
  switch (c.type) {
    case "message":
    case "singleChoice":
    case "capture":
      return c.message;
    case "menu":
      return c.title;
    case "link":
      return c.text || c.url;
    case "media":
      return c.message || w.edit.kinds[c.kind];
    case "wait":
      return `${c.seconds} s`;
  }
};

const StartNode = memo(({ id }: NodeProps) => {
  const { here } = useContext(Desk);
  return (
    <div className={`st-pill st-pill--start ${here?.block === id ? "st-here" : ""}`}>
      START
      <Port block={id} out={OUT} name="START" side={Position.Bottom} />
    </div>
  );
});
const EndNode = memo(({ id }: NodeProps) => {
  const { here } = useContext(Desk);
  return (
    <div className={`st-pill st-pill--end ${here?.block === id ? "st-here" : ""}`}>
      <Doors />
      END
    </div>
  );
});

const BlockNode = memo(({ id, selected }: NodeProps) => {
  const { w, flow, here, onAddCard } = useContext(Desk);
  const b = blockOf(flow, id);
  const update = useUpdateNodeInternals();
  const outs = b ? outsOf(b).join() : "";
  // Opção nova ou tirada: os fios procuram a bolinha no lugar novo.
  useEffect(() => update(id), [id, outs, update]);
  if (!b) return null;
  const mine = here?.block === id;
  const first = edgeFrom(flow, START, OUT)?.to === id;
  return (
    <div data-tour={first ? "block" : undefined} className={`st-block ${selected ? "st-block--picked" : ""} ${mine ? "st-here" : ""}`}>
      <Doors />
      <b className="st-block-title">{b.title}</b>
      {b.cards.map((c) => (
        <div key={c.id} className={`st-row st-row--${c.type} ${mine && here.card === c.id ? "st-row--here" : ""}`}>
          <span className="st-row-main">
            <Glyph n={CARD_ICON[c.type]} size={17} />
            <span>{cardText(c, w)}</span>
            {c.type === "capture" && c.save && <code>{c.save}</code>}
          </span>
          {optionsOf(c).map((o) => (
            <span key={o.id} className="st-option">
              <span>{o.text}</span>
              <Port block={id} out={o.id} name={`${w.edit.option} ${o.text}`} side={Position.Right} />
            </span>
          ))}
        </div>
      ))}
      <button
        type="button"
        className="st-add nodrag"
        onClick={(e) => {
          e.stopPropagation();
          onAddCard(id);
        }}
      >
        <Glyph n="add" size={15} />
        {w.edit.addCard}
      </button>
      <Port block={id} out={OUT} name={b.title} side={Position.Bottom} />
    </div>
  );
});

function Wire({ id, source, sourceHandleId, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition }: EdgeProps) {
  const { w, flow, trail, onCut } = useContext(Desk);
  // Um fio reto não tem largura, e o degradê sumiria: por isso o centésimo.
  const [path, x, y] = getBezierPath({ sourceX: sourceX + 0.01, sourceY, sourcePosition, targetX, targetY, targetPosition });
  const out = sourceHandleId ?? OUT;
  const b = blockOf(flow, source);
  const name = b?.cards.flatMap(optionsOf).find((o) => o.id === out)?.text ?? b?.title;
  return (
    <>
      <BaseEdge id={id} path={path} className={trail.includes(id) ? "st-wire st-wire--lit" : "st-wire"} />
      <EdgeLabelRenderer>
        <button type="button" className="st-cut nodrag nopan" style={{ transform: `translate(-50%, -50%) translate(${x}px, ${y}px)` }} aria-label={`${w.link.cut} ${name}`} onClick={() => onCut({ from: source, out })}>
          <Glyph n="close" size={11} />
        </button>
      </EdgeLabelRenderer>
    </>
  );
}

export const nodeTypes = { start: StartNode, end: EndNode, block: BlockNode };
export const edgeTypes = { wire: Wire };
