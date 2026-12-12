'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { exigirUsuarioAction } from '@/lib/auth'
import { auditar } from '@/lib/audit'
import { apagaCadastro, bloqueioParaApagar, PALAVRA_APAGAR } from '@/lib/permissoes'
import type { EstadoForm } from '@/components/form'

// Apagar de vez um contato ou paciente que NÃO é real (teste, engano, spam).
// Paciente com registro no prontuário nunca é apagado (CFP 001/2009).
// No histórico fica só o nome e o que foi apagado, nada clínico.

function confirmou(dados: FormData): boolean {
  return String(dados.get('confirmacao') ?? '').trim().toUpperCase() === PALAVRA_APAGAR
}

export async function apagarPreCadastro(id: string, _e: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const usuario = await exigirUsuarioAction()
  if (!apagaCadastro(usuario.papel)) return { erro: 'Só a psicóloga ou o administrador do sistema podem apagar.' }
  if (!confirmou(dados)) return { erro: `Para confirmar, digite ${PALAVRA_APAGAR} no campo.` }

  const p = await db.preCadastro.findUnique({ where: { id }, select: { nome: true, pacienteId: true } })
  if (!p) return { erro: 'Pedido não encontrado (talvez já tenha sido apagado).' }
  if (p.pacienteId) return { erro: 'Este contato já virou paciente. Para apagar, use o botão no cadastro do paciente (ele apaga os dois).' }

  const [fichas] = await db.$transaction([
    db.fichaAnamnese.deleteMany({ where: { preCadastroId: id } }),
    db.preCadastro.delete({ where: { id } }),
  ])
  await auditar({
    usuario,
    acao: 'APAGAR',
    entidade: 'PreCadastro',
    entidadeId: id,
    resumo: `Apagou o pedido de contato de ${p.nome} (não real)${fichas.count ? ` e ${fichas.count} ficha(s) de anamnese` : ''}`,
  })
  revalidatePath('/sistema', 'layout')
  redirect('/sistema/pre-cadastros?apagado=1')
}

export async function apagarPaciente(id: string, _e: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const usuario = await exigirUsuarioAction()
  if (!apagaCadastro(usuario.papel)) return { erro: 'Só a psicóloga ou o administrador do sistema podem apagar.' }
  if (!confirmou(dados)) return { erro: `Para confirmar, digite ${PALAVRA_APAGAR} no campo.` }

  const p = await db.paciente.findUnique({
    where: { id },
    select: { nome: true, preCadastro: { select: { id: true } }, _count: { select: { registros: true } } },
  })
  if (!p) return { erro: 'Paciente não encontrado (talvez já tenha sido apagado).' }
  const bloqueio = bloqueioParaApagar({ registrosProntuario: p._count.registros })
  if (bloqueio) return { erro: bloqueio }

  const preId = p.preCadastro?.id
  // Se um registro de prontuário surgir no meio do caminho, o próprio banco
  // recusa apagar o paciente (a ligação não é em cascata) e nada é apagado.
  // Mensagens enviadas saem junto com as sessões (onDelete: Cascade).
  const [entrevistas, , sessoes, pagamentos, fichas] = await db.$transaction([
    db.entrevistaEvolucao.deleteMany({ where: { pacienteId: id } }),
    db.queixaEvolucao.deleteMany({ where: { pacienteId: id } }),
    db.atendimento.deleteMany({ where: { pacienteId: id } }),
    db.pagamento.deleteMany({ where: { pacienteId: id } }),
    db.fichaAnamnese.deleteMany({ where: { OR: [{ pacienteId: id }, ...(preId ? [{ preCadastroId: preId }] : [])] } }),
    ...(preId ? [db.preCadastro.delete({ where: { id: preId } })] : []),
    db.paciente.delete({ where: { id } }),
  ])
  const partes = [
    sessoes.count && `${sessoes.count} sessão(ões)`,
    pagamentos.count && `${pagamentos.count} pagamento(s)`,
    fichas.count && `${fichas.count} ficha(s) de anamnese`,
    entrevistas.count && `${entrevistas.count} entrevista(s) de evolução`,
    preId && 'o pedido de contato',
  ].filter(Boolean)
  await auditar({
    usuario,
    acao: 'APAGAR',
    entidade: 'Paciente',
    entidadeId: id,
    resumo: `Apagou o cadastro de ${p.nome} (não real)${partes.length ? `, com ${partes.join(', ')}` : ''}`,
  })
  revalidatePath('/sistema', 'layout')
  redirect('/sistema/pacientes?apagado=1')
}
