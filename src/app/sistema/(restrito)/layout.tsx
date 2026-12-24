import type { Metadata } from 'next'
import { exigirUsuario } from '@/lib/auth'
import { db } from '@/lib/db'
import { Menu } from '@/components/menu'
import { lembretesAgora } from '@/lib/mensagens-servidor'
import { avisosDaCaixa } from '@/lib/caixa-instagram-servidor'
import { veAtividades, veCaixaInstagram, vePacientes } from '@/lib/permissoes'
import { hojeLocal } from '@/lib/horario'
import { lerData } from '@/lib/formatos'

export const metadata: Metadata = { title: 'Consultório | Érika Dias', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

// Toda tela dentro deste grupo exige usuário autenticado.
export default async function LayoutRestrito({ children }: { children: React.ReactNode }) {
  const usuario = await exigirUsuario()
  const novosPedidos = vePacientes(usuario.papel) ? await db.preCadastro.count({ where: { status: 'NOVO' } }) : 0
  const lembretes = vePacientes(usuario.papel) ? (await lembretesAgora()).length : 0
  // Atividades minhas (ou sem responsável) atrasadas ou de hoje.
  const atividades = veAtividades(usuario.papel)
    ? await db.atividade.count({
        where: { ativo: true, feitaEm: null, data: { lte: lerData(hojeLocal())! }, OR: [{ responsavelId: usuario.id }, { responsavelId: null }] },
      })
    : 0
  // Pedidos de melhoria novos (ainda ninguém olhou): avisa o administrador do sistema, que repassa ao Claude.
  const melhorias = usuario.papel === 'TOTAL' ? await db.pedidoMelhoria.count({ where: { status: 'NOVO' } }) : 0
  // Instagram da Caixa de Conversas: posts com erro ou conexão com problema.
  const caixa = veCaixaInstagram(usuario.papel) ? await avisosDaCaixa() : 0

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 lg:flex-row">
      <Menu usuario={usuario} novosPedidos={novosPedidos} lembretes={lembretes} atividades={atividades} melhorias={melhorias} caixa={caixa} />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  )
}
