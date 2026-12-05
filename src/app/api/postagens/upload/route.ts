import { NextResponse } from 'next/server'
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { db } from '@/lib/db'
import { usuarioAtual } from '@/lib/auth'
import { veAtividades } from '@/lib/permissoes'
import { MAXIMO_ARQUIVOS, TAMANHO_MAXIMO, TIPOS_PERMITIDOS, pertenceAoPost } from '@/lib/postagens'

// Envio direto do navegador para o Vercel Blob (loja PRIVADA): esta rota só
// confere quem está enviando e dá uma autorização de uso único. O arquivo não
// passa pelo servidor (sem o limite de 4,5 MB das funções).
export async function POST(requisicao: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: 'O armazenamento de imagens ainda não foi ligado na Vercel.' }, { status: 503 })
  }
  const corpo = (await requisicao.json()) as HandleUploadBody
  try {
    const resposta = await handleUpload({
      body: corpo,
      request: requisicao,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const usuario = await usuarioAtual()
        if (!usuario || !veAtividades(usuario.papel)) throw new Error('Entre no sistema para enviar arquivos.')
        const postagemId = clientPayload ?? ''
        const post = await db.postagem.findUnique({ where: { id: postagemId }, select: { ativo: true, _count: { select: { arquivos: true } } } })
        if (!post?.ativo) throw new Error('Post não encontrado.')
        if (post._count.arquivos >= MAXIMO_ARQUIVOS) throw new Error(`Máximo de ${MAXIMO_ARQUIVOS} arquivos por post.`)
        if (!pertenceAoPost(pathname, postagemId)) throw new Error('Caminho inválido.')
        return {
          allowedContentTypes: TIPOS_PERMITIDOS,
          maximumSizeInBytes: TAMANHO_MAXIMO,
          addRandomSuffix: true,
          tokenPayload: postagemId,
        }
      },
    })
    return NextResponse.json(resposta)
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Não consegui autorizar o envio.' }, { status: 400 })
  }
}
