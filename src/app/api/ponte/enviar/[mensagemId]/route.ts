import { envioAutorizado, LIMITE_IMAGEM } from '@/lib/ponte'
import { guardarImagemDaPonte } from '@/lib/ponte-mcp'

// O chat envia uma imagem para uma mensagem da ponte (link assinado, 1 hora):
// curl -X POST --data-binary @post.png -H "Content-Type: image/png" "<link>&nome=post.png"
export const maxDuration = 60

export async function POST(requisicao: Request, { params }: { params: Promise<{ mensagemId: string }> }) {
  const { mensagemId } = await params
  const url = new URL(requisicao.url)
  if (!envioAutorizado(mensagemId, url.searchParams.get('expira'), url.searchParams.get('assinatura'))) {
    return Response.json({ erro: 'Link inválido ou vencido. Peça um novo com a ferramenta link_para_imagem.' }, { status: 403 })
  }
  const tamanho = Number(requisicao.headers.get('content-length') ?? 0)
  if (tamanho > LIMITE_IMAGEM) return Response.json({ erro: 'Imagem maior que 4 MB.' }, { status: 413 })
  const bytes = new Uint8Array(await requisicao.arrayBuffer())
  try {
    const r = await guardarImagemDaPonte(mensagemId, url.searchParams.get('nome') ?? 'imagem', bytes, requisicao.headers.get('content-type') ?? '')
    return Response.json({ ok: true, mensagem: `Imagem "${r.nome}" anexada (${Math.round(r.tamanho / 1024)} KB).` })
  } catch (e) {
    return Response.json({ erro: e instanceof Error ? e.message : 'Falhou.' }, { status: 400 })
  }
}
