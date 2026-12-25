import { useId } from "react";
import { Line } from "../Icon";
import { Langs } from "../Langs";
import type { Copy, Lang } from "../lib/copy";
import { CHANNELS } from "../lib/flow";
import { Robot } from "../Robot";
import type { Company } from "./company.ts";
import { clock, dayParts, fillOpens, HALVES } from "./company.ts";
import type { PlatformCopy } from "./copy";
import type { Bot } from "./data";
import { CHS, TONE } from "./data";
import { Barred, Face, SIGN, SwitchRow } from "./parts";
import type { Staff } from "./staff.ts";
import { can, memberOf, NAME, patchMember, TONES } from "./staff.ts";
import { LiveField } from "./TeamScreen";

/** O que avisar. */
export type Alerts = { fresh: boolean; answer: boolean; sound: boolean };

type Props = {
  c: Copy;
  p: PlatformCopy;
  lang: Lang;
  onLang: (l: Lang) => void;
  staff: Staff;
  onStaff: (s: Staff) => void;
  company: Company;
  /** A mensagem fora do horário que está valendo, como escrita no fluxo. */
  away: string;
  /** A hora de abrir por extenso, no idioma do fluxo. */
  hour: string;
  /** O robô "Fora do horário" está ligado? */
  awayOn: boolean;
  onCompany: (c: Company) => void;
  apps: boolean[];
  bots: Bot[];
  onApps: (apps: boolean[]) => void;
  alerts: Alerts;
  onAlerts: (a: Alerts) => void;
  onTest: () => void;
};

export function Config({ c, p, lang, onLang, staff, onStaff, company, away, hour, awayOn, onCompany, apps, bots, onApps, alerts, onAlerts, onTest }: Props) {
  const t = p.config;
  const me = memberOf(staff, staff.me)!;
  const locked = !can(staff, "company");
  const id = useId();
  return (
    <div className="config">
      <section className="card config-me">
        <h3>{t.profile}</h3>
        <div className="config-face">
          <Face name={me.name} tone={me.tone} size={84} />
          <LiveField label={p.staff.name} value={me.name} max={NAME.max} onChange={(name) => onStaff(patchMember(staff, me.id, { name }))} />
        </div>
        <div className="field" role="group" aria-labelledby={`${id}c`}>
          <span id={`${id}c`}>{t.color}</span>
          <div className="tones">
            {TONES.map((tone, i) => (
              <button key={tone} type="button" aria-label={`${t.color} ${i + 1}`} aria-pressed={tone === me.tone} style={{ background: tone }} onClick={() => onStaff(patchMember(staff, me.id, { tone }))}>
                {tone === me.tone && <Line d={SIGN.done} />}
              </button>
            ))}
          </div>
        </div>
        <div className="field config-lang">
          <span>{t.language}</span>
          <Langs lang={lang} label={c.langLabel} onLang={onLang} />
        </div>
      </section>

      <section className="card config-company">
        <h3>{t.company}</h3>
        <Barred p={p} staff={staff} perms={["company"]} />
        <div className="config-row">
          <LiveField label={t.companyName} value={company.name ?? p.company} max={NAME.max} disabled={locked} onChange={(name) => onCompany({ ...company, name: name === p.company ? undefined : name })} />
          <div className="config-hours" data-tour="hours">
            {(["opens", "closes"] as const).map((k) => (
              <label key={k} className="field">
                <span>{t[k]}</span>
                {/* O campo de hora do navegador segue o idioma dele, e não o da tela. */}
                <span className="pick">
                  <select value={company[k]} disabled={locked} onChange={(e) => onCompany({ ...company, [k]: e.target.value })}>
                    {HALVES.map((h) => (
                      <option key={h} value={h}>
                        {lang === "pt" ? h : clock(lang, h)}
                      </option>
                    ))}
                  </select>
                </span>
              </label>
            ))}
          </div>
        </div>
        <Day p={p} lang={lang} company={company} awake={awayOn} />
        <div className="config-away">
          <label className="field">
            <span>{t.away}</span>
            <textarea rows={3} maxLength={240} value={away} disabled={locked} onChange={(e) => onCompany({ ...company, away: e.target.value })} />
            <small>{t.awayHint}</small>
          </label>
          <div className={`config-say ${awayOn ? "on" : ""}`}>
            <Robot asleep={!awayOn} />
            <p className="bubble bubble--bot">{fillOpens(away, hour) || "…"}</p>
          </div>
        </div>
        {!awayOn && <p className="config-note">{t.botOff}</p>}
      </section>

      <section className="card config-apps">
        <h3>{t.apps}</h3>
        <p>{t.appsHint}</p>
        <Barred p={p} staff={staff} perms={["company"]} />
        {CHS.map((ch) => (
          <SwitchRow
            key={ch}
            on={apps[ch]}
            label={CHANNELS[ch].name}
            hint={t.uses(bots.filter((b) => b.apps[ch]).length)}
            disabled={locked}
            onChange={(on) => onApps(apps.map((v, i) => (i === ch ? on : v)))}
            sign={<span className="perm-sign" style={{ "--tone": TONE[ch] } as React.CSSProperties}><Line d={SIGN.chats} /></span>}
          />
        ))}
      </section>

      <section className="card config-alerts">
        <h3>{t.alerts}</h3>
        {(["fresh", "answer", "sound"] as const).map((k) => (
          <SwitchRow key={k} on={alerts[k]} label={t[k]} onChange={(on) => onAlerts({ ...alerts, [k]: on })} />
        ))}
        <button type="button" className="act" onClick={onTest}>
          {t.test}
        </button>
      </section>
    </div>
  );
}

