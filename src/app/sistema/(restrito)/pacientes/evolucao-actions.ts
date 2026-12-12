'use server'

import { randomBytes } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { db } from '@/lib/db'
import { exigirEvolucaoAction } from '@/lib/auth'
import { auditar } from '@/lib/audit'
import { criptografar, descriptografar } from '@/lib/cripto'
import { localParaUtc, hojeLocal } from '@/lib/horario'
import { registraEvolucao } from '@/lib/permissoes'
import { ehTipoQueixa, tipoQueixa } from '@/lib/evolucao/catalogo'
import { MODELO_EVOLUCAO_ATUAL } from '@/lib/evolucao/modelo'
import { lerRespostasEvolucao } from '@/lib/evolucao/respostas'
import type { EstadoForm } from '@/components/form'

const PRAZO_LINK_DIAS = 7
const SO_PSICOLOGA = 'Só a psicóloga registra a evolução das pacientes.'

async function nomePaciente(id: string) {
  const p = await db.paciente.findUnique({ where: { id }, select: { nome: true } })
  return p?.nome ?? null
}

function atualizar(pacienteId: string) {
  revalidatePath(`/sistema/pacientes/${pacienteId}`, 'layout')
  revalidatePath('/sistema/evolucao')
}

const esquemaQueixa = z.object({
  tipo: z.string().refine(ehTipoQueixa, 'Escolha o tipo de queixa.'),
  texto: z.string().trim().max(200, 'Escreva a queixa em até 200 letras.').optional(),
})

export async function adicionarQueixa(pacienteId: string, _e: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const usuario = await exigirEvolucaoAction()
  if (!registraEvolucao(usuario.papel)) return { erro: SO_PSICOLOGA }
  const r = esquemaQueixa.safeParse(Object.fromEntries(dados.entries()))
  if (!r.success) return { erro: r.error.issues[0].message }
  const tipo = tipoQueixa(r.data.tipo)
  const texto = r.data.texto || (tipo.id === 'outra' ? '' : tipo.nome)
  if (!texto) return { erro: 'Escreva a queixa com as palavras da paciente.' }
  const nome = await nomePaciente(pacienteId)
  if (!nome) return { erro: 'Paciente não encontrada.' }
  const ativas = await db.queixaEvolucao.findMany({ where: { pacienteId, encerradaEm: null }, select: { textoCripto: true } })
  const igual = (t: string) => t.trim().toLocaleLowerCase('pt-BR')
  if (ativas.some((q) => igual(descriptografar(q.textoCripto) ?? '') === igual(texto))) return { erro: 'Esta queixa já está sendo acompanhada.' }
  await db.queixaEvolucao.create({ data: { pacienteId, tipo: tipo.id, textoCripto: criptografar(texto)! } })
  await auditar({ usuario, acao: 'CRIAR', entidade: 'Evolucao', entidadeId: pacienteId, resumo: `Incluiu uma queixa acompanhada de ${nome}` })
  atualizar(pacienteId)
  return { ok: 'Queixa incluída.' }
}

export async function encerrarQueixa(queixaId: string, _e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirEvolucaoAction()
  if (!registraEvolucao(usuario.papel)) return { erro: SO_PSICOLOGA }
  const q = await db.queixaEvolucao.findUnique({ where: { id: queixaId }, include: { paciente: { select: { nome: true } } } })
  if (!q) return { erro: 'Queixa não encontrada.' }
  await db.queixaEvolucao.update({ where: { id: q.id }, data: { encerradaEm: q.encerradaEm ? null : new Date() } })
  await auditar({
    usuario,
    acao: 'ALTERAR',
    entidade: 'Evolucao',
    entidadeId: q.pacienteId,
    resumo: `${q.encerradaEm ? 'Reabriu' : 'Encerrou'} uma queixa acompanhada de ${q.paciente.nome}`,
  })
  atualizar(q.pacienteId)
  return { ok: q.encerradaEm ? 'Queixa reaberta.' : 'Queixa encerrada (o histórico continua no mapa).' }
}

/** Entrevista feita pela psicóloga (na sessão). Depois de salva, não muda. */
export async function registrarEntrevista(pacienteId: string, _e: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const usuario = await exigirEvolucaoAction()
  if (!registraEvolucao(usuario.papel)) return { erro: SO_PSICOLOGA }
  const nome = await nomePaciente(pacienteId)
  if (!nome) return { erro: 'Paciente não encontrada.' }
  const queixas = await db.queixaEvolucao.findMany({ where: { pacienteId, encerradaEm: null }, select: { id: true } })
  const lido = lerRespostasEvolucao(MODELO_EVOLUCAO_ATUAL, dados, queixas.map((q) => q.id), true)
  if ('erro' in lido) return { erro: lido.erro }

  const dia = String(dados.get('data') ?? '')
  const hoje = hojeLocal()
  if (dia && !/^\d{4}-\d{2}-\d{2}$/.test(dia)) return { erro: 'Data inválida.' }
  if (dia > hoje) return { erro: 'A data da entrevista não pode ser no futuro.' }
  // Data passada: meio-dia de Brasília daquele dia; hoje: o instante atual.
  const quando = !dia || dia === hoje ? new Date() : localParaUtc(dia, '12:00')!

  await db.entrevistaEvolucao.create({
    data: {
      pacienteId,
      origem: 'PSICOLOGA',
      status: 'RESPONDIDA',
      modeloVersao: MODELO_EVOLUCAO_ATUAL.versao,
      respostasCripto: criptografar(JSON.stringify(lido.respostas)),
      respondidaEm: quando,
      autorId: usuario.id,
      autorNome: usuario.nome,
    },
  })
  await auditar({ usuario, acao: 'CRIAR', entidade: 'Evolucao', entidadeId: pacienteId, resumo: `Registrou uma entrevista de evolução de ${nome}` })
  atualizar(pacienteId)
  redirect(`/sistema/pacientes/${pacienteId}/evolucao?salvo=1`)
}

