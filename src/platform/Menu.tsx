import { useEffect, useRef } from "react";
import { Line } from "../Icon";
import { useWide } from "../lib/env";
import type { PlatformCopy } from "./copy";
import { Face, firstName, roleText, SIGN } from "./parts";
import type { Staff } from "./staff.ts";
import { can, memberOf, roleOf } from "./staff.ts";

export type Tab = "overview" | "chats" | "bots" | "team" | "config";
export const TABS: Tab[] = ["overview", "chats", "bots", "team", "config"];

type Props = {
  p: PlatformCopy;
  tab: Tab;
  waiting: number;
  staff: Staff;
  folded: boolean;
  accountOpen: boolean;
  onTab: (t: Tab) => void;
  onFold: (folded: boolean) => void;
  onTips: () => void;
  onAccount: (open: boolean) => void;
  onSwitch: (member: number) => void;
  onLeave: () => void;
};

/** No computador, coluna que recolhe para uma faixa de ícones. No celular, barra embaixo. */
export function Menu({ p, tab, waiting, staff, folded, accountOpen, onTab, onFold, onTips, onAccount, onSwitch, onLeave }: Props) {
  const wide = useWide();
  const thin = wide && folded;
  const names = wide ? p.tabs : p.short;
  return (
    <nav className={`app-menu ${thin ? "app-menu--thin" : ""}`} aria-label={p.menu}>
      {wide && (
        <div className="menu-top">
          <span>{p.menuTitle}</span>
          <button type="button" className="menu-fold" aria-expanded={!folded} aria-controls="menu-items" onClick={() => onFold(!folded)}>
            <Line d={SIGN.side} />
            <span className={thin ? "menu-name" : "only-reader"}>{folded ? p.expand : p.collapse}</span>
          </button>
        </div>
      )}
      <div className="menu-items" id="menu-items">
        {TABS.filter((t) => wide || t !== "config").map((t) => (
          <button key={t} type="button" className="menu-item" aria-current={t === tab ? "page" : undefined} onClick={() => onTab(t)}>
            <Line d={SIGN[t]} />
            <span className="menu-name">{names[t]}</span>
            {t === "chats" && waiting > 0 && can(staff, "view") && (
              <span className="badge">
                {waiting}
                <span className="only-reader"> {p.waiting}</span>
              </span>
            )}
          </button>
        ))}
        {wide && (
          <button type="button" className="menu-item" onClick={onTips}>
            <Line d={SIGN.tips} />
            <span className="menu-name">{p.tips}</span>
          </button>
        )}
      </div>
      <Account {...{ p, tab, staff, wide, onTab, onTips, onSwitch, onLeave }} open={accountOpen} onOpen={onAccount} />
    </nav>
  );
}

type AccountProps = Pick<Props, "p" | "tab" | "staff" | "onTab" | "onTips" | "onSwitch" | "onLeave"> & { wide: boolean; open: boolean; onOpen: (open: boolean) => void };

function Account({ p, tab, staff, wide, open, onOpen, onTab, onTips, onSwitch, onLeave }: AccountProps) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const a = p.account;
  const me = memberOf(staff, staff.me)!;
  const role = roleText(p, roleOf(staff))[0];

  useEffect(() => {
    if (!open) return;
    const out = (e: Event) => !root.current!.contains(e.target as Node) && onOpen(false);
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      onOpen(false);
      button.current!.focus();
    };
    document.addEventListener("pointerdown", out);
    document.addEventListener("focusin", out);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", out);
      document.removeEventListener("focusin", out);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  /** Escolheu: o menu fecha e o foco volta para o botão. */
  const then = (f: () => void) => () => {
    onOpen(false);
    button.current!.focus();
    f();
  };

  return (
    <div className="account" ref={root}>
      <button ref={button} type="button" className={`account-me ${!wide && tab === "config" ? "on" : ""}`} data-tour="account" aria-expanded={open} aria-controls="account-menu" aria-label={a.label(me.name, role)} onClick={() => onOpen(!open)}>
        <Face name={me.name} tone={me.tone} size={wide ? 42 : 30} />
        {wide ? (
          <span className="account-text">
            <b>{me.name}</b>
            <small>{role}</small>
          </span>
        ) : (
          <span className="menu-name">{a.short}</span>
        )}
      </button>
      {open && (
        <div className="account-menu" id="account-menu">
          <div className="account-who">
            <Face name={me.name} tone={me.tone} size={54} />
            <p>
              <small>{a.using}</small>
              <b>{me.name}</b>
              <small>{role}</small>
            </p>
          </div>
          {staff.members.length > 1 && (
            <div className="account-others" role="group" aria-labelledby="account-switch">
              <p id="account-switch">{a.switch}</p>
              {staff.members
                .filter((m) => m.id !== staff.me)
                .map((m) => (
                  <button key={m.id} type="button" onClick={then(() => onSwitch(m.id))}>
                    <Face name={m.name} tone={m.tone} size={34} />
                    <span>
                      <b>{firstName(m.name)}</b>
                      <small>{roleText(p, roleOf(staff, m.id))[0]}</small>
                    </span>
                  </button>
                ))}
            </div>
          )}
          <button type="button" onClick={then(() => onTab("config"))}>
            <Line d={SIGN.config} />
            {p.tabs.config}
          </button>
          {!wide && (
            <button type="button" onClick={then(onTips)}>
              <Line d={SIGN.tips} />
              {p.tips}
            </button>
          )}
          <button type="button" onClick={then(onLeave)}>
            <Line d={SIGN.leave} />
            {a.leave}
          </button>
        </div>
      )}
    </div>
  );
}