/** O dia da empresa: de sol, a equipe; de lua, o robô. */
function Day({ p, lang, company, awake }: { p: PlatformCopy; lang: Lang; company: Company; awake: boolean }) {
  const t = p.config;
  const parts = dayParts(company);
  const never = parts.length === 1;
  const wide = (open: boolean) => parts.filter((x) => x.open === open).reduce((a, b) => (b.to - b.from > a.to - a.from ? b : a), { from: 0, to: 0 });
  const team = wide(true);
  const night = wide(false);
  const at = (x: { from: number; to: number }) => ({ left: `${((x.from + x.to) / 2) * 100}%` });
  const roomy = (x: { from: number; to: number }) => x.to - x.from > 0.2;
  const [open] = parts.filter((x) => x.open);
  // Virando a noite, o dia são as duas pontas: tapa-se o meio.
  const split = parts.filter((x) => x.open).length > 1;
  return (
    <div className="daybar" role="img" aria-label={never ? t.dayNever : t.dayLabel(`${clock(lang, company.opens)} ${t.and} ${clock(lang, company.closes)}`)}>
      <div className={`daybar-sky ${split ? "daybar-sky--day" : ""}`}>
        <Street night={!split} />
      </div>
      {!never && (
        <div className={`daybar-sky ${split ? "" : "daybar-sky--day"}`} style={{ clipPath: split ? `inset(0 ${(1 - night.to) * 100}% 0 ${night.from * 100}%)` : `inset(0 ${(1 - open.to) * 100}% 0 ${open.from * 100}%)` }}>
          <Street night={split} />
        </div>
      )}
      {!never && (
        <span className="daybar-who" style={at(team)}>
          <i className="daybar-sun" />
          {roomy(team) && <b>{t.team}</b>}
        </span>
      )}
      <span className="daybar-who daybar-who--bot" style={at(night)}>
        <Robot asleep={!awake} />
        {roomy(night) && <b>{t.bot}</b>}
      </span>
      <span className="daybar-hours" aria-hidden="true">
        {[0, 6, 12, 18, 24].map((h) => (
          <small key={h}>{lang === "pt" ? `${h}h` : clock(lang, `${h % 24}:00`)}</small>
        ))}
      </span>
    </div>
  );
}

/** As três lojas da galeria, abertas de dia e apagadas de noite. Os dois desenhos se encaixam no corte. */
function Street({ night }: { night: boolean }) {
  const id = night ? "street-night" : "street-day";
  const ink = night ? "#0a1226" : "#1e191b";
  const shop = (x: number, wall: string, cloth: string, sign: React.ReactNode) => (
    <g transform={`translate(${x} 0)`}>
      <path d="M4 60V20h78v40z" fill={night ? "#22365f" : wall} stroke={ink} strokeWidth="4" />
      <rect x="13" y="33" width="34" height="19" rx="3" fill={night ? "#101c38" : "#fff"} />
      <rect x="55" y="33" width="18" height="27" rx="3" fill={night ? "#101c38" : ink} />
      <path d="M0 20L7 8h72l7 12q-7 9-14.3 0-7.2 9-14.4 0-7.2 9-14.3 0-7.2 9-14.3 0-7.2 9-14.4 0-7.2 9-14.3 0z" fill={night ? "#35497a" : cloth} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
      {!night && sign}
    </g>
  );
  return (
    <svg className="daybar-street" height="92" aria-hidden="true">
      <pattern id={id} width="318" height="92" patternUnits="userSpaceOnUse">
        {night && <path d="M22 4h3v3h-3zM96 14h2v2h-2zM150 2h3v3h-3zM212 12h2v2h-2zM286 6h3v3h-3z" fill="#fff" />}
        <g transform="translate(0 24)">
          {shop(10, "#fff1d6", "#4fcbf7", <g fill="#ff8c00"><circle cx="24" cy="39" r="2.5" /><circle cx="30" cy="37" r="2.5" /><circle cx="36" cy="39" r="2.5" /><path d="M23 48q1-6 7-6t7 6q-7 3-14 0z" /></g>)}
          {shop(116, "#ffd9e8", "#7440ea", <path d="M25 37l5 3 5-3 6 4-3 4-2-1v7H24v-7l-2 1-3-4z" fill="#d81e2c" />)}
          {shop(222, "#ffe9a8", "#d81e2c", <g><path d="M20 38q10-4 20 0l-10 13z" fill="#ff8c00" /><circle cx="27" cy="41" r="1.8" fill="#d81e2c" /><circle cx="32" cy="43" r="1.8" fill="#d81e2c" /></g>)}
          <rect y="60" width="318" height="8" fill={night ? "#0a1226" : "#1fa86a"} />
        </g>
      </pattern>
      <rect width="100%" height="92" fill={`url(#${id})`} />
    </svg>
  );
}
