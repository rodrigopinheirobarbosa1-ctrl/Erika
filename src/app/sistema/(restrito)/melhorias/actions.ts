'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { exigirMelhoriasAction } from '@/lib/auth'
import { auditar } from '@/lib/audit'
import { trataMelhorias } from '@/lib/permissoes'
import { STATUS, concluidoAoMudar, ehStatus } from '@/lib/pedidos-melhoria'
import type { EstadoForm } from '@/components/form'

/** Muda o status e grava a resposta (psicóloga e administrador do sistema). */
export async function atualizarPedido(id: string, _e: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const usuario = await exigirMelhoriasAction()
  if (!trataMelhorias(usuario.papel)) return { erro: 'Só a psicóloga e o administrador do sistema mudam o status.' }
  const status = dados.get('status')
  if (!ehStatus(status)) return { erro: 'Escolha o status.' }
  const resposta = String(dados.get('resposta') ?? '').trim().slice(0, 5000) || null
  const antes = await db.pedidoMelhoria.findUnique({ where: { id }, select: { numero: true, status: true, concluidoEm: true } })
  if (!antes) return { erro: 'Pedido não encontrado.' }
  await db.pedidoMelhoria.update({ where: { id }, data: { status, resposta, concluidoEm: concluidoAoMudar(status, antes.concluidoEm) } })
  await auditar({ usuario, acao: 'ALTERAR', entidade: 'PedidoMelhoria', entidadeId: id, resumo: `Pedido de melhoria nº ${antes.numero}: ${STATUS[antes.status].nome} → ${STATUS[status].nome}` })
  revalidatePath('/sistema/melhorias')
  revalidatePath(`/sistema/melhorias/${id}`)
  return { ok: 'Pedido atualizado.' }
}
