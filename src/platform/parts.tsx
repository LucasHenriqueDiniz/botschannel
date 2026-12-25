import { useEffect, useId, useRef } from "react";
import { Line } from "../Icon";
import type { PlatformCopy } from "./copy";
import type { Perm, Role, Staff, Team } from "./staff.ts";
import { can, roleOf } from "./staff.ts";

export const SIGN = {
  overview: "M4 20V11M10 20V4M16 20v-7M22 20H2",
  chats: "M4 5h16v11h-8l-5 4v-4H4z",
  bots: "M5 9h14v10H5zM12 9V5M9 13v2M15 13v2",
  team: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6M16 4.5a3.3 3.3 0 0 1 0 6.2M18.5 14.5c1.8.8 2.8 2.6 3 5.5",
  config: "M4 7h9M19 7h1M16 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM4 17h1M11 17h9M8 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  tips: "M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 18v.1",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  move: "M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4",
  done: "M5 12.5l4.5 4.5L19 7.5",
  send: "M12 19V5M6 11l6-6 6 6",
  side: "M4 5h16v14H4zM10 5v14",
  leave: "M10 4H5v16h5M14 8l4 4-4 4M18 12H9",
  plus: "M12 5v14M5 12h14",
  bin: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13",
  pen: "M5 19l1-4L16 5l3 3L9 18z",
  close: "M6 6l12 12M18 6L6 18"
};
/** Um desenho por permissão. */
export const PERM_SIGN: Record<Perm, string> = {
  view: "M2.5 12c5-8 14-8 19 0-5 8-14 8-19 0zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  reply: SIGN.chats,
  transfer: SIGN.move,
  close: SIGN.done,
  flows: "M3.5 5h7v5h-7zM13.5 14h7v5h-7zM7 10v6.5h6.5",
  bots: "M12 3v8M7 6.5a7.5 7.5 0 1 0 10 0",
  team: SIGN.team,
  company: "M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-5h4v5"
};

export const roleText = (p: PlatformCopy, r: Role | undefined): [string, string] => [r?.name ?? p.staff.roles[r?.id ?? 0]?.[0] ?? "", r?.about ?? p.staff.roles[r?.id ?? 0]?.[1] ?? ""];
export const teamText = (p: PlatformCopy, t: Team): [string, string] => [t.name ?? p.staff.teams[t.id]?.[0] ?? "", t.about ?? p.staff.teams[t.id]?.[1] ?? ""];
export const firstName = (name: string) => name.trim().split(" ")[0];

export const Face = ({ name, tone, size = 44 }: { name: string; tone: string; size?: number }) => (
  <span className="face" aria-hidden="true" style={{ background: tone, width: size, height: size, fontSize: size * 0.48 }}>
    {[...name.trim()][0]?.toUpperCase()}
  </span>
);

/** Diz por que algo está travado para o cargo de quem está usando. */
export function Barred({ p, staff, perms, children }: { p: PlatformCopy; staff: Staff; perms: Perm[]; children?: React.ReactNode }) {
  const missing = perms.filter((x) => !can(staff, x));
  if (!missing.length) return null;
  return (
    <div className="barred">
      <Line d={SIGN.lock} size={22} />
      <p>
        {p.cannot(roleText(p, roleOf(staff))[0], missing)} {p.unlock}
      </p>
      {children}
    </div>
  );
}

type SwitchProps = { on: boolean; label: string; onChange: (on: boolean) => void; hint?: string; disabled?: boolean; sign?: React.ReactNode };
/** Linha inteira tocável: desenho, nome, explicação e a chave na ponta. */
export function SwitchRow({ on, label, onChange, hint, disabled, sign }: SwitchProps) {
  const id = useId();
  return (
    <button type="button" className="switch-row" role="switch" aria-checked={on} aria-labelledby={id} aria-describedby={hint ? `${id}h` : undefined} disabled={disabled} onClick={() => onChange(!on)}>
      {sign}
      <span>
        <b id={id}>{label}</b>
        {hint && <small id={`${id}h`}>{hint}</small>}
      </span>
      <i />
    </button>
  );
}

/** Janela por cima da tela. O navegador prende o foco nela e o devolve a quem abriu. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: (close: () => void) => React.ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => box.current!.showModal(), []);
  const close = () => box.current!.close();
  const from = useRef(false);
  /**
   * O fundo escuro é da própria janela: vale o clique que começa e termina fora do retângulo dela.
   * Fechar já no toque deixaria o resto do clique cair no que está atrás.
   */
  const outside = (e: React.MouseEvent) => {
    const r = box.current!.getBoundingClientRect();
    return e.target === box.current && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
  };
  return (
    <dialog
      ref={box}
      className="sheet"
      aria-labelledby={id}
      onClose={onClose}
      onPointerDown={(e) => {
        from.current = outside(e);
      }}
      onClick={(e) => from.current && outside(e) && close()}
    >
      <div className="sheet-in">
        <h2 id={id}>{title}</h2>
        {children(close)}
      </div>
    </dialog>
  );
}
