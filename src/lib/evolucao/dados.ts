import 'server-only'
import { db } from '@/lib/db'
import { descriptografar } from '@/lib/cripto'
import type { RespostasEvolucao } from './respostas'

export type QueixaAberta = { id: string; tipo: string; texto: string; encerradaEm: Date | null; criadaEm: Date }
export type EntrevistaAberta = {
  id: string
  origem: 'PSICOLOGA' | 'PACIENTE'
  respondidaEm: Date
  autorNome: string
  respostas: RespostasEvolucao
}

/** Tudo da evolução de uma paciente, já descriptografado (só para quem vê dado clínico). */
export async function carregarEvolucao(pacienteId: string) {
  const [queixas, entrevistas, sessoes] = await Promise.all([
    db.queixaEvolucao.findMany({ where: { pacienteId }, orderBy: { criadaEm: 'asc' } }),
    db.entrevistaEvolucao.findMany({ where: { pacienteId }, orderBy: [{ respondidaEm: 'asc' }, { criadoEm: 'asc' }] }),
    db.atendimento.findMany({ where: { pacienteId, status: 'REALIZADO' }, select: { inicio: true } }),
  ])
  const respondidas: EntrevistaAberta[] = entrevistas
    .filter((e) => e.status === 'RESPONDIDA' && e.respostasCripto && e.respondidaEm)
    .map((e) => ({
      id: e.id,
      origem: e.origem,
      respondidaEm: e.respondidaEm!,
      autorNome: e.autorNome,
      respostas: JSON.parse(descriptografar(e.respostasCripto)!) as RespostasEvolucao,
    }))
  const ultima = respondidas.at(-1)?.respondidaEm
  // Sessões realizadas depois do dia da última entrevista.
  const sessoesDesde = ultima ? sessoes.filter((s) => s.inicio > ultima).length : sessoes.length
  return {
    queixas: queixas.map<QueixaAberta>((q) => ({ id: q.id, tipo: q.tipo, texto: descriptografar(q.textoCripto) ?? '', encerradaEm: q.encerradaEm, criadaEm: q.criadaEm })),
    respondidas,
    pendente: entrevistas.find((e) => e.status === 'PENDENTE' && e.expiraEm && e.expiraEm > new Date()) ?? null,
    desconsideradas: entrevistas
      .filter((e) => e.status === 'DESCONSIDERADA')
      .map((e) => ({ id: e.id, respondidaEm: e.respondidaEm, origem: e.origem, motivo: descriptografar(e.motivoCripto) ?? '' })),
    sessoesDesde,
  }
}
