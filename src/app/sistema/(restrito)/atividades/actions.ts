'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { db } from '@/lib/db'
import { exigirAtividadesAction } from '@/lib/auth'
import { auditar } from '@/lib/audit'
import { lerData } from '@/lib/formatos'
import { hojeLocal } from '@/lib/horario'
import { proximaRepeticao } from '@/lib/atividades'
import { ATIVIDADES, FRENTES } from '@/lib/plano-90-dias'
import type { EstadoForm } from '@/components/form'

const vazio = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? null : v)
const texto = (max: number) => z.preprocess(vazio, z.string().trim().max(max).nullable())

const esquemaAtividade = z.object({
  titulo: z.string().trim().min(3, 'Escreva o que precisa ser feito.').max(200),
  detalhe: texto(4000),
  frenteId: texto(40),
  responsavelId: texto(40),
  data: texto(10),
  dataInicio: texto(10),
  repetirDias: z.preprocess(vazio, z.coerce.number().int().min(1, 'Repetição mínima: 1 dia.').max(365).nullable()),
})

function lerDatas(d: { data: string | null; dataInicio: string | null }) {
  const data = lerData(d.data)
  const dataInicio = lerData(d.dataInicio)
  if (data === undefined || dataInicio === undefined) return { erro: 'Data inválida.' }
  if (dataInicio && !data) return { erro: 'Atividade em andamento precisa de data limite.' }
  if (dataInicio && data && dataInicio > data) return { erro: 'O início não pode ser depois da data limite.' }
  return { data, dataInicio }
}

export async function salvarAtividade(id: string | null, _e: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const usuario = await exigirAtividadesAction()
  const r = esquemaAtividade.safeParse(Object.fromEntries(dados))
  if (!r.success) return { erro: r.error.issues[0].message }
  const datas = lerDatas(r.data)
  if ('erro' in datas) return { erro: datas.erro }
  const campos = {
    titulo: r.data.titulo,
    detalhe: r.data.detalhe,
    frenteId: r.data.frenteId,
    responsavelId: r.data.responsavelId,
    data: datas.data,
    dataInicio: datas.dataInicio,
    repetirDias: r.data.repetirDias,
  }
  if (id) {
    await db.atividade.update({ where: { id }, data: campos })
    await auditar({ usuario, acao: 'ALTERAR', entidade: 'Atividade', entidadeId: id, resumo: `Alterou a atividade "${campos.titulo}"` })
  } else {
    const desdobradaDeId = String(dados.get('desdobradaDeId') ?? '') || null
    const nova = await db.atividade.create({ data: { ...campos, desdobradaDeId, criadoPorNome: usuario.nome } })
    id = nova.id
    await auditar({ usuario, acao: 'CRIAR', entidade: 'Atividade', entidadeId: id, resumo: `Criou a atividade "${campos.titulo}"` })
  }
  revalidatePath('/sistema', 'layout')
  redirect('/sistema/atividades')
}

/** "Feito": anota o resultado; repetição gera a próxima; "próximo passo" vira atividade nova. */
export async function concluirAtividade(id: string, _e: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const usuario = await exigirAtividadesAction()
  const a = await db.atividade.findUnique({ where: { id } })
  if (!a || !a.ativo) return { erro: 'Atividade não encontrada.' }
  if (a.feitaEm) return { erro: 'Esta atividade já está marcada como feita.' }
  const resultado = String(dados.get('resultado') ?? '').trim().slice(0, 2000) || null
  const proximo = String(dados.get('proximoPasso') ?? '').trim().slice(0, 200)
  const hoje = hojeLocal()

  await db.$transaction(async (tx) => {
    await tx.atividade.update({ where: { id }, data: { feitaEm: new Date(), feitaPorNome: usuario.nome, resultado } })
    if (a.repetirDias) {
      await tx.atividade.create({
        data: {
          titulo: a.titulo,
          detalhe: a.detalhe,
          frenteId: a.frenteId,
          responsavelId: a.responsavelId,
          repetirDias: a.repetirDias,
          data: lerData(proximaRepeticao(hoje, a.repetirDias))!,
          origemId: a.id,
          ordem: a.ordem,
          criadoPorNome: 'Repetição automática',
        },
      })
    }
    if (proximo.length >= 3) {
      await tx.atividade.create({
        data: { titulo: proximo, frenteId: a.frenteId, responsavelId: a.responsavelId, desdobradaDeId: a.id, criadoPorNome: usuario.nome },
      })
    }
  })
  await auditar({ usuario, acao: 'ALTERAR', entidade: 'Atividade', entidadeId: id, resumo: `Concluiu a atividade "${a.titulo}"` })
  revalidatePath('/sistema', 'layout')
  return { ok: a.repetirDias ? `Feito! A próxima foi marcada para daqui a ${a.repetirDias} dias.` : 'Feito!' }
}

