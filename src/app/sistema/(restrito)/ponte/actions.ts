'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { exigirPonteAction } from '@/lib/auth'
import type { EstadoForm } from '@/components/form'

export async function marcarLida(id: string, _e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  await exigirPonteAction()
  await db.mensagemPonte.updateMany({ where: { id, lidaEm: null }, data: { lidaEm: new Date() } })
  revalidatePath('/sistema/ponte')
  return null
}

/** Recado do usuário para o chat e o Code (os dois leem a ponte). */
export async function escreverRecado(_e: EstadoForm, dados: FormData): Promise<EstadoForm> {
  await exigirPonteAction()
  const titulo = String(dados.get('titulo') ?? '').trim().slice(0, 200)
  const texto = String(dados.get('texto') ?? '').trim().slice(0, 20000)
  if (!titulo || !texto) return { erro: 'Escreva o assunto e o recado.' }
  await db.mensagemPonte.create({ data: { origem: 'USUARIO', titulo, texto } })
  revalidatePath('/sistema/ponte')
  return { ok: 'Recado gravado. O chat lê pela ferramenta ler_mensagens; o Code lê no banco.' }
}
