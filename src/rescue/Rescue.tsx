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
  return (
    <div className="rs">
      <p className="rs-notice">{c.notice}</p>
      <header className="rs-top wrap">
        <a className="brand" href="/">
          <Logo />
          {c.back}
        </a>
        <Langs lang={lang} label={c.langLabel} onLang={pick} />
      </header>
      <main>
        <section className="dawn">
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

/** Cada horário tem o céu daquela hora por cima da mesma água. */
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