/** Desfaz o "feito" (apaga a repetição criada, se ainda não foi feita). */
export async function desfazerConclusao(id: string, _e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirAtividadesAction()
  const a = await db.atividade.findUnique({ where: { id } })
  if (!a?.feitaEm) return { erro: 'Esta atividade não está marcada como feita.' }
  await db.$transaction([
    db.atividade.update({ where: { id }, data: { feitaEm: null, feitaPorNome: null } }),
    db.atividade.deleteMany({ where: { origemId: id, feitaEm: null } }),
  ])
  await auditar({ usuario, acao: 'ALTERAR', entidade: 'Atividade', entidadeId: id, resumo: `Desfez a conclusão de "${a.titulo}"` })
  revalidatePath('/sistema', 'layout')
  return { ok: 'Voltou para "a fazer".' }
}

export async function excluirAtividade(id: string, _e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirAtividadesAction()
  const a = await db.atividade.update({ where: { id }, data: { ativo: false } })
  await auditar({ usuario, acao: 'ALTERAR', entidade: 'Atividade', entidadeId: id, resumo: `Excluiu a atividade "${a.titulo}"` })
  revalidatePath('/sistema', 'layout')
  redirect('/sistema/atividades')
}

// ------------------------------------------------------------------ FRENTES

const esquemaFrente = z.object({
  titulo: z.string().trim().min(3, 'Dê um nome à frente.').max(160),
  objetivo: texto(2000),
  prazo: texto(10),
  status: z.enum(['ATIVA', 'PAUSADA', 'CONCLUIDA']).default('ATIVA'),
})

export async function salvarFrente(id: string | null, _e: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const usuario = await exigirAtividadesAction()
  const r = esquemaFrente.safeParse(Object.fromEntries(dados))
  if (!r.success) return { erro: r.error.issues[0].message }
  const prazo = lerData(r.data.prazo)
  if (prazo === undefined) return { erro: 'Prazo inválido.' }
  const campos = { titulo: r.data.titulo, objetivo: r.data.objetivo, prazo, status: r.data.status }
  if (id) await db.frente.update({ where: { id }, data: campos })
  else await db.frente.create({ data: { ...campos, ordem: (await db.frente.count()) + 1 } })
  await auditar({ usuario, acao: id ? 'ALTERAR' : 'CRIAR', entidade: 'Frente', entidadeId: id, resumo: `${id ? 'Alterou' : 'Criou'} a frente "${campos.titulo}"` })
  revalidatePath('/sistema', 'layout')
  return { ok: id ? 'Frente salva.' : 'Frente criada.' }
}

/** Importa o plano de 90 dias do documento (ids fixos: não duplica). */
export async function importarPlano(_e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirAtividadesAction()
  // Responsável padrão: a psicóloga (a 1ª administradora ativa).
  const erika = await db.usuario.findFirst({ where: { papel: 'ADMIN', ativo: true }, orderBy: { criadoEm: 'asc' }, select: { id: true } })
  const f = await db.frente.createMany({
    skipDuplicates: true,
    data: FRENTES.map((x) => ({ id: x.id, titulo: x.titulo, objetivo: x.objetivo, prazo: lerData(x.prazo)!, ordem: x.ordem })),
  })
  const a = await db.atividade.createMany({
    skipDuplicates: true,
    data: ATIVIDADES.map((x, i) => ({
      id: x.id,
      frenteId: x.frente,
      titulo: x.titulo,
      detalhe: x.detalhe ?? null,
      data: lerData(x.data)!,
      dataInicio: x.dataInicio ? lerData(x.dataInicio)! : null,
      repetirDias: x.repetirDias ?? null,
      responsavelId: erika?.id ?? null,
      ordem: i,
      criadoPorNome: 'Plano de 90 dias',
    })),
  })
  await auditar({ usuario, acao: 'CRIAR', entidade: 'Atividade', resumo: `Importou o plano de 90 dias (${f.count} frentes, ${a.count} atividades)` })
  revalidatePath('/sistema', 'layout')
  return { ok: a.count ? `Plano importado: ${f.count} frentes e ${a.count} atividades.` : 'O plano já estava importado.' }
}
