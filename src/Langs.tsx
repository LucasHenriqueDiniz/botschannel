import type { Lang } from "./lib/copy";

export const Langs = ({ lang, label, onLang }: { lang: Lang; label: string; onLang: (l: Lang) => void }) => (
  <div className="langs" role="group" aria-label={label}>
    {(["pt", "en"] as Lang[]).map((l) => (
      <button key={l} type="button" aria-pressed={l === lang} onClick={() => onLang(l)}>
        {l.toUpperCase()}
      </button>
    ))}
  </div>
);