/** Link para a paciente responder sozinha (uso único, 7 dias). Só vale o mais novo. */
export async function gerarLinkEvolucao(pacienteId: string, _e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirEvolucaoAction()
  const nome = await nomePaciente(pacienteId)
  if (!nome) return { erro: 'Paciente não encontrada.' }
  const ativas = await db.queixaEvolucao.count({ where: { pacienteId, encerradaEm: null } })
  if (ativas === 0) return { erro: 'Inclua ao menos uma queixa antes de gerar o link (ela é a base das perguntas).' }
  await db.$transaction([
    db.entrevistaEvolucao.updateMany({ where: { pacienteId, status: 'PENDENTE' }, data: { status: 'CANCELADA' } }),
    db.entrevistaEvolucao.create({
      data: {
        pacienteId,
        origem: 'PACIENTE',
        status: 'PENDENTE',
        modeloVersao: MODELO_EVOLUCAO_ATUAL.versao,
        token: randomBytes(32).toString('base64url'),
        expiraEm: new Date(Date.now() + PRAZO_LINK_DIAS * 86400000),
        autorId: usuario.id,
        autorNome: usuario.nome,
      },
    }),
  ])
  await auditar({ usuario, acao: 'CRIAR', entidade: 'Evolucao', entidadeId: pacienteId, resumo: `Gerou link da entrevista de evolução para ${nome}` })
  atualizar(pacienteId)
  return { ok: 'Link gerado. Agora toque em "Enviar pelo WhatsApp".' }
}

export async function cancelarLinkEvolucao(id: string, _e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirEvolucaoAction()
  const e = await db.entrevistaEvolucao.findUnique({ where: { id }, include: { paciente: { select: { nome: true } } } })
  if (!e || e.status !== 'PENDENTE') return { erro: 'Este link não está mais pendente.' }
  await db.entrevistaEvolucao.update({ where: { id }, data: { status: 'CANCELADA' } })
  await auditar({ usuario, acao: 'ALTERAR', entidade: 'Evolucao', entidadeId: e.pacienteId, resumo: `Cancelou o link da entrevista de evolução de ${e.paciente.nome}` })
  atualizar(e.pacienteId)
  return { ok: 'Link cancelado: ele não abre mais.' }
}

/** Tira uma entrevista dos gráficos (fica guardada, com o motivo). */
export async function desconsiderarEntrevista(id: string, _e: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const usuario = await exigirEvolucaoAction()
  if (!registraEvolucao(usuario.papel)) return { erro: SO_PSICOLOGA }
  const motivo = String(dados.get('motivo') ?? '').trim()
  if (motivo.length < 3) return { erro: 'Escreva o motivo (ex.: lançada na paciente errada).' }
  const e = await db.entrevistaEvolucao.findUnique({ where: { id }, include: { paciente: { select: { nome: true } } } })
  if (!e || e.status !== 'RESPONDIDA') return { erro: 'Entrevista não encontrada.' }
  await db.entrevistaEvolucao.update({ where: { id }, data: { status: 'DESCONSIDERADA', motivoCripto: criptografar(motivo.slice(0, 500)) } })
  await auditar({ usuario, acao: 'ALTERAR', entidade: 'Evolucao', entidadeId: e.pacienteId, resumo: `Desconsiderou uma entrevista de evolução de ${e.paciente.nome}` })
  atualizar(e.pacienteId)
  return { ok: 'Entrevista desconsiderada. Ela continua guardada, mas sai do mapa e da pontuação.' }
}

export async function salvarFrequencia(pacienteId: string, _e: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const usuario = await exigirEvolucaoAction()
  if (!registraEvolucao(usuario.papel)) return { erro: SO_PSICOLOGA }
  const n = Number(dados.get('cada'))
  if (!Number.isInteger(n) || n < 1 || n > 52) return { erro: 'Escolha de 1 a 52 sessões.' }
  await db.paciente.update({ where: { id: pacienteId }, data: { entrevistaCadaSessoes: n } })
  atualizar(pacienteId)
  return { ok: `Pronto: nova entrevista sugerida a cada ${n} sessão(ões).` }
}

export async function salvarMaterialQueixa(tipo: string, _e: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const usuario = await exigirEvolucaoAction()
  if (!registraEvolucao(usuario.papel)) return { erro: 'Só a psicóloga edita o material de apoio.' }
  if (!ehTipoQueixa(tipo)) return { erro: 'Tipo de queixa inválido.' }
  const texto = String(dados.get('texto') ?? '').trim().slice(0, 20000)
  if (texto) await db.materialQueixa.upsert({ where: { tipo }, create: { tipo, texto, atualizadoPor: usuario.nome }, update: { texto, atualizadoPor: usuario.nome } })
  else await db.materialQueixa.deleteMany({ where: { tipo } })
  revalidatePath('/sistema/evolucao', 'layout')
  return { ok: 'Material salvo.' }
}
