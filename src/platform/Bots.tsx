import { Line } from "../Icon";
import type { Copy } from "../lib/copy";
import { CHANNELS } from "../lib/flow";
import { Robot } from "../Robot";
import type { PlatformCopy } from "./copy";
import type { Bot } from "./data";
import { CHS } from "./data";
import { Dot } from "./Overview";
import { Barred, SIGN } from "./parts";
import type { Staff } from "./staff.ts";
import { can } from "./staff.ts";

/** Bot ligado, mas sem nenhum aplicativo ligado, não fala com ninguém. */
export const isAwake = (b: Bot, apps: boolean[]) => b.on && b.apps.some((v, ch) => v && apps[ch]);

type Props = {
  c: Copy;
  p: PlatformCopy;
  bots: Bot[];
  apps: boolean[];
  staff: Staff;
  /** Quando o robô "Fora do horário" responde. */
  awake: string;
  awayBot: number;
  /** Nomes dos fluxos que a pessoa criou. */
  mine: string[];
  create: string;
  onBot: (i: number, f: (b: Bot) => Bot) => void;
  onEdit: (i: number) => void;
  onCreate: () => void;
};

export function Bots({ c, p, bots, apps, staff, awake, awayBot, mine, create, onBot, onEdit, onCreate }: Props) {
  const flows = can(staff, "flows");
  const power = can(staff, "bots");
  const open = (i: number, name: string) => (
    <button type="button" className="act act--main bot-flow" data-tour={i === 0 ? "flow" : undefined} aria-label={`${p.openFlow}: ${name}`} disabled={!flows} onClick={() => onEdit(i)}>
      {!flows && <Line d={SIGN.lock} size={20} />}
      {p.openFlow}
    </button>
  );
  return (
    <>
      <Barred p={p} staff={staff} perms={["flows", "bots"]} />
      <ul className="bots">
        {bots.map((b, i) => {
          const name = c.panel.bots[i];
          const live = isAwake(b, apps);
          return (
            <li key={i} className={`card bot ${live ? "on" : ""}`}>
              <span className="bot-face" aria-hidden="true">
                <Robot asleep={!live} wave={live} />
              </span>
              <div className="bot-text">
                <h3>{name}</h3>
                <p>
                  {p.botText[i]} {i === awayBot && <b className="bot-hours">{awake}</b>}
                </p>
              </div>
              <button type="button" className="switch" role="switch" aria-checked={b.on} aria-label={name} disabled={!power} onClick={() => onBot(i, (x) => ({ ...x, on: !x.on }))}>
                <i />
                <span>{!b.on ? p.off : live ? p.on : p.noApp}</span>
              </button>
              <div className="bot-apps">
                {CHS.map((ch) => (
                  <button key={ch} type="button" className="chip" aria-pressed={b.apps[ch] && apps[ch]} disabled={!power || !apps[ch]} title={apps[ch] ? undefined : p.appOff(CHANNELS[ch].name)} onClick={() => onBot(i, (x) => ({ ...x, apps: x.apps.map((v, n) => (n === ch ? !v : v)) }))}>
                    {apps[ch] ? <Dot ch={ch} /> : <Line d={SIGN.lock} size={16} />}
                    {CHANNELS[ch].name}
                  </button>
                ))}
              </div>
              {open(i, name)}
            </li>
          );
        })}
        {mine.map((name, i) => (
          <li key={`my-${i}`} className="card bot bot--mine">
            <span className="bot-face" aria-hidden="true">
              <Robot asleep />
            </span>
            <div className="bot-text">
              <h3>{name}</h3>
            </div>
            {open(i + bots.length, name)}
          </li>
        ))}
        <li>
          <button type="button" className="act bot-new" disabled={!flows} onClick={onCreate}>
            <Line d={flows ? SIGN.plus : SIGN.lock} />
            {create}
          </button>
        </li>
      </ul>
    </>
  );
}
