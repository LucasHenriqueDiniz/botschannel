import type { CardType } from "./flow.ts";
import type { Ability } from "./words.ts";

// Os mesmos desenhos da tela de 2024, refeitos em traço.
const PATHS = {
  flow: "M6 3v6a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V3M12 12v6M6 3a1.6 1.6 0 1 0 0 .1M18 3a1.6 1.6 0 1 0 0 .1M12 21a1.6 1.6 0 1 0 0-.1",
  agents: "M5 8h14v10H5zM12 8V4M2 12v3M22 12v3M9 12v2M15 12v2",
  library: "M4 4v16M8 4v16M12 4v16M16 5l4 15",
  hooks: "M15 3v3M15 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM15 10v6a4.5 4.5 0 0 1-9 0v-3l3 3",
  settings: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM10.4 3h3.2l.6 2.5 2.1 1.2 2.5-.8 1.6 2.8-1.9 1.8v2.9l1.9 1.8-1.6 2.8-2.5-.8-2.1 1.2-.6 2.6h-3.2l-.6-2.6-2.1-1.2-2.5.8-1.6-2.8 1.9-1.8v-2.9L3.6 8.7l1.6-2.8 2.5.8 2.1-1.2z",
  variables: "M7 4C3 8 3 16 7 20M17 4c4 4 4 12 0 16M9.5 9.5l5 5.5M14.5 9.5l-5 5.5",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5",
  help: "M8.5 8.5a3.5 3.5 0 1 1 5.3 3c-1.2.7-1.8 1.4-1.8 2.8M12 18.5v.1",
  user: "M12 3.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM7 20.5v-3.5a5 5 0 0 1 10 0v3.5z",
  fit: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
  out: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5M8 11h6",
  in: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5M8 11h6M11 8v6",
  save: "M4 4h13l3 3v13H4zM8 4v5h7V4M8 20v-6h8v6",
  play: "M7 4.5l12 7.5-12 7.5z",
  stop: "M6 6h12v12H6z",
  undo: "M8 5L4 9l4 4M4 9h10a5.5 5.5 0 0 1 0 11h-4",
  redo: "M16 5l4 4-4 4M20 9H10a5.5 5.5 0 0 0 0 11h4",
  add: "M12 5v14M5 12h14",
  close: "M6 6l12 12M18 6L6 18",
  back: "M15 5l-7 7 7 7",
  menu: "M4 6h16M4 12h16M4 18h16",
  up: "M6 15l6-6 6 6",
  down: "M6 9l6 6 6-6",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
  unlink: "M9 7H7a5 5 0 0 0 0 10h2M15 7h2a5 5 0 0 1 4 8M3 3l18 18",
  edit: "M4 20h4L20 8l-4-4L4 16z",
  refresh: "M19 12a7 7 0 1 1-2-5l2 2M19 4v5h-5",
  send: "M4 12L20 4l-5 16-4-6zM11 14l9-10",
  message: "M4 5h16v12H9l-5 4zM8.5 11v.1M12 11v.1M15.5 11v.1",
  choice: "M4 7l2 2 3-4M4 16l2 2 3-4M12 7h8M12 16h8",
  link: "M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9",
  media: "M4 4h16v16H4zM4 15l4-4 5 5 3-3 4 4M15.5 8.5v.1",
  video: "M3 6h12v12H3zM15 10l6-3v10l-6-3",
  file: "M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5",
  read: "M4 5h16v12H9l-5 4zM12 8v6M10 8h4M10 14h4",
  wait: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.5 2.5"
};
export type Name = keyof typeof PATHS;

export const Glyph = ({ n, size = 20, solid }: { n: Name; size?: number; solid?: boolean }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill={solid ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={PATHS[n]} />
  </svg>
);

export const CARD_ICON: Record<CardType, Name> = { message: "message", singleChoice: "choice", menu: "menu", link: "link", media: "media", capture: "read", wait: "wait" };
export const ABILITY_ICON: Record<Ability, Name> = { text: "message", image: "media", video: "video", file: "file", button: "link", single: "choice", menu: "menu", read: "read", wait: "wait" };
