import { POSTS_SEMANAS_4_6 } from '@/lib/posts-semanas-4-6'
import { MONOGRAMA_ALTURA, MONOGRAMA_CAMINHO, MONOGRAMA_LARGURA, MONOGRAMA_TRANSFORMACAO } from '@/lib/mosaico-desenho'

// Mosaico da logo no perfil do Instagram: o monograma, grande e clarinho, fica
// dividido em 9 pedaços, um na 1ª imagem de cada um dos 9 posts do pacote de
// lançamento. Postados do 1 ao 9, o perfil (3 colunas, o mais novo em cima à
// esquerda) monta o desenho inteiro: Post 9 em cima à esquerda, Post 1 embaixo à
// direita. A grade do Instagram mostra cada post recortado em 3:4 no centro, por
// isso o desenho é pensado só na faixa visível.

export const POSTS_MOSAICO = Array.from({ length: 9 }, (_, i) => `plano90-ig${i + 1}`)

/**
 * Cada bloco de 9 posts monta uma logo inteira. Postados em ordem, o perfil mostra
 * uma logo por bloco, a mais nova em cima. O número do pedaço (1 a 9) é a posição
 * do post dentro do bloco.
 */
export const BLOCOS_MOSAICO: { titulo: string; primeiro: number; posts: string[] }[] = [
  { titulo: 'Posts 1 a 9 (lançamento)', primeiro: 1, posts: POSTS_MOSAICO },
  { titulo: 'Posts 10 a 18 (semanas 4 a 6)', primeiro: 10, posts: POSTS_SEMANAS_4_6.map((p) => p.id) },
  {
    titulo: 'Posts 19 a 27 (semanas 7 a 9)',
    primeiro: 19,
    posts: ['s7-1', 's7-2', 's7-3', 's8-1', 's8-2', 's8-3', 's9-1', 's9-2', 's9-3'].map((s) => `plano90-ig-${s}`),
  },
]
export const PREFIXO_MOSAICO = 'mosaico-'
export const COR_MOSAICO = '#A8634D' // terracota do site
export const OPACIDADE_MOSAICO = 0.1
const OCUPACAO_ALTURA = 0.89 // quanto da altura total do mosaico o desenho ocupa

/** Linha e coluna (0 a 2) do post `numero` (1 a 9) no perfil, com o mais novo em cima à esquerda. */
export function posicaoNoMosaico(numero: number): { linha: number; coluna: number } {
  if (!Number.isInteger(numero) || numero < 1 || numero > 9) throw new Error('O mosaico tem os posts 1 a 9.')
  const p = 9 - numero
  return { linha: Math.floor(p / 3), coluna: p % 3 }
}

/** Faixa que aparece na grade do perfil (3:4, centralizada) de uma imagem largura x altura. */
export function faixaVisivel(largura: number, altura: number): { esquerda: number; largura: number; altura: number } {
  const visivel = Math.min(largura, Math.round((altura * 3) / 4))
  return { esquerda: Math.floor((largura - visivel) / 2), largura: visivel, altura }
}

/** SVG só com o pedaço do monograma que cabe ao post `numero` (do tamanho da faixa visível). */
export function svgDoPedaco(numero: number, larguraVisivel: number, altura: number): string {
  const { linha, coluna } = posicaoNoMosaico(numero)
  const totalL = 3 * larguraVisivel
  const totalA = 3 * altura
  const escala = (totalA * OCUPACAO_ALTURA) / MONOGRAMA_ALTURA
  const x = (totalL - MONOGRAMA_LARGURA * escala) / 2
  const y = (totalA - MONOGRAMA_ALTURA * escala) / 2
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${larguraVisivel}" height="${altura}" viewBox="${coluna * larguraVisivel} ${linha * altura} ${larguraVisivel} ${altura}">` +
    `<g transform="translate(${x.toFixed(2)},${y.toFixed(2)}) scale(${escala.toFixed(5)})">` +
    `<g transform="${MONOGRAMA_TRANSFORMACAO}" fill="${COR_MOSAICO}" fill-opacity="${OPACIDADE_MOSAICO}"><path d="${MONOGRAMA_CAMINHO}"/></g>` +
    `</g></svg>`
  )
}

/** Aplica o pedaço do mosaico na imagem (PNG/JPG) e devolve um PNG. Só no servidor. */
export async function aplicarMosaico(imagem: Buffer, numero: number): Promise<Buffer> {
  const sharp = (await import('sharp')).default
  const info = await sharp(imagem).metadata()
  if (!info.width || !info.height) throw new Error('Imagem sem tamanho.')
  const faixa = faixaVisivel(info.width, info.height)
  const pedaco = Buffer.from(svgDoPedaco(numero, faixa.largura, faixa.altura))
  return sharp(imagem).composite([{ input: pedaco, left: faixa.esquerda, top: 0 }]).png({ compressionLevel: 9 }).toBuffer()
}
