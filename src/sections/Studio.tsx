import { useRef, useState } from "react";
import type { Copy } from "../lib/copy";
import type { BlockType } from "../lib/flow";
import { BLOCK_COLOR } from "../lib/flow";
import { Robot } from "../Robot";

const TYPES: BlockType[] = ["message", "choice", "menu", "link", "media"];
const FULL = 5;

const ICON: Record<BlockType, string> = {
  message: "M5 6h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z",
  choice: "M4 7h3M4 17h3M11 7h9M11 17h9",
  menu: "M4 6h16M4 12h16M4 18h16",
  link: "M9 15l6-6M8 9l-2 2a4 4 0 0 0 6 6l2-2M16 15l2-2a4 4 0 0 0-6-6l-2 2",
  media: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9v.1"
};

const Icon = ({ t }: { t: BlockType }) => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={ICON[t]} />
  </svg>
);

export function Studio({ c }: { c: Copy }) {
  const key = useRef(3);
  const [blocks, setBlocks] = useState<{ key: number; t: BlockType }[]>([{ key: 0, t: "message" }, { key: 1, t: "media" }, { key: 2, t: "choice" }]);
  const s = c.studio;
  const full = blocks.length >= FULL;

  const remove = (k: number, from: HTMLElement) => {
    // Quem usa teclado segue no bloco vizinho, em vez de voltar ao começo da página.
    const li = from.closest("li")!;
    (li.nextElementSibling ?? li.previousElementSibling)?.querySelector("button")?.focus({ preventScroll: true });
    setBlocks((b) => b.filter((x) => x.key !== k));
  };

  return (
    <section className="studio" id="editor" aria-labelledby="studio-title">
      <div className="wrap">
        <div className="studio-top">
          <h2 id="studio-title">{s.title}</h2>
          <p>{s.lead}</p>
        </div>
        <div className="bench">
          <div className="tray">
            {TYPES.map((t) => (
              <button key={t} type="button" className="piece" style={{ background: BLOCK_COLOR[t] }} aria-disabled={full} aria-label={`${s.add}: ${s.blocks[t]}`} onClick={() => setBlocks((b) => (b.length < FULL ? [...b, { key: key.current++, t }] : b))}>
                <Icon t={t} />
                {s.blocks[t]}
              </button>
            ))}
          </div>

          <div className="canvas">
            <span className="pill pill--start">START</span>
            <span className="pipe" />
            <div className="node-card">
              <b>{s.node}</b>
              <ul>
                {blocks.map(({ key: k, t }) => (
                  <li key={k}>
                    <button type="button" style={{ borderColor: BLOCK_COLOR[t] }} aria-label={`${s.remove}: ${s.blocks[t]}`} onClick={(e) => remove(k, e.currentTarget)}>
                      <span style={{ color: BLOCK_COLOR[t] }}>
                        <Icon t={t} />
                      </span>
                      {s.blocks[t]}
                      <i aria-hidden="true">×</i>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="node-slot" role="status">
                {full ? s.full : s.empty}
              </p>
            </div>
            <span className="pipe" />
            <span className="pill pill--end">END</span>
          </div>

          <div className="emulator">
            <header>
              <span className="phone-face">
                <Robot />
              </span>
              <b>{s.emulator}</b>
            </header>
            <div className="emulator-chat" aria-live="polite">
              <p className="bubble bubble--me">{c.chat.hi}</p>
              {blocks.map(({ key: k, t }) => (
                <Said key={k} t={t} c={c} />
              ))}
            </div>
          </div>
        </div>
        <figure className="photo">
          <img src={`${import.meta.env.BASE_URL}assets/editor-2024.webp`} alt={s.photoAlt} width="1158" height="790" loading="lazy" />
          <figcaption>{s.photo}</figcaption>
        </figure>
      </div>
    </section>
  );
}

function Said({ t, c }: { t: BlockType; c: Copy }) {
  const s = c.studio.say;
  if (t === "message") return <p className="bubble bubble--bot">{s.message}</p>;
  if (t === "choice")
    return (
      <div className="said">
        <p className="bubble bubble--bot">{s.choice}</p>
        <p className="said-row">
          {s.choiceOptions.map((o) => (
            <span key={o}>{o}</span>
          ))}
        </p>
      </div>
    );
  if (t === "menu")
    return (
      <p className="bubble bubble--bot bubble--links">
        {s.menu}
        <span>{s.menuButton}</span>
      </p>
    );
  if (t === "link")
    return (
      <p className="bubble bubble--bot bubble--links">
        <span>{s.link}</span>
      </p>
    );
  return (
    <div className="bubble bubble--bot bubble--card">
      <div className="said-photo">
        <Robot wave />
      </div>
      <span>{s.media}</span>
    </div>
  );
}
