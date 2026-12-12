import { formatarData } from '@/lib/formatos'
import { tipoQueixa } from '@/lib/evolucao/catalogo'
import type { ModeloEvolucao } from '@/lib/evolucao/modelo'
import { CLASSES, corCalor, mediaQueixas, RAMPA_CALOR, resumirSerie, type ResumoSerie } from '@/lib/evolucao/respostas'
import type { EntrevistaAberta, QueixaAberta } from '@/lib/evolucao/dados'
import { Etiqueta } from '@/components/ui'

/**
 * Escala de 0 a 10 em botões (rádio). "Não perguntado" vem marcado: a nota só
 * conta se alguém escolher um número.
 */
export function EscalaNota({
  nome,
  rotulo,
  dica,
  publico = false,
  minimo,
  maximo,
}: {
  nome: string
  rotulo: string
  dica?: string
  publico?: boolean
  minimo: string
  maximo: string
}) {
  const pilula = publico
    ? 'peer-checked:border-terracota peer-checked:bg-terracota peer-focus-visible:ring-terracota/40'
    : 'peer-checked:border-marca-600 peer-checked:bg-marca-600 peer-focus-visible:ring-marca-300'
  return (
    <fieldset>
      <legend className={publico ? 'mb-1.5 block text-[0.95rem] text-tinta' : 'rotulo'}>{rotulo}</legend>
      {dica && <p className="-mt-1 mb-1.5 text-xs italic text-stone-500">{dica}</p>}
      <div className="flex flex-wrap items-center gap-1.5">
        {Array.from({ length: 11 }, (_, n) => (
          <label key={n} className="cursor-pointer">
            <input type="radio" name={nome} value={n} className="peer sr-only" />
            <span
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 bg-white text-sm text-stone-700 transition peer-checked:text-white peer-focus-visible:ring-2 ${pilula}`}
            >
              {n}
            </span>
          </label>
        ))}
        <label className="ml-1 cursor-pointer">
          <input type="radio" name={nome} value="" defaultChecked className="peer sr-only" />
          <span className="inline-flex h-9 items-center rounded-full border border-dashed border-stone-300 px-3 text-xs text-stone-500 peer-checked:border-stone-500 peer-checked:bg-stone-100 peer-focus-visible:ring-2">
            {publico ? 'Prefiro não responder' : 'Não perguntado'}
          </span>
        </label>
      </div>
      <p className="mt-1 flex justify-between text-[11px] text-stone-400 sm:max-w-[27rem]">
        <span>0 = {minimo}</span>
        <span>10 = {maximo}</span>
      </p>
    </fieldset>
  )
}

/** Escala de percepção de mudança (1 a 7). */
export function EscalaPercepcao({ modelo, publico = false }: { modelo: ModeloEvolucao; publico?: boolean }) {
  const marcado = publico ? 'peer-checked:border-terracota peer-checked:bg-terracota' : 'peer-checked:border-marca-600 peer-checked:bg-marca-600'
  return (
    <fieldset>
      <legend className={publico ? 'mb-1.5 block text-[0.95rem] text-tinta' : 'rotulo'}>{modelo.percepcao.pergunta}</legend>
      <div className="flex flex-wrap gap-1.5">
        {modelo.percepcao.opcoes.map((o, i) => (
          <label key={o} className="cursor-pointer">
            <input type="radio" name="percepcao" value={i + 1} className="peer sr-only" />
            <span className={`inline-block rounded-full border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-700 transition peer-checked:text-white peer-focus-visible:ring-2 ${marcado}`}>
              {o}
            </span>
          </label>
        ))}
        <label className="cursor-pointer">
          <input type="radio" name="percepcao" value="" defaultChecked className="peer sr-only" />
          <span className="inline-block rounded-full border border-dashed border-stone-300 px-3 py-1.5 text-xs text-stone-500 peer-checked:border-stone-500 peer-checked:bg-stone-100">
            {publico ? 'Prefiro não responder' : 'Não perguntado'}
          </span>
        </label>
      </div>
    </fieldset>
  )
}

type Linha = { chave: string; rotulo: string; detalhe?: string; encerrada?: boolean; valores: (number | null)[] }

/** Linhas do mapa: queixas (as encerradas por último) e áreas gerais. */
export function montarLinhas(queixas: QueixaAberta[], entrevistas: EntrevistaAberta[], modelo: ModeloEvolucao) {
  const linhasQueixas: Linha[] = [...queixas]
    .sort((a, b) => Number(!!a.encerradaEm) - Number(!!b.encerradaEm))
    .map((q) => ({
      chave: `q-${q.id}`,
      rotulo: q.texto,
      detalhe: tipoQueixa(q.tipo).nome,
      encerrada: !!q.encerradaEm,
      valores: entrevistas.map((e) => e.respostas.queixas[q.id] ?? null),
    }))
  const linhasAreas: Linha[] = modelo.areas.map((a) => ({
    chave: `a-${a.id}`,
    rotulo: a.rotulo,
    valores: entrevistas.map((e) => e.respostas.areas[a.id] ?? null),
  }))
  const indice = entrevistas.map((e) => mediaQueixas(e.respostas))
  return { linhasQueixas, linhasAreas, indice }
}

function Celula({ valor, titulo }: { valor: number | null; titulo: string }) {
  if (valor === null)
    return (
      <td className="border-2 border-white p-0 text-center" title={`${titulo}: não perguntado`}>
        <span className="block min-w-[2.75rem] py-2 text-xs text-stone-300">–</span>
      </td>
    )
  const c = corCalor(valor)
  return (
    <td className="border-2 border-white p-0 text-center" title={`${titulo}: ${valor} de 10`}>
      <span className="block min-w-[2.75rem] rounded-md py-2 text-sm font-semibold tabular-nums" style={{ background: c.fundo, color: c.texto }}>
        {valor}
      </span>
    </td>
  )
}

export function EtiquetaClasse({ r }: { r: ResumoSerie }) {
  const c = CLASSES[r.classe]
  return (
    <Etiqueta tom={c.tom}>
      <span aria-hidden="true" className="mr-1 text-[10px]">{c.icone}</span>
      {c.texto}
    </Etiqueta>
  )
}

function Evolucao({ valores }: { valores: (number | null)[] }) {
  const r = resumirSerie(valores)
  return (
    <td className="whitespace-nowrap border-b border-stone-100 py-1.5 pl-3 text-xs text-stone-600">
      {r.base !== null && r.atual !== null && r.medidas > 1 && (
        <span className="mr-2 tabular-nums">
          {r.base} → {r.atual}
          {r.percentual !== null && r.queda !== 0 && <span className="text-stone-400"> ({r.queda! > 0 ? '−' : '+'}{Math.abs(r.percentual)}%)</span>}
        </span>
      )}
      <EtiquetaClasse r={r} />
    </td>
  )
}

/**
 * Mapa de calor: linhas = queixas e áreas, colunas = entrevistas (datas).
 * Quanto mais escura a célula, maior o incômodo. O número fica escrito na
 * célula (a cor nunca é a única informação).
 */
export function MapaCalor({ queixas, entrevistas, modelo }: { queixas: QueixaAberta[]; entrevistas: EntrevistaAberta[]; modelo: ModeloEvolucao }) {
  const { linhasQueixas, linhasAreas, indice } = montarLinhas(queixas, entrevistas, modelo)
  const datas = entrevistas.map((e) => formatarData(e.respondidaEm))
  const bloco = (titulo: string, linhas: Linha[]) =>
    linhas.length > 0 && (
      <>
        <tr>
          <th colSpan={entrevistas.length + 2} className="pb-1 pt-4 text-left text-xs font-semibold uppercase tracking-wide text-stone-500">
            {titulo}
          </th>
        </tr>
        {linhas.map((l) => (
          <tr key={l.chave} className={l.encerrada ? 'opacity-60' : ''}>
            <th scope="row" className="sticky left-0 z-10 min-w-[11rem] max-w-[16rem] bg-white py-1.5 pr-3 text-left align-middle text-sm font-normal text-stone-800">
              {l.rotulo}
              {(l.detalhe || l.encerrada) && (
                <span className="block text-[11px] text-stone-400">
                  {[l.detalhe, l.encerrada && 'encerrada'].filter(Boolean).join(' · ')}
                </span>
              )}
            </th>
            {l.valores.map((v, i) => (
              <Celula key={i} valor={v} titulo={`${datas[i]} · ${l.rotulo}`} />
            ))}
            <Evolucao valores={l.valores} />
          </tr>
        ))}
      </>
    )

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="border-collapse">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 bg-white" />
              {entrevistas.map((e, i) => (
                <th key={e.id} className="px-0.5 pb-1 text-center align-bottom text-[11px] font-medium text-stone-500">
                  {datas[i].slice(0, 5)}
                  <span className="block text-[10px] font-normal text-stone-400">{datas[i].slice(6)}</span>
                  <span className="block text-[10px] font-normal text-stone-400" title={e.origem === 'PACIENTE' ? 'Respondida pela paciente (link)' : 'Feita pela psicóloga na sessão'}>
                    {e.origem === 'PACIENTE' ? 'link' : 'sessão'}
                  </span>
                </th>
              ))}
              <th className="pb-1 pl-3 text-left align-bottom text-[11px] font-medium text-stone-500">1ª → última</th>
            </tr>
          </thead>
          <tbody>
            <tr className="font-semibold">
              <th scope="row" className="sticky left-0 z-10 min-w-[11rem] max-w-[16rem] bg-white py-1.5 pr-3 text-left text-sm text-cacau">
                Índice de incômodo
                <span className="block text-[11px] font-normal text-stone-400">média das queixas</span>
              </th>
              {indice.map((v, i) => (
                <Celula key={i} valor={v} titulo={`${datas[i]} · Índice de incômodo`} />
              ))}
              <Evolucao valores={indice} />
            </tr>
            {bloco('Queixas da paciente', linhasQueixas)}
            {bloco('Áreas gerais', linhasAreas)}
          </tbody>
        </table>
      </div>
      <Legenda />
    </div>
  )
}

export function Legenda() {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-stone-500">
      <span>0 = sem incômodo</span>
      <span className="flex overflow-hidden rounded" aria-hidden="true">
        {RAMPA_CALOR.map((c) => (
          <span key={c} className="h-3 w-4" style={{ background: c }} />
        ))}
      </span>
      <span>10 = incômodo máximo</span>
      <span className="ml-2">· Passe o mouse (ou toque) numa célula para ver a data.</span>
    </div>
  )
}
