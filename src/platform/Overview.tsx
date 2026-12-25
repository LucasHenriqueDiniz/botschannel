import { useState } from "react";
import type { Copy } from "../lib/copy";
import type { Ch } from "../lib/flow";
import { CHANNELS } from "../lib/flow";
import { Robot } from "../Robot";
import type { Status } from "./data";
import { CHS, STATUS, TONE, WEEK } from "./data";

type Props = {
  c: Copy;
  count: Record<Status, number>;
  /** Mensagens trocadas nesta visita, somadas ao dia de hoje. */
  sent: number[];
  /** Quais bots estão ligados. */
  on: boolean[];
  /** Aplicativos ligados em Configurações. Desligado, some do gráfico. */
  linked?: boolean[];
  /** No site, os quadros são links para a plataforma. Dentro dela, trocam de tela. */
  onStatus?: (s: Status) => void;
  onBots?: () => void;
};

const Hit = ({ href, go, ...rest }: { href: string; go?: () => void; className: string; children: React.ReactNode }) => (go ? <button type="button" onClick={go} {...rest} /> : <a href={href} {...rest} />);

const ALL = [true, true, true];

export function Overview({ c, count, sent, on, linked = ALL, onStatus, onBots }: Props) {
  const p = c.panel;
  return (
    <div className="overview">
      <div className="tiles" data-tour="tiles">
        {STATUS.map((s) => (
          <Hit key={s} className={`tile tile--${s}`} href="/plataforma#chats" go={onStatus && (() => onStatus(s))}>
            <span>{p.status[s]}</span>
            <strong>{count[s]}</strong>
            <small>{p.open} ›</small>
          </Hit>
        ))}
      </div>
      <Week c={c} sent={sent} linked={linked} />
      <div className="card bots-card">
        <h3>{p.botsOn}</h3>
        <p className="big">
          {on.filter(Boolean).length} {p.of} {on.length}
        </p>
        <div className="bots-row" aria-hidden="true">
          {on.map((b, i) => (
            <span key={i} className={b ? "on" : ""}>
              <Robot asleep={!b} />
              <b>{p.bots[i]}</b>
            </span>
          ))}
        </div>
        <Hit className="act" href="/plataforma#bots" go={onBots}>
          {p.manage}
        </Hit>
      </div>
    </div>
  );
}

export const Sample = ({ c }: { c: Copy }) => (
  <span className="sample">
    <b>{c.panel.tag}</b> <span>{c.panel.tagText}</span>
  </span>
);

export const Dot = ({ ch }: { ch: Ch }) => <i className="dot" style={{ background: TONE[ch] }} />;

function Week({ c, sent, linked }: { c: Copy; sent: number[]; linked: boolean[] }) {
  const p = c.panel;
  const [picked, setPicked] = useState(ALL);
  const apps = picked.map((v, i) => v && linked[i]);
  const [day, setDay] = useState<number | null>(null);
  const value = (ch: Ch, d: number) => WEEK[ch][d] + (d === 6 ? sent[ch] : 0);
  const total = (d: number) => CHS.reduce<number>((n, ch) => n + (apps[ch] ? value(ch, d) : 0), 0);
  const top = Math.max(1, ...p.days.map((_, d) => total(d)));

  return (
    <div className="card week">
      <div className="week-top">
        <h3>{p.chart}</h3>
        <div className="week-apps">
          {CHS.map((ch) => (
            <button key={ch} type="button" className="chip" aria-pressed={apps[ch]} disabled={!linked[ch]} onClick={() => setPicked((a) => a.map((v, i) => (i === ch ? !v : v)))}>
              <Dot ch={ch} />
              {CHANNELS[ch].name}
              {!linked[ch] && <small>{p.unlinked}</small>}
            </button>
          ))}
        </div>
      </div>
      <div className="bars" onPointerLeave={() => setDay(null)}>
        {p.days.map((name, d) => (
          <button key={d} type="button" className="day" aria-label={`${name}: ${total(d)}`} onPointerEnter={(e) => e.pointerType === "mouse" && setDay(d)} onFocus={() => setDay(d)} onBlur={() => setDay(null)} onClick={() => setDay(d)}>
            <span className="bar-plot">
              <b>{total(d) || ""}</b>
              <span className="stack" style={{ height: `${(total(d) / top) * 82}%` }}>
                {([2, 1, 0] as Ch[]).filter((ch) => apps[ch]).map((ch) => (
                  <i key={ch} style={{ flexGrow: value(ch, d), background: TONE[ch] }} />
                ))}
              </span>
            </span>
            <span>{name}</span>
            {day === d && total(d) > 0 && (
              <span className={`tip ${d < 2 ? "tip--left" : d > 4 ? "tip--right" : ""}`}>
                {CHS.filter((ch) => apps[ch]).map((ch) => (
                  <span key={ch}>
                    <i style={{ background: TONE[ch] }} />
                    <b>{value(ch, d)}</b> {CHANNELS[ch].name}
                  </span>
                ))}
              </span>
            )}
          </button>
        ))}
        {!apps.some(Boolean) && <p className="bars-none">{p.none}</p>}
      </div>
      <p className="week-hint">{p.chartHint}</p>
      <div className="only-reader">
        <table>
          <caption>{p.chart}</caption>
          <thead>
            <tr>
              <th>{p.day}</th>
              {CHS.filter((ch) => linked[ch]).map((ch) => (
                <th key={ch}>{CHANNELS[ch].name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {p.days.map((name, d) => (
              <tr key={d}>
                <th>{name}</th>
                {CHS.filter((ch) => linked[ch]).map((ch) => (
                  <td key={ch}>{value(ch, d)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
