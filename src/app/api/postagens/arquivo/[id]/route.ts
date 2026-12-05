import { get } from '@vercel/blob'
import { db } from '@/lib/db'
import { usuarioAtual } from '@/lib/auth'
import { veAtividades } from '@/lib/permissoes'
import { nomeParaBaixar } from '@/lib/postagens'

// Entrega um arquivo de post (loja privada) só para quem está logado.
// ?baixar=1 → o navegador salva o arquivo, com nome na ordem do carrossel.
export async function GET(requisicao: Request, { params }: { params: Promise<{ id: string }> }) {
  const usuario = await usuarioAtual()
  if (!usuario || !veAtividades(usuario.papel)) return new Response('Entre no sistema.', { status: 401 })
  const { id } = await params
  const arquivo = await db.arquivoPostagem.findUnique({
    where: { id },
    include: { postagem: { select: { data: true, titulo: true, arquivos: { select: { id: true }, orderBy: [{ ordem: 'asc' }, { criadoEm: 'asc' }] } } } },
  })
  if (!arquivo) return new Response('Arquivo não encontrado.', { status: 404 })

  const resultado = await get(arquivo.pathname, { access: 'private', ifNoneMatch: requisicao.headers.get('if-none-match') ?? undefined })
  if (!resultado) return new Response('Arquivo não encontrado.', { status: 404 })
  if (resultado.statusCode === 304) {
    return new Response(null, { status: 304, headers: { ETag: resultado.blob.etag, 'Cache-Control': 'private, no-cache' } })
  }
  const cabecalhos: Record<string, string> = {
    'Content-Type': arquivo.tipo,
    'X-Content-Type-Options': 'nosniff',
    ETag: resultado.blob.etag,
    'Cache-Control': 'private, no-cache',
  }
  if (new URL(requisicao.url).searchParams.get('baixar')) {
    const posicao = arquivo.postagem.arquivos.findIndex((a) => a.id === id) + 1
    const nome = nomeParaBaixar(arquivo.postagem, arquivo, posicao)
    cabecalhos['Content-Disposition'] = `attachment; filename="${nome}"; filename*=UTF-8''${encodeURIComponent(nome)}`
  }
  return new Response(resultado.stream, { headers: cabecalhos })
}
