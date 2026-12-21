import { EMOCOES, IDS_EMOCOES } from '@/lib/baralhos'

// Logo da linha de baralhos (original): uma flor de 9 pétalas, uma cor por
// emoção. No infantil o miolo sorri; no adulto o miolo é liso.

export function FlorDasEmocoes({ infantil, className = '' }: { infantil: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label="Flor das emoções">
      {IDS_EMOCOES.map((e, i) => (
        <ellipse key={e} cx="50" cy="24" rx="10" ry="19" fill={EMOCOES[e].cor} transform={`rotate(${i * 40} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="15" fill="#FBF3EA" />
      {infantil ? (
        <g fill="#3b2a24">
          <circle cx="45" cy="47" r="2" />
          <circle cx="55" cy="47" r="2" />
          <path d="M44 53 Q50 59 56 53" fill="none" stroke="#3b2a24" strokeWidth="2" strokeLinecap="round" />
        </g>
      ) : (
        <circle cx="50" cy="50" r="5" fill="#6b4335" />
      )}
    </svg>
  )
}

/**
 * Bolinhas do verso: posições fixas (iguais em todas as cartas), só dentro da
 * moldura e fora do miolo onde ficam a flor e o nome.
 */
function bolinhas(L: number, A: number, m: number): [number, number, number][] {
  const out: [number, number, number][] = []
  for (let i = 0; out.length < 26 && i < 400; i++) {
    const x = m + 8 + (((i * 7919) % 997) / 997) * (L - 2 * m - 16)
    const y = m + 8 + (((i * 104729) % 991) / 991) * (A - 2 * m - 16)
    const miolo = (x > L * 0.12 && x < L * 0.88 && y > A * 0.18 && y < A * 0.8) || y > A - m - 30
    if (!miolo && out.every(([a, b]) => Math.hypot(a - x, b - y) > 22)) out.push([x, y, 3 + (i % 3)])
  }
  return out
}

/** Verso das cartas: igual em todas as cartas do baralho. */
export function VersoCarta({ nome, subtitulo, infantil, sangria }: { nome: string; subtitulo: string; infantil: boolean; sangria?: number }) {
  const escuro = !infantil
  // Arquivo para gráfica: cresce `s` de cada lado, sem borda; moldura e texto a ~5 mm do corte.
  const s = sangria ?? 0
  const grafica = sangria !== undefined
  const L = 240 + 2 * s
  const A = 335 + 2 * s
  const m = grafica ? s + 18 : 10
  return (
    <article
      className={`carta-baralho relative flex flex-col items-center justify-center overflow-hidden text-center ${grafica ? '' : 'h-[335px] w-[240px] rounded-[14px] border-2'}`}
      style={{ backgroundColor: escuro ? '#5a3a2e' : '#FBF3EA', borderColor: escuro ? '#5a3a2e' : '#E2C9B5', ...(grafica ? { width: L, height: A } : {}) }}
    >
      {/* Confete de bolinhas nas 9 cores, fixo (sem sorteio) para todas as cartas iguais. */}
      <svg viewBox={`0 0 ${L} ${A}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
        {bolinhas(L, A, m).map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={EMOCOES[IDS_EMOCOES[i % 9]].cor} opacity={escuro ? 0.4 : 0.28} />
        ))}
        <rect x={m} y={m} width={L - 2 * m} height={A - 2 * m} rx="10" fill="none" stroke={escuro ? '#E2C9B5' : '#C9A88F'} strokeWidth="1.5" strokeDasharray="4 4" />
      </svg>
      <div className="relative flex flex-col items-center px-4">
        <FlorDasEmocoes infantil={infantil} className="h-32 w-32" />
        <p className="mt-2 font-serif text-[26px] font-semibold leading-tight" style={{ color: escuro ? '#FBF3EA' : '#6b4335' }}>
          {nome}
        </p>
        <p className="text-[12px]" style={{ color: escuro ? '#E2C9B5' : '#8a6a5c' }}>
          {subtitulo}
        </p>
      </div>
      <p className="absolute text-[10px]" style={{ color: escuro ? '#E2C9B5' : '#8a6a5c', bottom: m + 6 }}>
        Érika Dias · Psicóloga · CRP 01/31768
      </p>
    </article>
  )
}
