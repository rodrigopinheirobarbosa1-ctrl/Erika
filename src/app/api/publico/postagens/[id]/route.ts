import { get } from '@vercel/blob'
import { db } from '@/lib/db'

// Imagem de post do Instagram para a galeria pública do site. A loja do Blob é
// privada: só entrega arquivo de post ATIVO e já marcado como POSTADO.
// Fica em cache na Vercel (1 hora) para não buscar no Blob a cada visita.
export async function GET(requisicao: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const arquivo = await db.arquivoPostagem.findFirst({
    where: { id, postagem: { ativo: true, postadaEm: { not: null } } },
    select: { pathname: true, tipo: true },
  })
  if (!arquivo) return new Response('Não encontrado.', { status: 404 })

  const resultado = await get(arquivo.pathname, { access: 'private', ifNoneMatch: requisicao.headers.get('if-none-match') ?? undefined })
  if (!resultado) return new Response('Não encontrado.', { status: 404 })
  const cache = 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400'
  if (resultado.statusCode === 304) return new Response(null, { status: 304, headers: { ETag: resultado.blob.etag, 'Cache-Control': cache } })
  return new Response(resultado.stream, {
    headers: { 'Content-Type': arquivo.tipo, 'X-Content-Type-Options': 'nosniff', ETag: resultado.blob.etag, 'Cache-Control': cache },
  })
}
