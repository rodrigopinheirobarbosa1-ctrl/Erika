import { NextResponse } from 'next/server'
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { db } from '@/lib/db'
import { usuarioAtual } from '@/lib/auth'
import { veCaixaInstagram } from '@/lib/permissoes'
import { MAXIMO_CARROSSEL, TAMANHO_MAXIMO_CAIXA, TIPOS_CAIXA, pertenceAoPostCaixa } from '@/lib/caixa-instagram'

// Mesmo modelo de /api/postagens/upload: só autoriza; o arquivo vai do navegador direto ao Blob privado.
export async function POST(requisicao: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return NextResponse.json({ error: 'O armazenamento de imagens ainda não foi ligado na Vercel.' }, { status: 503 })
  const corpo = (await requisicao.json()) as HandleUploadBody
  try {
    const resposta = await handleUpload({
      body: corpo,
      request: requisicao,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const usuario = await usuarioAtual()
        if (!usuario || !veCaixaInstagram(usuario.papel)) throw new Error('Entre no sistema para enviar arquivos.')
        const postId = clientPayload ?? ''
        const post = await db.postCaixa.findUnique({ where: { id: postId }, select: { status: true, _count: { select: { arquivos: true } } } })
        if (!post || post.status !== 'AGUARDANDO') throw new Error('Este post não aceita arquivos.')
        if (post._count.arquivos >= MAXIMO_CARROSSEL) throw new Error(`Máximo de ${MAXIMO_CARROSSEL} arquivos por post.`)
        if (!pertenceAoPostCaixa(pathname, postId)) throw new Error('Caminho inválido.')
        return { allowedContentTypes: TIPOS_CAIXA, maximumSizeInBytes: TAMANHO_MAXIMO_CAIXA, addRandomSuffix: true, tokenPayload: postId }
      },
    })
    return NextResponse.json(resposta)
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Não consegui autorizar o envio.' }, { status: 400 })
  }
}
