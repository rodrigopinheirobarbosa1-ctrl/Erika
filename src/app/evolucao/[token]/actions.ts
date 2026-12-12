'use server'

import { headers } from 'next/headers'
import { db } from '@/lib/db'
import { ipDaRequisicao } from '@/lib/auth'
import { criptografar } from '@/lib/cripto'
import { minutosDeBloqueio, registrarErro } from '@/lib/limite-tentativas'
import { MODELOS_EVOLUCAO } from '@/lib/evolucao/modelo'
import { lerRespostasEvolucao } from '@/lib/evolucao/respostas'
import type { EstadoForm } from '@/components/form'

const MAXIMO_ENVIOS = 10

/** Envio da entrevista de evolução pela paciente (página pública: vale o link). */
export async function enviarEntrevista(token: string, _e: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const ip = ipDaRequisicao(await headers()) ?? 'local'
  const chave = `evolucao|${ip}`
  if ((await minutosDeBloqueio(chave, MAXIMO_ENVIOS)) > 0) return { erro: 'Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.' }

  const e = await db.entrevistaEvolucao.findUnique({ where: { token } })
  if (!e || e.status !== 'PENDENTE' || !e.expiraEm || e.expiraEm < new Date()) {
    await registrarErro(chave)
    return { erro: 'Este link não está mais disponível. Peça um novo à psicóloga.' }
  }
  const queixas = await db.queixaEvolucao.findMany({ where: { pacienteId: e.pacienteId, encerradaEm: null }, select: { id: true } })
  const lido = lerRespostasEvolucao(MODELOS_EVOLUCAO[e.modeloVersao], dados, queixas.map((q) => q.id), false)
  if ('erro' in lido) return { erro: 'Marque ao menos uma nota de 0 a 10 antes de enviar.' }

  // updateMany com status PENDENTE: se dois envios chegarem juntos, só um vale.
  const { count } = await db.entrevistaEvolucao.updateMany({
    where: { id: e.id, status: 'PENDENTE' },
    data: { status: 'RESPONDIDA', respostasCripto: criptografar(JSON.stringify(lido.respostas)), respondidaEm: new Date(), ip },
  })
  if (count === 0) return { erro: 'Estas respostas já foram enviadas.' }
  await registrarErro(chave) // conta o envio no limite por aparelho
  return { ok: 'enviada' }
}
