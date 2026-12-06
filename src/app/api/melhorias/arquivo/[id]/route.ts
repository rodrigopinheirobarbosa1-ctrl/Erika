import { get } from '@vercel/blob'
import { db } from '@/lib/db'
import { usuarioAtual } from '@/lib/auth'
import { pedeMelhorias } from '@/lib/permissoes'

// Print de um pedido de melhoria, só para quem está logado e vê os pedidos.
export async function GET(_r: Request, { params }: { params: Promise<{ id: string }> }) {
  const usuario = await usuarioAtual()
  if (!usuario || !pedeMelhorias(usuario.papel)) return new Response('Entre no sistema.', { status: 401 })
  const { id } = await params
  const arquivo = await db.arquivoPedido.findUnique({ where: { id }, select: { pathname: true, tipo: true } })
  if (!arquivo) return new Response('Arquivo não encontrado.', { status: 404 })
  const lido = await get(arquivo.pathname, { access: 'private' })
  if (!lido || lido.statusCode !== 200 || !lido.stream) return new Response('Arquivo não encontrado.', { status: 404 })
  return new Response(lido.stream, { headers: { 'Content-Type': arquivo.tipo, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, no-cache' } })
}
