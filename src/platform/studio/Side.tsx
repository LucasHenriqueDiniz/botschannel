import { useState } from "react";
import { Mini } from "./Editor.tsx";
import type { Flow, Var, VarType } from "./flow.ts";
import { faultOf, optionsOf, removeVar, setVar } from "./flow.ts";
import { ABILITY_ICON, CARD_ICON, Glyph } from "./icons.tsx";
import { cardText } from "./Nodes.tsx";
import type { TalkState } from "./talk.ts";
import type { Ability, Words } from "./words.ts";

export type Panel = "menu" | "flow" | "variables" | "tray" | "search" | "settings" | "user" | "help";
const GROUPS: Ability[][] = [["text", "image", "video", "file", "button"], ["single", "menu", "read"], ["wait"]];
const ALL = GROUPS.flat();

/** Painel que abre ao lado do trilho, ou sobe por cima do fluxo em tela estreita. */
export const Dock = ({ title, close, onClose, children }: { title: string; close: string; onClose: () => void; children: React.ReactNode }) => (
  <section className="st-dock" aria-label={title}>
    <header>
      <b>{title}</b>
      <Mini n="close" label={close} onClick={onClose} />
    </header>
    <div className="st-dock-body">{children}</div>
  </section>
);

export function Flows({ w, names, current, onOpen, onCreate, onBack }: { w: Words; names: string[]; current: number; onOpen: (i: number) => void; onCreate: () => void; onBack: () => void }) {
  return (
    <>
      <small className="st-hint">{w.project}</small>
      <div className="st-list">
        {names.map((n, i) => (
          <button key={i} type="button" aria-current={i === current || undefined} onClick={() => onOpen(i)}>
            <Glyph n="flow" size={18} />
            {n}
          </button>
        ))}
      </div>
      <hr />
      <div className="st-list">
        <button type="button" onClick={onCreate}>
          <Glyph n="add" size={18} />
          {w.create}
        </button>
        <button type="button" onClick={onBack}>
          <Glyph n="back" size={18} />
          {w.backToBots}
        </button>
      </div>
    </>
  );
}

