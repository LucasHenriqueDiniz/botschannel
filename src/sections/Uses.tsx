import { useEffect, useRef } from "react";
import type { Copy } from "../lib/copy";

export function Uses({ c }: { c: Copy }) {
  const list = useRef<HTMLUListElement>(null);

  // A conversa de cada quadro aparece quando ele entra na tela.
  useEffect(() => {
    const io = new IntersectionObserver(
      (all) =>
        all.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("on");
          io.unobserve(e.target);
        }),
      { threshold: 0.35 }
    );
    for (const li of list.current!.children) io.observe(li);
    return () => io.disconnect();
  }, []);

  return (
    <section className="uses" id="usos" aria-labelledby="uses-title">
      <div className="wrap">
        <h2 id="uses-title">{c.uses.title}</h2>
        <ul ref={list}>
          {c.uses.items.map((u) => (
            <li key={u.name} className="use">
              <div className="use-chat">
                <p className="bubble bubble--me">{u.ask}</p>
                <p className="bubble bubble--bot">{u.say}</p>
                {u.options.length > 0 && (
                  <p className="use-options">
                    {u.options.map((o) => (
                      <span key={o}>{o}</span>
                    ))}
                  </p>
                )}
              </div>
              <h3>{u.name}</h3>
              <p>{u.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
