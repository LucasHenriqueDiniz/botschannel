// Os barcos e quem está neles. O bloco da página inicial usa o mesmo barco de resgate.

export const Person = ({ x, skin, hair, shirt, vest = true, children }: { x: number; skin: string; hair: string; shirt: string; vest?: boolean; children?: React.ReactNode }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M-17 118V74q0-17 17-17t17 17v44z" fill={shirt} />
    {vest && <path d="M-14 116V72q3-12 14-12t14 12v44z" fill="#e8803a" />}
    {vest && <path d="M0 60v56M-14 92h28" stroke="#fbe7c6" strokeWidth="3.5" />}
    <circle cy="42" r="14" fill={skin} />
    <path d="M-15 42q-1-18 15-18t15 18q-4-9-15-9t-15 9z" fill={hair} />
    {children}
  </g>
);
export const Dog = ({ x, y, coat }: { x: number; y: number; coat: string }) => (
  <g transform={`translate(${x} ${y})`} fill={coat}>
    <path d="M-12 24V6q0-12 11-12T11 6v18z" />
    <path d="M-10-14q0-9 10-9 9 0 10 8l9 4q0 7-9 7H0q-10 0-10-10z" />
    <path d="M-9-20q-8 4-5 14l7-3z" opacity="0.7" />
    <circle cx="4" cy="-14" r="1.8" fill="#1c2a33" />
  </g>
);

/** Barco de resgate, com a lanterna na proa. */
export const RescueBoat = () => (
  <svg viewBox="-330 0 640 190" aria-hidden="true">
    <defs>
      <linearGradient id="beam" x1="1" x2="0">
        <stop stopColor="#ffe9b0" stopOpacity="0.75" />
        <stop offset="1" stopColor="#ffe9b0" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path className="beam" d="M28 74L-320 14v120z" fill="url(#beam)" />
    <Person x={62} skin="#8d5a3c" hair="#241c1b" shirt="#2f5561">
      <path d="M-6 74l-24 2" stroke="#2f5561" strokeWidth="11" strokeLinecap="round" />
      <path d="M-44 69h15v11h-15z" fill="#1c2a33" />
      <circle cx="-44" cy="74.5" r="5" fill="#fff3cd" />
    </Person>
    <Person x={124} skin="#e3b491" hair="#d9d5cd" shirt="#a8534a" />
    <Dog x={164} y={86} coat="#c89a62" />
    <Person x={204} skin="#b9805a" hair="#3a2a25" shirt="#5d6f94" />
    <Person x={258} skin="#d9a27c" hair="#5a3b2a" shirt="#53735a">
      <path d="M6 78l24 18" stroke="#53735a" strokeWidth="11" strokeLinecap="round" />
    </Person>
    <path d="M286 90h20v26h-7v44h-8v-44h-5z" fill="#1c2a33" />
    <path d="M14 104l280 6q-4 56-34 58H76q-44-4-62-64z" fill="#aeb9b8" />
    <path d="M20 122q92 10 272 6l-3 14q-150 6-262-2z" fill="#c4573f" />
    <path d="M14 104l280 6-1 8-276-6z" fill="#dfe5e2" />
  </svg>
);

/** Canoa ao longe, com quem rema e um cachorro. */
export const Canoe = () => (
  <svg viewBox="0 0 260 150" aria-hidden="true">
    <Dog x={72} y={82} coat="#3b3431" />
    <Person x={150} skin="#c98f68" hair="#4a2c25" shirt="#7a8f6a" vest={false}>
      <path d="M-10 78l-20 16M10 78l-32 22" stroke="#7a8f6a" strokeWidth="10" strokeLinecap="round" />
      <path d="M-58 44l64 88" stroke="#c9a06b" strokeWidth="6" strokeLinecap="round" />
    </Person>
    <path d="M14 98q110 22 232 0-16 40-46 42H62q-34-4-48-42z" fill="#6d4a38" />
    <path d="M14 98q110 22 232 0l-3 9q-112 20-226 0z" fill="#8e6348" />
  </svg>
);
