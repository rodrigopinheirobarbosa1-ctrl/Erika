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

/** Verso das cartas: igual em todas as cartas do baralho. */
export function VersoCarta({ nome, subtitulo, infantil }: { nome: string; subtitulo: string; infantil: boolean }) {
  const escuro = !infantil
  return (
    <article
      className="carta-baralho relative flex h-[335px] w-[240px] flex-col items-center justify-center overflow-hidden rounded-[14px] border-2 text-center"
      style={{ backgroundColor: escuro ? '#5a3a2e' : '#FBF3EA', borderColor: escuro ? '#5a3a2e' : '#E2C9B5' }}
    >
      {/* Confete de bolinhas nas 9 cores, fixo (sem sorteio) para todas as cartas iguais. */}
      <svg viewBox="0 0 240 335" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {Array.from({ length: 36 }, (_, i) => {
          const e = IDS_EMOCOES[i % 9]
          const x = ((i * 67) % 220) + 10
          const y = ((i * 113) % 315) + 10
          return <circle key={i} cx={x} cy={y} r={3 + (i % 3)} fill={EMOCOES[e].cor} opacity={escuro ? 0.35 : 0.22} />
        })}
        <rect x="10" y="10" width="220" height="315" rx="10" fill="none" stroke={escuro ? '#E2C9B5' : '#C9A88F'} strokeWidth="1.5" strokeDasharray="4 4" />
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
      <p className="absolute bottom-4 text-[10px]" style={{ color: escuro ? '#E2C9B5' : '#8a6a5c' }}>
        Érika Dias · Psicóloga · CRP 01/31768
      </p>
    </article>
  )
}