/** Tudo o que um bloco sabe fazer, nos grupos de 2024. */
export function Tray({ w, wide, onPick }: { w: Words; wide: boolean; onPick: (a: Ability) => void }) {
  return (
    <>
      {wide && <small className="st-hint">{w.tray.drag}</small>}
      {GROUPS.map((group, g) => (
        <div key={g} className="st-group">
          <h3>{w.tray.groups[g]}</h3>
          <div>
            {group.map((a) => (
              <button
                key={a}
                type="button"
                className={`st-ability st-ability--${a}`}
                title={w.abilities[a].hint}
                draggable={wide}
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/ability", a);
                  e.dataTransfer.effectAllowed = "copy";
                }}
                onClick={() => onPick(a)}
              >
                <Glyph n={ABILITY_ICON[a]} size={18} />
                <span>
                  {w.abilities[a].name}
                  {!wide && <small>{w.abilities[a].hint}</small>}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

const BLANK: Var = { name: "", type: "string", description: "", start: "" };
type VarsProps = {
  w: Words;
  flow: Flow;
  talk: TalkState;
  /** Já abre no formulário, para guardar a resposta de um card. */
  fresh: boolean;
  onChange: (f: Flow) => void;
  onMade: (name: string) => void;
};
export function Variables({ w, flow, talk, fresh, onChange, onMade }: VarsProps) {
  const v = w.vars;
  const [draft, setDraft] = useState<{ old?: string; v: Var } | null>(fresh ? { v: BLANK } : null);
  const [tried, setTried] = useState(false);
  const [copied, setCopied] = useState("");
  const open = (d: typeof draft) => {
    setTried(false);
    setDraft(d);
  };

  if (draft) {
    const { old, v: x } = draft;
    const set = (p: Partial<Var>) => setDraft({ old, v: { ...x, ...p } });
    const clean = { ...x, name: x.name.trim(), start: x.start.trim() };
    const fault = faultOf(flow, clean, old);
    return (
      <form
        className="st-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (fault) return setTried(true);
          onChange(setVar(flow, clean, old));
          if (old === undefined) onMade(clean.name);
          setDraft(null);
        }}
      >
        <h3>{old === undefined ? v.fresh : v.change}</h3>
        <label className="st-field">
          <span>{v.name}</span>
          <input value={x.name} maxLength={30} disabled={x.linked} autoFocus autoCapitalize="none" onChange={(e) => set({ name: e.target.value })} />
        </label>
        <label className="st-field">
          <span>{v.type}</span>
          <select value={x.type} disabled={x.linked} onChange={(e) => set({ type: e.target.value as VarType, start: "" })}>
            {(["string", "number", "boolean"] as VarType[]).map((t) => (
              <option key={t} value={t}>
                {v.types[t]}
              </option>
            ))}
          </select>
        </label>
        <label className="st-field">
          <span>{v.description}</span>
          <input value={x.description} maxLength={80} onChange={(e) => set({ description: e.target.value })} />
        </label>
        <label className="st-field">
          <span>{v.start}</span>
          {x.type === "boolean" ? (
            <select value={x.start} onChange={(e) => set({ start: e.target.value })}>
              <option value="">{v.none}</option>
              <option value="true">{v.yes}</option>
              <option value="false">{v.no}</option>
            </select>
          ) : (
            <input value={x.start} maxLength={60} disabled={x.linked} inputMode={x.type === "number" ? "decimal" : undefined} onChange={(e) => set({ start: e.target.value })} />
          )}
        </label>
        {tried && fault && <small role="alert">{v.fault[fault]}</small>}
        <footer className="st-tools-row">
          <button type="button" onClick={() => open(null)}>
            {w.link.cancel}
          </button>
          {old !== undefined && (
            <button
              type="button"
              className="st-danger"
              onClick={() => {
                onChange(removeVar(flow, old));
                open(null);
              }}
            >
              {w.edit.delete}
            </button>
          )}
          <button type="submit" className="st-go">
            {old === undefined ? v.create : v.update}
          </button>
        </footer>
      </form>
    );
  }
  const copy = (name: string) => {
    // Sem permissão para copiar, o nome continua à vista para digitar.
    navigator.clipboard?.writeText(`{{${name}}}`).then(() => setCopied(name), () => {});
  };
  return (
    <>
      {flow.vars.length === 0 && <p className="st-hint">{v.empty}</p>}
      <ul className="st-vars">
        {flow.vars.map((x) => {
          const value = talk.vars[x.name];
          return (
            <li key={x.name} title={x.description || undefined}>
              <span>{x.name}</span>
              <code className={value ? "on" : ""}>{value || x.start || v.unset}</code>
              <Mini n={copied === x.name ? "save" : "copy"} label={`${copied === x.name ? v.copied : v.copy}: ${x.name}`} onClick={() => copy(x.name)} />
              <Mini n="edit" label={`${v.change}: ${x.name}`} onClick={() => open({ old: x.name, v: x })} />
            </li>
          );
        })}
      </ul>
      <button type="button" className="st-more" onClick={() => open({ v: BLANK })}>
        <Glyph n="add" size={15} />
        {v.fresh}
      </button>
    </>
  );
}

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function Search({ w, flow, onBlock, onAbility }: { w: Words; flow: Flow; onBlock: (id: string) => void; onAbility: (a: Ability) => void }) {
  const [text, setText] = useState("");
  const q = plain(text.trim());
  const blocks = flow.blocks.filter((b) => b.kind === "block" && plain([b.title, b.description, ...b.cards.flatMap((c) => [cardText(c, w), ...optionsOf(c).map((o) => o.text)])].join(" ")).includes(q));
  const abilities = ALL.filter((a) => q && plain(w.abilities[a].name + w.abilities[a].hint).includes(q));
  return (
    <>
      <input className="st-search" type="search" autoFocus value={text} placeholder={w.search.hint} aria-label={w.search.hint} onChange={(e) => setText(e.target.value)} />
      <div className="st-list">
        {blocks.map((b) => (
          <button key={b.id} type="button" onClick={() => onBlock(b.id)}>
            <Glyph n={b.cards[0] ? CARD_ICON[b.cards[0].type] : "add"} size={18} />
            <span>
              {b.title} <small>{w.search.block}</small>
            </span>
          </button>
        ))}
        {abilities.map((a) => (
          <button key={a} type="button" onClick={() => onAbility(a)}>
            <Glyph n={ABILITY_ICON[a]} size={18} />
            <span>
              {w.abilities[a].name}
              <small>{w.abilities[a].hint}</small>
            </span>
          </button>
        ))}
        {!blocks.length && !abilities.length && <p className="st-hint">{w.search.none}</p>}
      </div>
    </>
  );
}

export const Settings = ({ w, flow, onChange }: { w: Words; flow: Flow; onChange: (f: Flow, tag?: string) => void }) => (
  <div className="st-form">
    <label className="st-field">
      <span>{w.settings.name}</span>
      <input value={flow.name} maxLength={50} onChange={(e) => onChange({ ...flow, name: e.target.value }, "name")} />
    </label>
    <h3>{w.vars.title}</h3>
    {!flow.vars.length && <p className="st-hint">{w.settings.none}</p>}
    <ul className="st-vars">
      {flow.vars.map((v) => (
        <li key={v.name}>
          <span>{v.name}</span>
          <code className="st-type">{w.vars.types[v.type]}</code>
        </li>
      ))}
    </ul>
  </div>
);
