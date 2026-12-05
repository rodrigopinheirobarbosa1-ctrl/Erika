import type { Atividade, Frente, Usuario } from '@prisma/client'
import Link from '@/components/link'
import { formatarData, formatarDataHora } from '@/lib/formatos'
import { diasDeAtraso, situacao, ROTULO_SITUACAO } from '@/lib/atividades'
import { Etiqueta } from '@/components/ui'
import { faltaParaPostar } from '@/lib/postagens'
import { BotaoEnviar, Formulario } from '@/components/form'
import { concluirAtividade, desfazerConclusao } from '@/app/sistema/(restrito)/atividades/actions'

/** Posts do Instagram ligados à atividade (só o necessário para o atalho). */
export const POSTS_DA_ATIVIDADE = {
  where: { ativo: true },
  orderBy: [{ data: 'asc' as const }, { ordem: 'asc' as const }],
  select: { id: true, titulo: true, postadaEm: true, legenda: true, formato: true, _count: { select: { arquivos: true } } },
}
type PostResumo = { id: string; titulo: string; postadaEm: Date | null; legenda: string | null; formato: string; _count: { arquivos: number } }

export type AtividadeCompleta = Atividade & {
  frente: Pick<Frente, 'id' | 'titulo'> | null
  responsavel: Pick<Usuario, 'id' | 'nome'> | null
  postagens?: PostResumo[]
}

const TOM = { FEITA: 'verde', ATRASADA: 'vermelho', HOJE: 'amarelo', ANDAMENTO: 'azul', PROXIMA: 'cinza', FUTURA: 'cinza', SEM_DATA: 'cinza' } as const

/** Uma atividade: título, quando, de quem, "como fazer" e o botão "Feito". */
export function AtividadeItem({ a, hoje, mostrarFrente = true }: { a: AtividadeCompleta; hoje: string; mostrarFrente?: boolean }) {
  const s = situacao(a, hoje)
  const atraso = diasDeAtraso(a.data, hoje)
  return (
    <li className="py-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className={`font-medium ${a.feitaEm ? 'text-stone-400 line-through' : 'text-stone-800'}`}>{a.titulo}</p>
          <p className="text-xs text-stone-500">
            {a.dataInicio && a.data ? `${formatarData(a.dataInicio).slice(0, 5)} a ${formatarData(a.data).slice(0, 5)}` : a.data ? formatarData(a.data) : 'sem data'}
            {atraso > 0 && !a.feitaEm && <span className="text-red-700"> · {atraso} dia{atraso > 1 ? 's' : ''} de atraso</span>}
            {a.responsavel && ` · ${a.responsavel.nome.split(' ')[0]}`}
            {mostrarFrente && a.frente && ` · ${a.frente.titulo}`}
            {a.repetirDias && ` · repete a cada ${a.repetirDias} dias`}
          </p>
        </div>
        <span className="flex items-center gap-2">
          <Etiqueta tom={TOM[s]}>{ROTULO_SITUACAO[s]}</Etiqueta>
          <Link href={`/sistema/atividades/${a.id}`} className="text-xs text-marca-700 underline">
            editar
          </Link>
        </span>
      </div>

      {a.postagens && a.postagens.length > 0 && (
        <ul className="mt-1 flex flex-wrap gap-2">
          {a.postagens.map((p) => {
            const falta = faltaParaPostar({ formato: p.formato, legenda: p.legenda, arquivos: p._count.arquivos })
            return (
              <li key={p.id}>
                <Link
                  href={`/sistema/instagram/${p.id}`}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs ring-1 ${
                    p.postadaEm ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : falta.length ? 'bg-stone-50 text-stone-600 ring-stone-200' : 'bg-marca-50 text-marca-700 ring-marca-200'
                  }`}
                >
                  📷 {a.postagens!.length > 1 ? p.titulo : 'Post do Instagram'}
                  {p.postadaEm ? ' · postado' : falta.length ? ` · falta ${falta.join(' e ')}` : ' · pronto para postar'}
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      {a.detalhe && (
        <details className="mt-1">
          <summary className="cursor-pointer text-xs text-marca-700">Como fazer</summary>
          <p className="mt-1 whitespace-pre-wrap rounded-lg bg-stone-50 p-2 text-sm text-stone-700">{a.detalhe}</p>
        </details>
      )}

      {a.feitaEm ? (
        <div className="mt-1 text-xs text-stone-500">
          <span className="mr-1 inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 font-semibold text-white">✓ Feita</span>
          em {formatarDataHora(a.feitaEm)} por {a.feitaPorNome}
          {a.resultado && <span className="block whitespace-pre-wrap text-stone-700">Resultado: {a.resultado}</span>}
          <Formulario action={desfazerConclusao.bind(null, a.id)} className="mt-1">
            <BotaoEnviar variante="secundario">Desfazer</BotaoEnviar>
          </Formulario>
        </div>
      ) : (
        <details className="mt-2">
          {/* Pendente: círculo vazio "Marcar como feita" (igual ao CEG). Só depois de feita aparece o ✓ verde. */}
          <summary
            title="Toque quando terminar"
            className={`inline-flex cursor-pointer list-none items-center gap-2 rounded-lg border-2 bg-white px-3 py-1.5 text-sm font-semibold ${
              s === 'ATRASADA' ? 'border-red-400 text-red-700 hover:bg-red-50' : 'border-stone-300 text-stone-700 hover:bg-stone-100'
            }`}
          >
            <span className="text-xl leading-none">○</span> Marcar como feita
          </summary>
          <Formulario action={concluirAtividade.bind(null, a.id)} className="mt-2 space-y-2 rounded-lg border border-stone-200 p-3">
            <label className="block">
              <span className="rotulo">Resultado (opcional)</span>
              <textarea name="resultado" rows={2} className="campo" placeholder="Ex.: 3 doulas responderam; categoria trocada" />
            </label>
            <label className="block">
              <span className="rotulo">Próximo passo (opcional)</span>
              <input name="proximoPasso" maxLength={200} className="campo" placeholder="Vira uma atividade nova, sem data" />
            </label>
            <BotaoEnviar>Confirmar</BotaoEnviar>
          </Formulario>
        </details>
      )}
    </li>
  )
}
