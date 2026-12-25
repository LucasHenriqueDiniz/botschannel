import { useLayoutEffect, useRef } from "react";
import type { Block, Card, Flow, MediaKind } from "./flow.ts";
import { addOption, canLink, edgeFrom, link, MOST_OPTIONS, moveCard, optionsOf, OUT, patchBlock, patchCard, patchOption, removeCard, removeOption, START } from "./flow.ts";
import { CARD_ICON, Glyph } from "./icons.tsx";
import type { Words } from "./words.ts";

/** Imagens, vídeo e arquivo que já vêm com a demonstração. */
export const EXAMPLES: Record<MediaKind, string[]> = { image: ["/demo/banho.svg", "/demo/pizza.svg", "/demo/medidas.svg"], video: ["/demo/robo.mp4"], file: ["/demo/medidas.pdf"] };
/** Só abre endereço da web ou da própria demonstração. */
export const safeUrl = (url: string) => /^(https:\/\/[^\s]+|\/[\w./-]+)$/.test(url);

type Props = {
  w: Words;
  flow: Flow;
  block: Block;
  /** `tag` junta o que é digitado em seguida num só desfazer. */
  onChange: (f: Flow, tag?: string) => void;
  onAddCard: () => void;
  onNewVar: (card: string) => void;
  /** Cria um bloco vazio já ligado nesta saída. */
  onNewBlock: (out: string) => void;
  onDuplicate: () => void;
  onDisconnect: () => void;
  onDelete: () => void;
};

export function Editor({ w, flow, block, onChange, onAddCard, onNewVar, onNewBlock, onDuplicate, onDisconnect, onDelete }: Props) {
  const e = w.edit;
  const rest = { w, flow, block, onChange, onNewVar, onNewBlock };
  return (
    <div className="st-form">
      <input className="st-title" value={block.title} maxLength={40} aria-label={e.title} placeholder={e.title} onChange={(x) => onChange(patchBlock(flow, block.id, { title: x.target.value }), `title-${block.id}`)} />
      <Area className="st-about" value={block.description} label={e.description} placeholder={e.description} onText={(description) => onChange(patchBlock(flow, block.id, { description }), `about-${block.id}`)} />
      {block.cards.map((c, i) => (
        <section key={c.id} className={`st-card st-card--${c.type}`} aria-label={w.cards[c.type]}>
          <header>
            <Glyph n={CARD_ICON[c.type]} size={17} />
            <b>{w.cards[c.type]}</b>
            <Mini n="up" label={`${e.up}: ${w.cards[c.type]}`} off={i === 0} onClick={() => onChange(moveCard(flow, block.id, c.id, -1))} />
            <Mini n="down" label={`${e.down}: ${w.cards[c.type]}`} off={i === block.cards.length - 1} onClick={() => onChange(moveCard(flow, block.id, c.id, 1))} />
            <Mini n="trash" label={`${e.remove}: ${w.cards[c.type]}`} onClick={() => onChange(removeCard(flow, block.id, c.id))} />
          </header>
          <Fields card={c} {...rest} />
        </section>
      ))}
      <button type="button" className="st-add st-add--big" onClick={onAddCard}>
        <Glyph n="add" size={16} />
        {e.addCard}
      </button>
      <label className="st-line">
        <span>{e.after}</span>
        <Goes out={OUT} none={e.nowhere} {...rest} />
      </label>
      <footer className="st-tools-row">
        <button type="button" onClick={onDuplicate}>
          <Glyph n="copy" size={17} />
          {e.duplicate}
        </button>
        <button type="button" onClick={onDisconnect}>
          <Glyph n="unlink" size={17} />
          {e.disconnect}
        </button>
        <button type="button" className="st-danger" onClick={onDelete}>
          <Glyph n="trash" size={17} />
          {e.delete}
        </button>
      </footer>
    </div>
  );
}

type Part = Pick<Props, "w" | "flow" | "block" | "onChange" | "onNewVar" | "onNewBlock">;

