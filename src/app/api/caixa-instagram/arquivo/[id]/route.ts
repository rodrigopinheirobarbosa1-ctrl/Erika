import { get } from '@vercel/blob'
import { db } from '@/lib/db'
import { usuarioAtual } from '@/lib/auth'
import { veCaixaInstagram } from '@/lib/permissoes'

// Mostra o arquivo na tela da fila, só para quem está logado.
export async function GET(requisicao: Request, { params }: { params: Promise<{ id: string }> }) {
  const usuario = await usuarioAtual()
  if (!usuario || !veCaixaInstagram(usuario.papel)) return new Response('Entre no sistema.', { status: 401 })
  const arquivo = await db.arquivoPostCaixa.findUnique({ where: { id: (await params).id } })
  const r = arquivo && (await get(arquivo.pathname, { access: 'private', ifNoneMatch: requisicao.headers.get('if-none-match') ?? undefined }))
  if (!r) return new Response('Arquivo não encontrado.', { status: 404 })
  const cache = { ETag: r.blob.etag, 'Cache-Control': 'private, no-cache' }
  if (r.statusCode === 304) return new Response(null, { status: 304, headers: cache })
  return new Response(r.stream, { headers: { ...cache, 'Content-Type': arquivo.tipo, 'X-Content-Type-Options': 'nosniff' } })
}
