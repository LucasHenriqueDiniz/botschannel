import type { BlockType } from "./lib/flow";

const ICON: Record<BlockType, string> = {
  message: "M5 6h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z",
  choice: "M4 7h3M4 17h3M11 7h9M11 17h9",
  menu: "M4 6h16M4 12h16M4 18h16",
  link: "M9 15l6-6M8 9l-2 2a4 4 0 0 0 6 6l2-2M16 15l2-2a4 4 0 0 0-6-6l-2 2",
  media: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9v.1"
};

export const Icon = ({ t }: { t: BlockType }) => <Line d={ICON[t]} size={26} />;

export const Line = ({ d, size = 24 }: { d: string; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
