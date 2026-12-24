import { get } from '@vercel/blob'
import sharp from 'sharp'
import { chaveDasSessoes } from '@/lib/auth'
import { conferirCaminho } from '@/lib/caixa-instagram-endereco'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

// Endereço assinado e temporário (2 horas) por onde o Instagram baixa o arquivo de um
// post da Caixa. Sem a assinatura, responde 404. O Instagram só aceita imagem JPEG:
// as artes em PNG são convertidas aqui, na hora.
export async function GET(_r: Request, { params }: { params: Promise<{ arquivo: string }> }) {
  const naoAchei = () => new Response('Não encontrado.', { status: 404 })
  const id = conferirCaminho((await params).arquivo, new Date(), chaveDasSessoes())
  const arquivo = id && (await db.arquivoPostCaixa.findUnique({ where: { id } }))
  if (!arquivo) return naoAchei()
  const r = await get(arquivo.pathname, { access: 'private' })
  if (!r || r.statusCode !== 200) return naoAchei()
  const cabecalhos = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff' }
  if (!arquivo.tipo.startsWith('image/')) {
    return new Response(r.stream, { headers: { ...cabecalhos, 'Content-Type': arquivo.tipo, 'Content-Length': String(r.blob.size) } })
  }
  const original = Buffer.from(await new Response(r.stream).arrayBuffer())
  const jpeg = await sharp(original)
    .rotate()
    .flatten({ background: '#ffffff' })
    .resize({ width: 1440, withoutEnlargement: true })
    .toColorspace('srgb')
    .jpeg({ quality: 92, chromaSubsampling: '4:4:4' })
    .toBuffer()
  return new Response(new Uint8Array(jpeg), { headers: { ...cabecalhos, 'Content-Type': 'image/jpeg', 'Content-Length': String(jpeg.length) } })
}
