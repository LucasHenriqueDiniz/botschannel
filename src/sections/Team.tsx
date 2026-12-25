import type { Copy } from "../lib/copy";
import { Robot } from "../Robot";

export function Team({ c }: { c: Copy }) {
  const t = c.team;
  return (
    <section className="team" id="equipe" aria-labelledby="team-title">
      <div className="wrap">
        <h2 id="team-title">{t.title}</h2>
        <div className="people">
          <Person name="Lucas Diniz" role={t.lucas} links={[["GitHub", "https://github.com/LucasHenriqueDiniz"], [t.portfolio, "https://lucashdo.com"]]} />
          <Person name="Gabriel Soares" role={t.gabriel} links={[["GitHub", "https://github.com/imgabrieldev"]]} />
        </div>
        <div className="rescue">
          <h3>Resgate RS</h3>
          <p>{t.rescue}</p>
          <a href="https://github.com/BotsChannel/resgate-rs">{t.code}</a>
        </div>
      </div>
    </section>
  );
}

const Person = ({ name, role, links }: { name: string; role: string; links: [string, string][] }) => (
  <article className="person">
    <span className="person-face" aria-hidden="true">
      <Robot wave />
    </span>
    <div>
      <h3>{name}</h3>
      <p>{role}</p>
      <p className="person-links">
        {links.map(([label, href]) => (
          <a key={href} href={href} aria-label={`${label}: ${name}`}>
            {label}
          </a>
        ))}
      </p>
    </div>
  </article>
);
