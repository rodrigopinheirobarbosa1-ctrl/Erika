import { EMOCOES, TIPOS_CARTA, type Carta, type IdEmocao, type Personagem as TipoPersonagem } from '@/lib/baralhos'
import { Personagem, Simbolo } from './desenhos'
import { FlorDasEmocoes } from './logo'

// Uma carta do baralho, no tamanho de carta de jogo (63 x 88 mm: 240 x 335 px
// na tela e no papel). Serve para a tela, o sorteio e a impressão.

export type DadosCarta = {
  carta: Carta
  emocao: IdEmocao | null
  personagem?: TipoPersonagem
}

/**
 * Medidas do arquivo para gráfica: a carta cresce `s` px de cada lado (sangria)
 * e o texto fica pelo menos ~3 mm para dentro da linha de corte.
 */
export function margensGrafica(s: number) {
  const lado = s + 12
  return {
    cartao: { width: 240 + 2 * s, height: 335 + 2 * s } as const,
    topo: { paddingTop: s + 8, paddingLeft: lado, paddingRight: lado } as const,
    meio: { paddingLeft: lado, paddingRight: lado } as const,
    /** Espaço livre embaixo do conteúdo para o rodapé (que fica por cima do fundo, sem faixa). */
    folgaBase: { paddingBottom: s + 20 } as const,
    base: { bottom: s + 7, paddingLeft: lado, paddingRight: lado } as const,
  }
}

export const RODAPE = 'Érika Dias · Psicóloga · CRP 01/31768'

export function CartaBaralho({
  dados,
  nomeBaralho,
  infantil,
  grande = false,
  sangria,
}: {
  dados: DadosCarta
  nomeBaralho: string
  infantil: boolean
  grande?: boolean
  /** Arquivo para gráfica: px de sangria em volta (sem borda nem canto arredondado; a gráfica corta e arredonda). */
  sangria?: number
}) {
  const { carta, emocao, personagem } = dados
  const e = emocao ? EMOCOES[emocao] : null
  const cor = e?.cor ?? '#6b4335'
  const corClara = e?.corClara ?? '#f3ece7'
  const tipo = TIPOS_CARTA[carta.tipo][infantil ? 'infantil' : 'adultos']
  const conhecer = carta.tipo === 'CONHECER'
  const tamanho = grande ? 'w-[340px] h-[475px] text-[19px]' : 'w-[240px] h-[335px] text-[14px]'
  const g = sangria !== undefined ? margensGrafica(sangria) : null

  return (
    <article
      className={`carta-baralho relative flex flex-col overflow-hidden bg-white leading-snug text-stone-800 ${g ? 'text-[14px]' : `rounded-[14px] border-2 ${tamanho}`}`}
      style={g ? g.cartao : { borderColor: cor }}
    >
      <header className="flex items-center justify-between px-3 py-1.5 font-semibold text-white" style={{ backgroundColor: cor, ...g?.topo }}>
        <span className="uppercase tracking-wide">{e ? e.nome : 'Coringa'}</span>
        <span className="text-[0.85em] font-normal opacity-90">{tipo}</span>
      </header>

      <div
        className="relative flex flex-1 flex-col justify-center px-3 pb-6 pt-2"
        style={{ ...g?.meio, ...g?.folgaBase, backgroundColor: conhecer ? corClara : undefined, backgroundImage: conhecer ? undefined : `linear-gradient(180deg, #fff 55%, ${corClara})` }}
      >
        {/* Desenho grande e clarinho no canto, para a carta não ficar vazia. */}
        {emocao && !conhecer && !infantil && (
          <div className="pointer-events-none absolute -bottom-3 -right-3 opacity-[0.12]" aria-hidden="true">
            {infantil ? <Personagem emocao={emocao} className={grande ? 'h-44 w-44' : 'h-32 w-32'} /> : <Simbolo emocao={emocao} className={grande ? 'h-40 w-40' : 'h-28 w-28'} />}
          </div>
        )}
        {emocao && (
          <div className="relative flex flex-col items-center gap-1">
            {infantil ? (
              <Personagem emocao={emocao} className={conhecer ? (grande ? 'h-36 w-36' : 'h-24 w-24') : grande ? 'h-28 w-28' : 'h-20 w-20'} />
            ) : (
              <Simbolo emocao={emocao} className={conhecer ? (grande ? 'h-32 w-32' : 'h-24 w-24') : grande ? 'h-24 w-24' : 'h-16 w-16'} />
            )}
            {personagem && conhecer && (
              <p className="text-center">
                <strong className="font-serif text-[1.25em]" style={{ color: cor }}>
                  {personagem.nome}
                </strong>
                <span className="block text-[0.85em] text-stone-600">{personagem.quem}</span>
              </p>
            )}
          </div>
        )}
        {!emocao && <FlorDasEmocoes infantil={infantil} className="mx-auto h-16 w-16" />}

        <p className={`relative mt-2 text-center ${conhecer ? '' : 'font-semibold'} ${conhecer ? 'text-[0.9em]' : carta.texto.length > 140 ? 'text-[0.95em]' : 'text-[1.05em]'}`}>
          {carta.texto}
        </p>
        {carta.extras && carta.extras.length > 0 && (
          <ul className="relative mt-2 space-y-0.5 text-[0.86em] text-stone-600">
            {carta.extras.map((x) => (
              <li key={x} className="flex gap-1">
                <span style={{ color: cor }}>•</span>
                <span>{x}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <footer className="absolute inset-x-0 bottom-[5px] whitespace-nowrap px-3 text-center text-[0.62em] text-stone-500" style={g?.base}>
        {nomeBaralho} · {RODAPE}
      </footer>
    </article>
  )
}
