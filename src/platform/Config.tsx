import { useId } from "react";
import { Line } from "../Icon";
import { Langs } from "../Langs";
import type { Copy, Lang } from "../lib/copy";
import { CHANNELS } from "../lib/flow";
import { Robot } from "../Robot";
import type { Company } from "./company.ts";
import { clock, dayParts, fillOpens } from "./company.ts";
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

export function Config({ c, p, lang, onLang, staff, onStaff, company, away, awayOn, onCompany, apps, bots, onApps, alerts, onAlerts, onTest }: Props) {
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
          <LiveField label={t.companyName} value={company.name ?? p.company} max={NAME.max} disabled={locked} onChange={(name) => onCompany({ ...company, name })} />
          <div className="config-hours" data-tour="hours">
            {(["opens", "closes"] as const).map((k) => (
              <label key={k} className="field">
                <span>{t[k]}</span>
                {/* Apagar a hora deixa o campo vazio por um instante: só vale hora completa. */}
                <input type="time" value={company[k]} disabled={locked} onChange={(e) => /^\d\d:\d\d$/.test(e.target.value) && onCompany({ ...company, [k]: e.target.value })} />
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
            <p className="bubble bubble--bot">{fillOpens(away, clock(lang, company.opens)) || "…"}</p>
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
  return (
    <div className="daybar" role="img" aria-label={never ? t.dayNever : t.dayLabel(`${clock(lang, company.opens)} ${t.and} ${clock(lang, company.closes)}`)}>
      <svg className="daybar-stars" viewBox="0 0 400 90" preserveAspectRatio="xMidYMid slice" fill="#fff" aria-hidden="true">
        <path d="M22 24h3v3h-3zM58 58h2v2h-2zM86 18h2v2h-2zM112 44h3v3h-3zM148 22h2v2h-2zM176 62h2v2h-2zM212 16h3v3h-3zM248 50h2v2h-2zM286 24h2v2h-2zM312 60h3v3h-3zM346 20h2v2h-2zM378 46h3v3h-3z" />
      </svg>
      {parts
        .filter((x) => x.open)
        .map((x) => (
          <span key={x.from ? "a" : "b"} className="daybar-open" style={{ left: `${x.from * 100}%`, width: `${(x.to - x.from) * 100}%` }} />
        ))}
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