function Fields({ card: c, ...rest }: Part & { card: Card }) {
  const { w, flow, block, onChange, onNewVar } = rest;
  const e = w.edit;
  const patch = (p: object, tag?: string) => onChange(patchCard(flow, block.id, c.id, p), tag && `${tag}-${c.id}`);
  /** Campo de texto que aceita {{variável}}. */
  const area = (key: string, label: string, value: string, bare = false) => <Area key={key} label={label} bare={bare} value={value} vars={flow.vars.map((v) => v.name)} insert={e.insert} onText={(t) => patch({ [key]: t }, key)} />;
  const line = (key: string, label: string, value: string, fault?: string) => (
    <label className="st-field" key={key}>
      <span>{label}</span>
      <input value={value} maxLength={200} aria-invalid={!!fault} onChange={(x) => patch({ [key]: x.target.value }, key)} />
      {fault && <small role="status">{fault}</small>}
    </label>
  );
  const save = (value: string) => (
    <label className="st-line">
      <span>{e.save}</span>
      <select value={value} onChange={(x) => (x.target.value === "+" ? onNewVar(c.id) : patch({ save: x.target.value }))}>
        <option value="">{e.dontSave}</option>
        {flow.vars.map((v) => (
          <option key={v.name}>{v.name}</option>
        ))}
        <option value="+">{e.newVar}</option>
      </select>
    </label>
  );
  const options = (
    <fieldset className="st-options">
      <legend>{e.options}</legend>
      {optionsOf(c).map((o, i) => (
        <div key={o.id}>
          <input value={o.text} maxLength={60} aria-label={`${e.option} ${i + 1}`} onChange={(x) => onChange(patchOption(flow, block.id, c.id, o.id, x.target.value), `option-${o.id}`)} />
          <Goes out={o.id} none={e.follow} label={`${o.text}: ${e.goes}`} {...rest} />
          <Mini n="close" label={`${e.remove}: ${o.text}`} onClick={() => onChange(removeOption(flow, block.id, c.id, o.id))} />
        </div>
      ))}
      {optionsOf(c).length < MOST_OPTIONS && (
        <button type="button" className="st-more" onClick={() => onChange(addOption(flow, block.id, c.id, `${w.fresh.option} ${optionsOf(c).length + 1}`))}>
          <Glyph n="add" size={15} />
          {e.addOption}
        </button>
      )}
    </fieldset>
  );

  switch (c.type) {
    case "message":
      return area("message", e.message, c.message, true);
    case "singleChoice":
      return [area("message", e.question, c.message), <div key="o">{options}{save(c.save)}</div>];
    case "menu":
      return [area("title", e.menuTitle, c.title), area("description", e.menuText, c.description), line("footer", e.footer, c.footer), line("button", e.button, c.button), <div key="o">{options}{save(c.save)}</div>];
    case "capture":
      return [area("message", e.question, c.message), <div key="s">{save(c.save)}</div>];
    case "link":
      return [line("text", e.linkText, c.text), line("url", e.url, c.url, safeUrl(c.url) ? undefined : e.badUrl)];
    case "wait":
      return (
        <label className="st-field">
          <span>
            {e.seconds}: <b>{c.seconds}</b>
          </span>
          <input type="range" min="1" max="10" value={c.seconds} onChange={(x) => patch({ seconds: Number(x.target.value) }, "seconds")} />
        </label>
      );
    case "media":
      return (
        <>
          <div className="st-kinds" role="group" aria-label={e.kind}>
            {(["image", "video", "file"] as MediaKind[]).map((k) => (
              <button key={k} type="button" aria-pressed={c.kind === k} onClick={() => c.kind !== k && patch({ kind: k, src: EXAMPLES[k][0] })}>
                {e.kinds[k]}
              </button>
            ))}
          </div>
          {c.kind === "image" && (
            <div className="st-examples" role="group" aria-label={e.examples}>
              {EXAMPLES.image.map((src, i) => (
                <button key={src} type="button" aria-pressed={c.src === src} aria-label={`${e.examples} ${i + 1}`} onClick={() => patch({ src })}>
                  <img src={src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
          {area("message", c.kind === "file" ? e.fileName : e.caption, c.message)}
          {line("src", e.url, c.src, safeUrl(c.src) ? undefined : e.badUrl)}
        </>
      );
  }
}

/** Para onde a saída leva. Faz o mesmo que arrastar o fio, mas só com toque ou teclado. */
function Goes({ out, none, label, w, flow, block, onChange, onNewBlock }: Part & { out: string; none: string; label?: string }) {
  const to = edgeFrom(flow, block.id, out)?.to ?? "";
  return (
    <select className={`st-goes ${to ? "" : "st-goes--none"}`} aria-label={label} value={to} onChange={(x) => (x.target.value === "+" ? onNewBlock(out) : onChange(link(flow, block.id, out, x.target.value || null)))}>
      <option value="">{none}</option>
      {flow.blocks
        .filter((b) => canLink(block.id, b.id) && b.id !== START)
        .map((b) => (
          <option key={b.id} value={b.id}>
            → {b.title || "…"}
          </option>
        ))}
      <option value="+">{w.edit.newBlock}</option>
    </select>
  );
}

export const Mini = ({ n, label, off, onClick }: { n: React.ComponentProps<typeof Glyph>["n"]; label: string; off?: boolean; onClick: () => void }) => (
  <button type="button" className="st-mini" aria-label={label} title={label} disabled={off} onClick={onClick}>
    <Glyph n={n} size={16} />
  </button>
);

type AreaProps = { value: string; label: string; onText: (t: string) => void; vars?: string[]; insert?: string; bare?: boolean; placeholder?: string; className?: string };
/** Texto que cresce com o que se escreve. O (x) no canto põe uma variável onde está o cursor. */
function Area({ value, label, onText, vars = [], insert, bare, placeholder, className = "" }: AreaProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    el.style.height = "0";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [value]);
  const put = (name: string) => {
    const { selectionStart: a, selectionEnd: z } = ref.current!;
    onText(`${value.slice(0, a)}{{${name}}}${value.slice(z)}`);
  };
  const field = <textarea ref={ref} rows={1} value={value} maxLength={400} aria-label={label} placeholder={placeholder} onChange={(x) => onText(x.target.value)} />;
  if (placeholder) return <div className={className}>{field}</div>;
  return (
    <div className="st-field">
      {!bare && <span aria-hidden="true">{label}</span>}
      <div className="st-area">
        {field}
        {vars.length > 0 && (
          <select className="st-insert" value="" aria-label={`${insert}: ${label}`} title={insert} onChange={(x) => put(x.target.value)}>
            <option value="" hidden />
            {vars.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
}
