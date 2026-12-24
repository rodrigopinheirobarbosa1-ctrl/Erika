import { EMOCOES, type GuiaBaralho, type IdEmocao } from '@/lib/baralhos'
import { RODAPE, margensGrafica } from './carta'
import { Personagem, Simbolo } from './desenhos'
import { FlorDasEmocoes } from './logo'

// Cartas-guia da PROFISSIONAL: mesmo tamanho das cartas do baralho (63 x 88
// mm), para ficarem juntas na caixa. Uma por emoção (3 degraus de perguntas)
// + "Como começar" e "Quando a pessoa (ou a criança) trava" (dividida em partes se precisar).

type Secao = { titulo: string; itens: string[] }
export type DadosCartaGuia = { id: string; titulo: string; emocao: IdEmocao | null; secoes: Secao[] }

/** Itens por carta nas listas gerais, para o texto caber no tamanho da carta. */
const POR_CARTA = 5

export function montarCartasGuia(guia: GuiaBaralho, infantil = false): DadosCartaGuia[] {
  const partes = (lista: string[]) => {
    // Divide em partes do mesmo tamanho (8 itens = 4 + 4, não 5 + 3).
    const n = Math.ceil(lista.length / POR_CARTA)
    const tam = Math.ceil(lista.length / n)
    return Array.from({ length: n }, (_, i) => lista.slice(i * tam, (i + 1) * tam))
  }
  const gerais = (id: string, titulo: string, lista: string[]): DadosCartaGuia[] => {
    const ps = partes(lista)
    return ps.map((itens, i) => ({ id: `${id}-${i + 1}`, titulo: ps.length > 1 ? `${titulo} (${i + 1}/${ps.length})` : titulo, emocao: null, secoes: [{ titulo: '', itens }] }))
  }
  return [
    ...gerais('comecar', 'Como começar', guia.comecar),
    ...gerais('trava', infantil ? 'Quando a criança trava' : 'Quando a pessoa trava', guia.quandoTrava),
    ...(Object.keys(guia.porNaipe) as IdEmocao[]).map((e) => ({
      id: `guia-${e}`,
      titulo: EMOCOES[e].nome,
      emocao: e,
      secoes: [
        { titulo: '1. Fáceis (sim/não, escolher)', itens: guia.porNaipe[e].faceis },
        { titulo: '2. Sem palavras', itens: guia.porNaipe[e].semPalavras },
        { titulo: '3. Para aprofundar', itens: guia.porNaipe[e].aprofundar },
      ],
    })),
  ]
}

export function CartaGuia({ dados, nomeBaralho, infantil, sangria }: { dados: DadosCartaGuia; nomeBaralho: string; infantil: boolean; sangria?: number }) {
  const g = sangria !== undefined ? margensGrafica(sangria) : null
  const e = dados.emocao ? EMOCOES[dados.emocao] : null
  const cor = e?.cor ?? '#6b4335'
  const geral = !dados.emocao
  return (
    <article
      className={`carta-baralho relative flex flex-col overflow-hidden bg-white leading-snug text-stone-800 ${g ? '' : 'h-[335px] w-[240px] rounded-[14px] border-2'}`}
      style={g ? g.cartao : { borderColor: '#5a3a2e' }}
    >
      <header className="flex items-center justify-between bg-[#5a3a2e] px-3 py-1.5 text-white" style={g?.topo}>
        <span className="text-[13px] font-semibold uppercase tracking-wide">Guia</span>
        <span className="text-[10.5px] opacity-90">para a profissional</span>
      </header>
      <div className={`flex items-center gap-2 px-3 ${geral ? 'pt-2' : 'pt-1'}`} style={{ color: cor, ...g?.meio }}>
        {dados.emocao ? (
          infantil ? <Personagem emocao={dados.emocao} className="h-7 w-7 shrink-0" /> : <Simbolo emocao={dados.emocao} className="h-6 w-6 shrink-0" />
        ) : (
          <FlorDasEmocoes infantil={infantil} className="h-8 w-8 shrink-0" />
        )}
        <h3 className={`font-serif font-semibold leading-tight ${geral ? 'text-[17px]' : 'text-[15px]'}`}>{dados.titulo}</h3>
      </div>
      <div className={`flex-1 space-y-1 px-3 pb-5 pt-1 ${geral ? 'text-[10.8px]' : 'text-[9.7px] leading-[1.28]'}`} style={{ ...g?.meio, ...g?.folgaBase }}>
        {dados.secoes.map((s) => (
          <div key={s.titulo || 'lista'}>
            {s.titulo && (
              <p className="text-[0.92em] font-bold uppercase tracking-wide" style={{ color: cor }}>
                {s.titulo}
              </p>
            )}
            <ul className={geral ? 'space-y-1' : 'space-y-px'}>
              {s.itens.map((t) => (
                <li key={t} className="flex gap-1">
                  <span style={{ color: cor }}>•</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <footer className="absolute inset-x-0 bottom-[5px] whitespace-nowrap px-3 text-center text-[8.7px] text-stone-500" style={g?.base}>
        {nomeBaralho} · {RODAPE}
      </footer>
    </article>
  )
}
