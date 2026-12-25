/** Link que abre em outra aba. O aviso vai só para quem usa leitor de tela. */
export const Out = ({ href, hint, children }: { href: string; hint: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {children}
    <span className="only-reader"> ({hint})</span>
  </a>
);

export const GURIAS = "https://www.instagram.com/include.gurias/";
