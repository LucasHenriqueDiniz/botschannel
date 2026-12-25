import { useEffect, useId, useRef } from "react";

/** Janela por cima da tela. O navegador prende o foco nela e o devolve a quem abriu. */
export function Sheet({ title, className = "", onClose, children }: { title: string; className?: string; onClose: () => void; children: (close: () => void) => React.ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => box.current!.showModal(), []);
  const close = () => box.current!.close();
  /** O fundo escuro é da própria janela: vale o toque fora do retângulo dela, e não na barra de rolagem. */
  const outside = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return e.target === box.current && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
  };
  return (
    <dialog ref={box} className={`sheet ${className}`} aria-labelledby={id} onClose={onClose} onPointerDown={(e) => outside(e) && close()}>
      <div className="sheet-in">
        <h2 id={id}>{title}</h2>
        {children(close)}
      </div>
    </dialog>
  );
}
