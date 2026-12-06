import { get } from '@vercel/blob'
import { db } from '@/lib/db'
import { chaveConfere } from '@/lib/ponte'

// Para o Claude Code ler uma imagem da ponte (a sessão dele não alcança o Blob):
// devolve a imagem em base64, como texto. Protegido pela mesma chave do conector.
// Serve também os prints dos pedidos de melhoria (ArquivoPedido).
export async function GET(_r: Request, { params }: { params: Promise<{ chave: string; id: string }> }) {
  const { chave, id } = await params
  if (!chaveConfere(chave)) return new Response('Não encontrado.', { status: 404 })
  const arquivo =
    (await db.arquivoPonte.findUnique({ where: { id }, select: { pathname: true, tipo: true, nome: true } })) ??
    (await db.arquivoPedido.findUnique({ where: { id }, select: { pathname: true, tipo: true, nome: true } }))
  if (!arquivo) return new Response('Arquivo não encontrado.', { status: 404 })
  const lido = await get(arquivo.pathname, { access: 'private' })
  if (!lido || lido.statusCode !== 200 || !lido.stream) return new Response('Arquivo não encontrado.', { status: 404 })
  const bytes = Buffer.from(await new Response(lido.stream).arrayBuffer())
  return new Response(`${arquivo.tipo};${arquivo.nome};${bytes.toString('base64')}`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}
