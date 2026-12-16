import type { IdEmocao } from '@/lib/baralhos'
import { EMOCOES } from '@/lib/baralhos'

// Desenhos ORIGINAIS da linha de baralhos, feitos à mão em SVG (sem imagens
// de terceiros). Infantil: um personagem por emoção (bichinhos e coisas da
// natureza). Adultos: só um símbolo geométrico.

const TINTA = '#3b2a24'

function Olhos({ x1 = 40, x2 = 60, y = 48, r = 3.6, olhar = 0 }: { x1?: number; x2?: number; y?: number; r?: number; olhar?: number }) {
  return (
    <g fill={TINTA}>
      <circle cx={x1 + olhar} cy={y} r={r} />
      <circle cx={x2 + olhar} cy={y} r={r} />
      <circle cx={x1 + olhar + 1.2} cy={y - 1.3} r={r * 0.32} fill="#fff" />
      <circle cx={x2 + olhar + 1.2} cy={y - 1.3} r={r * 0.32} fill="#fff" />
    </g>
  )
}

const traco = { fill: 'none', stroke: TINTA, strokeWidth: 2.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

const PERSONAGENS: Record<IdEmocao, (c: string, cc: string) => React.ReactNode> = {
  // Faísca, o vaga-lume: luz no rabinho, sorriso aberto.
  alegria: (c, cc) => (
    <>
      <circle cx="74" cy="70" r="20" fill="#FFE9A8" opacity="0.6" />
      <circle cx="74" cy="70" r="11" fill="#FFD66B" />
      <ellipse cx="38" cy="30" rx="16" ry="11" fill="#fff" stroke={c} strokeWidth="2" opacity="0.9" transform="rotate(-25 38 30)" />
      <ellipse cx="60" cy="28" rx="16" ry="11" fill="#fff" stroke={c} strokeWidth="2" opacity="0.9" transform="rotate(20 60 28)" />
      <ellipse cx="52" cy="56" rx="26" ry="22" fill={c} />
      <path d="M40 36 Q34 20 26 18 M58 35 Q62 19 72 16" {...traco} />
      <circle cx="26" cy="18" r="3" fill={TINTA} />
      <circle cx="72" cy="16" r="3" fill={TINTA} />
      <Olhos x1={43} x2={59} y={52} />
      <path d="M42 61 Q51 72 60 61 Z" fill={TINTA} />
      <circle cx="37" cy="60" r="3.5" fill={cc} opacity="0.8" />
      <circle cx="65" cy="60" r="3.5" fill={cc} opacity="0.8" />
    </>
  ),
  // Garoa, a nuvenzinha: chove de mansinho.
  tristeza: (c) => (
    <>
      <g fill={c}>
        <circle cx="34" cy="48" r="16" />
        <circle cx="52" cy="38" r="20" />
        <circle cx="70" cy="48" r="15" />
        <rect x="22" y="46" width="60" height="18" rx="9" />
      </g>
      <g fill="#9EC3DA">
        <path d="M34 72 q-4 7 0 9 q4 -2 0 -9z" />
        <path d="M52 76 q-4 7 0 9 q4 -2 0 -9z" />
        <path d="M70 72 q-4 7 0 9 q4 -2 0 -9z" />
      </g>
      <Olhos x1={43} x2={61} y={50} />
      <path d="M37 42 L46 40 M58 40 L67 42" {...traco} strokeWidth={2} />
      <path d="M45 61 Q52 55 59 61" {...traco} />
      <path d="M62 55 q-2 4 0 5 q2 -1 0 -5z" fill="#9EC3DA" />
    </>
  ),
  // Brasa, o vulcãozinho: esquenta e solta fumaça.
  raiva: (c, cc) => (
    <>
      <g fill="#d9d3cf">
        <circle cx="40" cy="16" r="6" />
        <circle cx="50" cy="11" r="7" />
        <circle cx="61" cy="16" r="6" />
      </g>
      <path d="M14 88 L36 30 L64 30 L86 88 Z" fill={c} />
      <path d="M36 30 Q42 40 46 32 Q50 42 54 32 Q58 40 64 30 Z" fill="#F2A65A" />
      <path d="M36 30 L64 30" stroke="#F2A65A" strokeWidth="4" strokeLinecap="round" />
      <Olhos x1={41} x2={59} y={56} r={3.8} />
      <path d="M34 47 L46 51 M66 47 L54 51" {...traco} strokeWidth={3} />
      <path d="M42 70 Q50 64 58 70" {...traco} strokeWidth={3} />
      <circle cx="33" cy="64" r="4" fill={cc} opacity="0.5" />
      <circle cx="67" cy="64" r="4" fill={cc} opacity="0.5" />
    </>
  ),
  // Bolota, o tatu-bola: meio enrolado, olhos arregalados.
  medo: (c, cc) => (
    <>
      <circle cx="50" cy="54" r="30" fill={c} />
      <path d="M26 38 Q50 30 74 38 M22 52 Q50 44 78 52 M24 66 Q50 58 76 66" {...traco} stroke={cc} strokeWidth={3} />
      <ellipse cx="50" cy="66" rx="16" ry="13" fill={cc} />
      <path d="M38 56 l-4 -8 l8 4z M62 56 l4 -8 l-8 4z" fill={cc} />
      <Olhos x1={44} x2={56} y={64} r={3.6} />
      <circle cx="44" cy="64" r="5.6" fill="none" stroke={TINTA} strokeWidth="1.2" />
      <circle cx="56" cy="64" r="5.6" fill="none" stroke={TINTA} strokeWidth="1.2" />
      <path d="M46 73 Q48 71 50 73 Q52 75 54 73" {...traco} strokeWidth={1.8} />
      <path d="M36 84 v4 M64 84 v4" {...traco} strokeWidth={3} />
    </>
  ),
  // Azedinho, o limão: torce o nariz.
  nojo: (c, cc) => (
    <>
      <path d="M50 18 Q60 8 72 12 Q64 22 50 22 Z" fill="#6E8B3D" />
      <path d="M50 22 v-6" {...traco} />
      <ellipse cx="50" cy="56" rx="30" ry="32" fill={c} />
      <ellipse cx="50" cy="56" rx="24" ry="26" fill={cc} opacity="0.35" />
      <circle cx="41" cy="50" r="3.6" fill={TINTA} />
      <path d="M55 50 Q60 46 65 50" {...traco} />
      <path d="M36 43 L45 44 M55 42 L64 40" {...traco} strokeWidth={2} />
      <path d="M38 66 Q42 62 46 66 Q50 70 54 66 Q58 62 62 66" {...traco} />
      <path d="M58 70 q2 6 6 6" {...traco} stroke="#7aa35a" strokeWidth={2} />
    </>
  ),
  // Zunzum, o beija-flor: asas que não param.
  ansiedade: (c, cc) => (
    <>
      <path d="M44 42 Q30 12 52 16 Q56 30 52 42 Z" fill={cc} stroke={c} strokeWidth="2" />
      <path d="M56 42 Q66 14 80 24 Q72 36 60 44 Z" fill={cc} stroke={c} strokeWidth="2" />
      <path d="M26 22 q-6 4 -2 10 M84 34 q6 4 2 10 M30 14 q-8 2 -8 8" {...traco} strokeWidth={1.8} />
      <path d="M52 40 Q78 44 70 68 Q60 86 38 80 Q50 66 36 56 Q36 42 52 40 Z" fill={c} />
      <path d="M38 80 L28 92 L44 84 Z" fill={c} />
      <path d="M38 54 L10 48" stroke={TINTA} strokeWidth="3" strokeLinecap="round" />
      <circle cx="47" cy="52" r="5" fill="#fff" />
      <circle cx="47" cy="52" r="2.8" fill={TINTA} />
      <circle cx="58" cy="52" r="5" fill="#fff" />
      <circle cx="58" cy="52" r="2.8" fill={TINTA} />
      <ellipse cx="52" cy="62" rx="2.6" ry="3.2" fill={TINTA} />
    </>
  ),
  // Cami, a camaleoa: olha de canto para o que o outro tem.
  inveja: (c, cc) => (
    <>
      <path d="M70 64 Q92 64 88 80 Q84 92 72 86 Q66 80 74 76 Q80 76 78 82" {...traco} stroke={c} strokeWidth={7} />
      <ellipse cx="54" cy="62" rx="22" ry="16" fill={c} />
      <path d="M38 52 Q40 34 30 30 Q16 34 18 48 Q22 60 38 62 Z" fill={c} />
      <path d="M26 30 l3 -6 l4 6 l4 -6 l3 6" fill={cc} />
      <circle cx="28" cy="44" r="7.5" fill={cc} />
      <circle cx="31" cy="44" r="3.6" fill={TINTA} />
      <path d="M18 50 Q24 54 30 52" {...traco} strokeWidth={2} />
      <path d="M44 74 v10 M62 74 v10" {...traco} stroke={c} strokeWidth={5} />
      <g fill={cc} opacity="0.8">
        <circle cx="52" cy="58" r="3" />
        <circle cx="62" cy="64" r="2.4" />
        <circle cx="46" cy="66" r="2" />
      </g>
    </>
  ),
  // Vagar, o caracol: devagar e bocejando.
  tedio: (c, cc) => (
    <>
      <path d="M12 82 Q30 72 50 74 L88 74 Q92 82 84 84 L14 86 Z" fill={cc} stroke={c} strokeWidth="2" />
      <circle cx="54" cy="52" r="24" fill={c} />
      <path d="M54 52 m0 -4 a4 4 0 1 1 -4 4 a9 9 0 0 1 9 -9 a14 14 0 0 1 14 14 a19 19 0 0 1 -19 19" {...traco} stroke={cc} strokeWidth={3} />
      <path d="M22 76 L18 52 M28 74 L30 50" {...traco} />
      <circle cx="18" cy="50" r="5" fill="#fff" stroke={TINTA} strokeWidth="1.6" />
      <circle cx="30" cy="48" r="5" fill="#fff" stroke={TINTA} strokeWidth="1.6" />
      <path d="M14 51 h8 M26 49 h8" {...traco} strokeWidth={2.4} />
      <ellipse cx="22" cy="80" rx="2.4" ry="2.8" fill={TINTA} />
    </>
  ),
  // Casquinha, a tartaruguinha: meio escondida, bochecha corada.
  vergonha: (c, cc) => (
    <>
      <ellipse cx="26" cy="62" rx="14" ry="13" fill="#B9C9A6" />
      <path d="M30 80 Q28 40 60 36 Q90 36 88 80 Z" fill={c} />
      <path d="M44 80 Q44 54 60 50 Q76 54 76 80 M60 36 V50" {...traco} stroke={cc} strokeWidth={3} />
      <path d="M26 80 H92" stroke={cc} strokeWidth="5" strokeLinecap="round" />
      <path d="M38 84 v6 M80 84 v6" {...traco} stroke="#B9C9A6" strokeWidth={6} />
      <path d="M18 60 Q21 63 24 60 M27 60 Q30 63 33 60" {...traco} strokeWidth={2} />
      <ellipse cx="18" cy="67" rx="4" ry="2.6" fill="#E9867A" opacity="0.8" />
      <ellipse cx="33" cy="67" rx="4" ry="2.6" fill="#E9867A" opacity="0.8" />
      <path d="M23 70 Q26 72 29 70" {...traco} strokeWidth={1.8} />
    </>
  ),
}

/** Personagem do baralho infantil. */
export function Personagem({ emocao, className = '' }: { emocao: IdEmocao; className?: string }) {
  const e = EMOCOES[emocao]
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label={`Personagem da ${e.nome}`}>
      {PERSONAGENS[emocao](e.cor, e.corClara)}
    </svg>
  )
}

