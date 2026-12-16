import { EMOCOES, TIPOS_CARTA, type Carta, type IdEmocao, type Personagem as TipoPersonagem } from '@/lib/baralhos'
import { Personagem, Simbolo } from './desenhos'

// Uma carta do baralho, no tamanho de carta de jogo (63 x 88 mm: 240 x 335 px
// na tela e no papel). Serve para a tela, o sorteio e a impressão.

export type DadosCarta = {
  carta: Carta
  emocao: IdEmocao | null
  personagem?: TipoPersonagem
}

export const RODAPE = 'Érika Dias · Psicóloga · CRP 01/31768'

export function CartaBaralho({
  dados,
  nomeBaralho,
  infantil,
  grande = false,
}: {
  dados: DadosCarta
  nomeBaralho: string
  infantil: boolean
  grande?: boolean
}) {
  const { carta, emocao, personagem } = dados
  const e = emocao ? EMOCOES[emocao] : null
  const cor = e?.cor ?? '#6b4335'
  const corClara = e?.corClara ?? '#f3ece7'
  const tipo = TIPOS_CARTA[carta.tipo][infantil ? 'infantil' : 'adultos']
  const conhecer = carta.tipo === 'CONHECER'
  const tamanho = grande ? 'w-[340px] h-[475px] text-[15px]' : 'w-[240px] h-[335px] text-[12.5px]'

  return (
    <article
      className={`carta-baralho relative flex flex-col overflow-hidden rounded-[14px] border-2 bg-white leading-snug text-stone-800 ${tamanho}`}
      style={{ borderColor: cor }}
    >
      <header className="flex items-center justify-between px-3 py-1.5 font-semibold text-white" style={{ backgroundColor: cor }}>
        <span className="uppercase tracking-wide">{e ? e.nome : 'Coringa'}</span>
        <span className="text-[0.85em] font-normal opacity-90">{tipo}</span>
      </header>

      <div className="flex flex-1 flex-col px-3 pb-2 pt-2" style={{ backgroundColor: conhecer ? corClara : undefined }}>
        {emocao && (conhecer || infantil) && (
          <div className={`flex items-center gap-2 ${conhecer ? 'flex-col' : ''}`}>
            {infantil ? (
              <Personagem emocao={emocao} className={conhecer ? (grande ? 'h-40 w-40' : 'h-28 w-28') : grande ? 'h-14 w-14' : 'h-10 w-10'} />
            ) : (
              <Simbolo emocao={emocao} className={grande ? 'h-28 w-28' : 'h-20 w-20'} />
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
        {!emocao && <div className="text-center text-[2.2em] leading-none" style={{ color: cor }}>✦</div>}

        <p className={`mt-1.5 ${conhecer ? 'text-center' : 'font-medium'} ${conhecer || carta.texto.length > 150 ? '' : 'text-[1.08em]'}`}>
          {carta.texto}
        </p>
        {carta.extras && carta.extras.length > 0 && (
          <ul className="mt-1.5 space-y-0.5 text-[0.92em] text-stone-600">
            {carta.extras.map((x) => (
              <li key={x} className="flex gap-1">
                <span style={{ color: cor }}>•</span>
                <span>{x}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <footer className="border-t px-3 py-1 whitespace-nowrap text-center text-[0.62em] text-stone-500" style={{ borderColor: corClara }}>
        {nomeBaralho} · {RODAPE}
      </footer>
    </article>
  )
}
