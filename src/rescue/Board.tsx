import { useRef, useState } from "react";
import type { Lang } from "../lib/copy";
import { Sheet } from "../Sheet";
import type { RescueCopy } from "./copy";
import { EVERYONE, search } from "./people";
import type { Filter, Person, Status } from "./people";
import { Portrait } from "./Portrait";

const STATUS: (Status | null)[] = [null, "missing", "found"];

/** A busca de 2024, refeita com pessoas inventadas. Nada aqui é enviado nem guardado. */
export function Board({ c, lang }: { c: RescueCopy; lang: Lang }) {
  const [filter, setFilter] = useState<Filter>(EVERYONE);
  const [open, setOpen] = useState<Person | null>(null);
  const name = useRef<HTMLInputElement>(null);
  const list = search(filter);
  const set = (part: Partial<Filter>) => setFilter({ ...filter, ...part });
  const pick = (label: string, options: string[], value: number | null, onPick: (n: number | null) => void) => (
    <label>
      {label}
      <select value={value ?? ""} onChange={(e) => onPick(e.target.value === "" ? null : Number(e.target.value))}>
        <option value="">{c.any}</option>
        {options.map((o, i) => (
          <option key={o} value={i}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="board">
      <p className="board-fake">
        <b>{c.fake}</b> {c.fakeText}
      </p>
      <div className="board-in">
        <search className="board-find">
          <label className="board-name">
            {c.search}
            <input ref={name} type="search" value={filter.name} placeholder={c.searchHint} autoComplete="off" onChange={(e) => set({ name: e.target.value })} />
          </label>
          {pick(c.city, c.cities, filter.city, (city) => set({ city }))}
          {pick(c.age, c.ages, filter.age, (age) => set({ age }))}
          <div className="board-status" role="group" aria-label="Status">
            {STATUS.map((s) => (
              <button key={s} type="button" aria-pressed={filter.status === s} onClick={() => set({ status: s })}>
                {c.status[s ?? "all"]}
              </button>
            ))}
          </div>
        </search>
        <p className="board-count" role="status">
          {list.length ? c.shown(list.length) : c.empty}
        </p>
        {list.length === 0 && (
          <button
            type="button"
            className="board-clear"
            onClick={() => {
              setFilter(EVERYONE);
              name.current!.focus(); // o botão some, e o foco não pode sumir com ele
            }}
          >
            {c.clear}
          </button>
        )}
        <ul className="cards">
          {list.map((p) => (
            <li key={p.name}>
              <button type="button" onClick={() => setOpen(p)} aria-haspopup="dialog">
                <Portrait {...p.face} />
                <span className="card-text">
                  <Tag status={p.status} c={c} />
                  <b>{p.name}</b>
                  <span>
                    {c.years(p.age)}, {c.cities[p.city]}
                  </span>
                  <small>{c.updated(p[lang].when)}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {open && <Card p={open} c={c} lang={lang} onClose={() => setOpen(null)} />}
    </div>
  );
}

const Tag = ({ status, c }: { status: Status; c: RescueCopy }) => <span className={`tag tag--${status}`}>{c.tag[status]}</span>;

function Card({ p, c, lang, onClose }: { p: Person; c: RescueCopy; lang: Lang; onClose: () => void }) {
  const words = p[lang];
  return (
    <Sheet title={p.name} className="file" onClose={onClose}>
      {(close) => (
        <>
          <div className="file-who">
            <Portrait {...p.face} />
            <div>
              <Tag status={p.status} c={c} />
              <p>{c.years(p.age)}</p>
              <p>{c.cities[p.city]}</p>
              {words.shelter && (
                <p>
                  {c.shelter}: {words.shelter}
                </p>
              )}
              <small>{c.updated(words.when)}</small>
            </div>
          </div>
          <h3>{c.about(p.name)}</h3>
          <ul className="file-say">
            {words.say.map(([who, text]) => (
              <li key={text}>
                <b>{who || c.anonymous}</b>
                {text}
              </li>
            ))}
          </ul>
          <p className="file-closed">{c.closed}</p>
          <button type="button" className="file-close" onClick={close}>
            {c.close}
          </button>
        </>
      )}
    </Sheet>
  );
}
