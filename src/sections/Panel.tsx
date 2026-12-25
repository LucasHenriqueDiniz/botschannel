import type { Copy } from "../lib/copy";
import { BOTS, CHATS, tally } from "../platform/data";
import { Overview, Sample } from "../platform/Overview";
import { Logo } from "../Robot";

const COUNT = tally(CHATS);
const ON = BOTS.map((b) => b.on);

/** A primeira tela da plataforma de exemplo, como resumo. O resto abre em /plataforma. */
export function Panel({ c }: { c: Copy }) {
  const p = c.panel;
  return (
    <section className="panel" id="painel" aria-labelledby="panel-title">
      <div className="wrap">
        <div className="panel-top">
          <div>
            <h2 id="panel-title">{p.title}</h2>
            <p>{p.lead}</p>
          </div>
          <a className="big-button" href="/plataforma">
            {p.enter} <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className="app">
          <header className="app-bar">
            <Logo size={38} />
            <b>Bots Channel</b>
            <Sample c={c} />
          </header>
          <Overview c={c} count={COUNT} sent={[0, 0, 0]} on={ON} />
        </div>
      </div>
    </section>
  );
}
