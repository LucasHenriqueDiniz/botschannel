import type { Copy } from "../lib/copy";
import { RescueBoat } from "../rescue/Boat";

export function Team({ c }: { c: Copy }) {
  const t = c.team;
  return (
    <section className="team" id="equipe" aria-labelledby="team-title">
      <div className="wrap">
        <h2 id="team-title">{t.title}</h2>
        <div className="people">
          <Person name="Lucas Diniz" photo="lucas" alt={t.photo} role={t.lucas} linkedin="https://www.linkedin.com/in/lucas-diniz-ostroski/" links={[["GitHub", "https://github.com/LucasHenriqueDiniz"], [t.portfolio, "https://lucashdo.com"]]} />
          <Person name="Gabriel Soares" photo="gabriel" alt={t.photo} role={t.gabriel} linkedin="https://www.linkedin.com/in/imgabrieldev/" links={[["GitHub", "https://github.com/imgabrieldev"]]} />
        </div>
        <div className="rescue">
          <div className="rescue-text">
            <h3>Resgate RS</h3>
            <p>{t.rescue}</p>
            <p className="rescue-go">
              <a href="/resgate-rs">{t.rescueOpen}</a>
              <a href="https://github.com/BotsChannel/resgate-rs">{t.code}</a>
            </p>
          </div>
          <div className="rescue-boat">
            <RescueBoat />
          </div>
        </div>
      </div>
    </section>
  );
}

type PersonProps = { name: string; photo: string; alt: string; role: string; linkedin: string; links: [string, string][] };

/** O link do LinkedIn cobre o cartão inteiro. Os outros botões ficam por cima dele. */
const Person = ({ name, photo, alt, role, linkedin, links }: PersonProps) => (
  <article className="person">
    <img className="person-face" src={`/assets/${photo}-1x.webp`} srcSet={`/assets/${photo}-1x.webp 1x, /assets/${photo}-2x.webp 2x`} width={180} height={210} alt={`${alt} ${name}`} loading="lazy" decoding="async" />
    <div>
      <h3>{name}</h3>
      <p>{role}</p>
      <p className="person-links">
        <a className="person-main" href={linkedin} aria-label={`LinkedIn: ${name}`}>
          LinkedIn
        </a>
        {links.map(([label, href]) => (
          <a key={href} href={href} aria-label={`${label}: ${name}`}>
            {label}
          </a>
        ))}
      </p>
    </div>
  </article>
);