const SIMBOLOS: Record<IdEmocao, React.ReactNode> = {
  alegria: (
    <>
      <circle cx="50" cy="50" r="14" />
      <path d="M50 18 V26 M50 74 V82 M18 50 H26 M74 50 H82 M27 27 L33 33 M67 67 L73 73 M27 73 L33 67 M67 33 L73 27" fill="none" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  tristeza: <path d="M50 18 Q30 48 30 60 A20 20 0 0 0 70 60 Q70 48 50 18 Z" />,
  raiva: <path d="M54 16 L30 54 H48 L42 84 L70 42 H52 Z" />,
  medo: <path d="M50 16 L76 26 V48 Q76 72 50 84 Q24 72 24 48 V26 Z" fill="none" strokeWidth="6" strokeLinejoin="round" />,
  nojo: <path d="M22 44 Q32 32 42 44 T62 44 T82 44 M22 62 Q32 50 42 62 T62 62 T82 62" fill="none" strokeWidth="6" strokeLinecap="round" />,
  ansiedade: <path d="M50 50 m0 -4 a4 4 0 1 1 -4 4 a10 10 0 0 1 10 -10 a16 16 0 0 1 16 16 a22 22 0 0 1 -22 22 a28 28 0 0 1 -28 -28" fill="none" strokeWidth="5.5" strokeLinecap="round" />,
  inveja: (
    <>
      <circle cx="40" cy="50" r="20" fill="none" strokeWidth="6" />
      <circle cx="60" cy="50" r="20" />
    </>
  ),
  tedio: <path d="M24 36 H76 M24 50 H64 M24 64 H52" fill="none" strokeWidth="6" strokeLinecap="round" />,
  vergonha: <path d="M60 20 A30 30 0 1 0 60 80 A22 30 0 1 1 60 20 Z" />,
}

/** Símbolo da emoção no baralho para adultos. */
export function Simbolo({ emocao, className = '' }: { emocao: IdEmocao; className?: string }) {
  const e = EMOCOES[emocao]
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label={`Símbolo da ${e.nome}`} fill={e.cor} stroke={e.cor}>
      {SIMBOLOS[emocao]}
    </svg>
  )
}
