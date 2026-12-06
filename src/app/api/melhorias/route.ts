import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { put } from '@vercel/blob'
import { db } from '@/lib/db'
import { usuarioAtual } from '@/lib/auth'
import { auditar } from '@/lib/audit'
import { pedeMelhorias } from '@/lib/permissoes'
import { tipoPelosBytes } from '@/lib/ponte'
import { slug } from '@/lib/postagens'
import { MAXIMO_PRINTS, TAMANHO_MAXIMO_PRINT, TAMANHO_MAXIMO_TOTAL, lerPedido } from '@/lib/pedidos-melhoria'

// Novo pedido de melhoria (texto + até 3 prints). Os prints chegam já reduzidos
// pelo navegador (JPG) e vão para o Blob PRIVADO em pedidos/<id>/.
export async function POST(requisicao: Request) {
  const usuario = await usuarioAtual()
  if (!usuario || !pedeMelhorias(usuario.papel)) return NextResponse.json({ erro: 'Entre no sistema para registrar pedidos.' }, { status: 401 })
  let dados: FormData
  try {
    dados = await requisicao.formData()
  } catch {
    return NextResponse.json({ erro: 'Não consegui ler o formulário. Se anexou prints, tente com menos imagens.' }, { status: 400 })
  }
  const campos = Object.fromEntries([...dados.entries()].filter(([, v]) => typeof v === 'string'))
  const lido = lerPedido(campos)
  if ('erro' in lido) return NextResponse.json({ erro: lido.erro }, { status: 400 })

  const arquivos = dados.getAll('prints').filter((v): v is File => typeof v === 'object' && v !== null && 'arrayBuffer' in v && v.size > 0)
  if (arquivos.length > MAXIMO_PRINTS) return NextResponse.json({ erro: `No máximo ${MAXIMO_PRINTS} prints por pedido.` }, { status: 400 })
  const total = arquivos.reduce((s, a) => s + a.size, 0)
  if (total > TAMANHO_MAXIMO_TOTAL) return NextResponse.json({ erro: 'Os prints ficaram grandes demais juntos. Tente com menos imagens.' }, { status: 400 })
  const prints: { nome: string; tipo: string; bytes: Buffer }[] = []
  for (const a of arquivos) {
    const bytes = Buffer.from(await a.arrayBuffer())
    const tipo = tipoPelosBytes(bytes)
    if (!tipo) return NextResponse.json({ erro: `"${a.name}" não é uma imagem (use PNG, JPG ou WEBP).` }, { status: 400 })
    if (bytes.length > TAMANHO_MAXIMO_PRINT) return NextResponse.json({ erro: `"${a.name}" é grande demais.` }, { status: 400 })
    prints.push({ nome: (a.name || 'print').replace(/[^\p{L}\p{N}._ -]/gu, '').slice(0, 120) || 'print', tipo, bytes })
  }
  if (prints.length && !process.env.BLOB_READ_WRITE_TOKEN)
    return NextResponse.json({ erro: 'O armazenamento de imagens não está ligado. Envie o pedido sem prints.' }, { status: 503 })

  const pedido = await db.pedidoMelhoria.create({ data: { ...lido.dados, criadoPorId: usuario.id, criadoPorNome: usuario.nome } })
  for (const [i, p] of prints.entries()) {
    const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }[p.tipo]
    const base = slug(p.nome.replace(/\.[a-z0-9]{2,5}$/i, ''), 40) || 'print'
    const salvo = await put(`pedidos/${pedido.id}/${base}.${ext}`, p.bytes, { access: 'private', contentType: p.tipo, addRandomSuffix: true })
    await db.arquivoPedido.create({ data: { pedidoId: pedido.id, pathname: salvo.pathname, nome: p.nome, tipo: p.tipo, tamanho: p.bytes.length, ordem: i + 1 } })
  }
  await auditar({ usuario, acao: 'CRIAR', entidade: 'PedidoMelhoria', entidadeId: pedido.id, resumo: `Pediu a melhoria nº ${pedido.numero}: "${pedido.titulo}"` })
  revalidatePath('/sistema/melhorias')
  return NextResponse.json({ ok: true, id: pedido.id, numero: pedido.numero })
}
