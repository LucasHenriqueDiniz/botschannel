import { useHashStart } from "../lib/env";
import { useLang } from "../lib/lang";
import { Langs } from "../Langs";
import { Logo } from "../Robot";
import { Board } from "./Board";
import { RESCUE } from "./copy";
import type { RescueCopy } from "./copy";
import { Hour } from "./Hour";
import { Dry, Flood } from "./Scene";

const CODE = "https://github.com/BotsChannel/resgate-rs";

export function Rescue() {
  const [lang, pick] = useLang(RESCUE);
  const c = RESCUE[lang];
  useHashStart();
  return (
    <div className="rs">
      <header>
        <p className="rs-notice">{c.notice}</p>
        <div className="rs-top wrap">
          <a className="brand" href="/">
            <Logo />
            {c.back}
          </a>
          <Langs lang={lang} label={c.langLabel} onLang={pick} />
        </div>
      </header>
      <main>
        <section className="dawn">
          <Clouds />
          <div className="wrap">
            <div className="dawn-text">
              <h1>{c.name}</h1>
              <p>{c.lead}</p>
              <p className="rs-go">
                <a className="rs-main" href="#busca">
                  {c.see}
                </a>
                <a href={CODE}>{c.code}</a>
              </p>
            </div>
          </div>
          <Flood label={c.scene} />
        </section>
        <Days c={c} />
        <section className="how" id="busca" aria-labelledby="how-title">
          <div className="wrap">
            <div className="how-text">
              <h2 id="how-title">{c.howTitle}</h2>
              <div>
                {c.how.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
            <Board c={c} lang={lang} />
            <p className="how-made">{c.made}</p>
          </div>
        </section>
        <section className="after" aria-labelledby="after-title">
          <div className="wrap after-text">
            <h2 id="after-title">{c.endTitle}</h2>
            <div>
              <p>{c.end}</p>
              <p className="rs-go">
                <a className="rs-main" href={CODE}>
                  {c.code}
                </a>
                <a href="/">{c.home}</a>
              </p>
            </div>
          </div>
          <Dry label={c.dry} />
        </section>
      </main>
      <footer className="rs-end">
        <p className="wrap">
          {c.by} <a href="https://github.com/LucasHenriqueDiniz">Lucas Diniz</a> {c.and} <a href="https://github.com/imgabrieldev">Gabriel Soares</a>
        </p>
      </footer>
    </div>
  );
}

/** As últimas nuvens da chuva, que passam devagar. */
const Clouds = () => (
  <svg className="clouds" viewBox="0 0 800 300" aria-hidden="true">
    <path d="M420 96q4-34 40-34 14-30 50-26 34-22 62 8 40-6 46 26 38 0 38 26z" />
    <path d="M150 226q0-22 26-24 10-22 38-18 24-18 46 4 30-4 34 18 26 2 26 20z" />
    <path d="M560 236q2-26 32-28 14-24 44-18 32-20 58 6 36-4 40 22 30 0 32 18z" />
  </svg>
);

/** Cada horário tem o céu daquela hora: em maio, o sol nasce no estado perto das 7h e se põe antes das 18h. */
const Days = ({ c }: { c: RescueCopy }) => (
  <section className="days" aria-labelledby="days-title">
    <div className="wrap">
      <h2 id="days-title">{c.daysTitle}</h2>
      <ol>
        {c.days.map(([day, time, text], i) => (
          <li key={text}>
            <Hour at={i} />
            <div>
              <p className="days-when">
                {day} <b>{time}</b>
              </p>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="days-note">{c.daysNote}</p>
    </div>
  </section>
);
