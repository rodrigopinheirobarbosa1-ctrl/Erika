import { db } from '@/lib/db'
import { exigirEvolucao } from '@/lib/auth'
import { auditar } from '@/lib/audit'
import { descriptografar } from '@/lib/cripto'
import { formatarData } from '@/lib/formatos'
import { mediaQueixas, proximaEntrevista, resumirSerie, type RespostasEvolucao } from '@/lib/evolucao/respostas'
import Link from '@/components/link'
import { EtiquetaClasse } from '@/components/evolucao'
import { Cabecalho, Cartao, Etiqueta, LinkBotao, Vazio } from '@/components/ui'

/** Visão geral: quem está na hora de nova entrevista e como cada paciente está evoluindo. */
export default async function VisaoEvolucao() {
  const usuario = await exigirEvolucao()
  await auditar({ usuario, acao: 'VISUALIZAR', entidade: 'Evolucao', resumo: 'Abriu a visão geral da evolução das pacientes' })

  const pacientes = await db.paciente.findMany({
    where: { status: 'ATIVO' },
    orderBy: { nome: 'asc' },
    select: {
      id: true,
      nome: true,
      nomeSocial: true,
      entrevistaCadaSessoes: true,
      queixasEvolucao: { where: { encerradaEm: null }, select: { id: true } },
      entrevistasEvolucao: {
        where: { status: { in: ['RESPONDIDA', 'PENDENTE'] } },
        orderBy: { respondidaEm: 'asc' },
        select: { status: true, respondidaEm: true, respostasCripto: true, expiraEm: true },
      },
      atendimentos: { where: { status: 'REALIZADO' }, select: { inicio: true } },
    },
  })

  const linhas = pacientes.map((p) => {
    const respondidas = p.entrevistasEvolucao.filter((e) => e.status === 'RESPONDIDA' && e.respostasCripto && e.respondidaEm)
    const respostas = respondidas.map((e) => JSON.parse(descriptografar(e.respostasCripto)!) as RespostasEvolucao)
    const ultima = respondidas.at(-1)?.respondidaEm ?? null
    const sessoesDesde = ultima ? p.atendimentos.filter((a) => a.inicio > ultima).length : p.atendimentos.length
    return {
      p,
      ultima,
      total: respondidas.length,
      indice: resumirSerie(respostas.map((r) => mediaQueixas(r))),
      proxima: proximaEntrevista(sessoesDesde, p.entrevistaCadaSessoes, respondidas.length > 0),
      linkPendente: p.entrevistasEvolucao.some((e) => e.status === 'PENDENTE' && e.expiraEm && e.expiraEm > new Date()),
    }
  })
  // Primeiro quem está na hora de nova entrevista.
  linhas.sort((a, b) => Number(b.proxima.hora) - Number(a.proxima.hora))

  return (
    <div className="mx-auto max-w-5xl">
      <Cabecalho
        titulo="Evolução das pacientes"
        descricao="Entrevistas periódicas, índice de incômodo (0 a 10, menor é melhor) e quem está na hora de uma nova entrevista. Pacientes ativas."
        acoes={<LinkBotao href="/sistema/evolucao/tipos">Tipos de queixa e materiais</LinkBotao>}
      />
      <Cartao>
        {linhas.length === 0 ? (
          <Vazio texto="Nenhuma paciente ativa." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-stone-500">
                  <th className="py-2 pr-3">Paciente</th>
                  <th className="py-2 pr-3">Entrevistas</th>
                  <th className="py-2 pr-3">Índice (1ª → atual)</th>
                  <th className="py-2 pr-3">Evolução</th>
                  <th className="py-2">Próxima</th>
                </tr>
              </thead>
              <tbody>
                {linhas.map(({ p, ultima, total, indice, proxima, linkPendente }) => (
                  <tr key={p.id} className="border-t border-stone-100 align-top">
                    <td className="py-2 pr-3">
                      <Link href={`/sistema/pacientes/${p.id}/evolucao`} className="font-medium text-marca-700 hover:underline">
                        {p.nomeSocial || p.nome}
                      </Link>
                      <span className="block text-xs text-stone-400">{p.queixasEvolucao.length} queixa(s) acompanhada(s)</span>
                    </td>
                    <td className="py-2 pr-3 tabular-nums">
                      {total}
                      {ultima && <span className="block text-xs text-stone-400">última {formatarData(ultima)}</span>}
                    </td>
                    <td className="py-2 pr-3 tabular-nums">{indice.base === null ? '—' : indice.medidas > 1 ? `${indice.base} → ${indice.atual}` : indice.base}</td>
                    <td className="py-2 pr-3">
                      <EtiquetaClasse r={indice} />
                    </td>
                    <td className="py-2 text-xs text-stone-600">
                      {linkPendente ? <Etiqueta tom="azul">Link enviado, aguardando</Etiqueta> : proxima.hora ? <Etiqueta tom="amarelo">Fazer agora</Etiqueta> : null}
                      <span className="mt-1 block">{proxima.texto}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Cartao>
    </div>
  )
}
