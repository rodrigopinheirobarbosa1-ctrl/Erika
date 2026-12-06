import { db } from '@/lib/db'

// Posts do Instagram que aparecem na página inicial do site (a "réplica").
// Só entram os que a psicóloga marcou como POSTADO no sistema: o site mostra o
// que já está no Instagram, nunca algo que ela ainda não publicou.

/** `v` muda quando a imagem é trocada (ex.: mosaico): o endereço muda e o cache não mostra a antiga. */
export type ArquivoPublico = { id: string; tipo: string; v: string }
export type PostPublico = {
  id: string
  titulo: string
  formato: string
  legenda: string | null
  postadaEm: string // ISO
  arquivos: ArquivoPublico[]
}

/** Endereço público da imagem (só responde para post marcado como postado). */
export const urlArquivoPublico = (a: ArquivoPublico) => `/api/publico/postagens/${a.id}?v=${a.v}`

/** Versão curta do arquivo guardado (não expõe o caminho no armazenamento). */
export function versaoDoArquivo(pathname: string): string {
  let h = 5381
  for (let i = 0; i < pathname.length; i++) h = ((h * 33) ^ pathname.charCodeAt(i)) >>> 0
  return h.toString(36)
}

/** Tipos de arquivo que o site sabe mostrar. */
export const ehVideo = (tipo: string) => tipo.startsWith('video/')

export const LIMITE_FEED = 12

/**
 * Entra na grade do site só o que entra na grade do perfil: post e carrossel.
 * Reels vão só para a aba Reels do Instagram (decisão de 06/12/2026), para não
 * deslocar o mosaico da logo; stories viram destaques.
 */
export const entraNaGrade = (formato: string) => formato === 'FEED' || formato === 'CARROSSEL'

/** Ordem do plano: data prevista, depois posição no dia (o mais antigo primeiro). Usada nos destaques. */
export function ordemDoPlano<T extends { data: Date; ordem: number; id: string }>(posts: T[]): T[] {
  return [...posts].sort((a, b) => a.data.getTime() - b.data.getTime() || a.ordem - b.ordem || a.id.localeCompare(b.id))
}

/** Ordem do perfil do Instagram: o contrário do plano (o mais novo primeiro). */
export function ordemDoInstagram<T extends { data: Date; ordem: number; id: string }>(posts: T[]): T[] {
  return ordemDoPlano(posts).reverse()
}

export async function postsPublicados(): Promise<{ feed: PostPublico[]; videos: PostPublico[]; destaques: PostPublico[] }> {
  try {
    const posts = await db.postagem.findMany({
      where: { ativo: true, postadaEm: { not: null }, arquivos: { some: {} } },
      orderBy: [{ postadaEm: 'desc' }, { id: 'asc' }],
      take: 40,
      // Só as colunas usadas (transferência do banco custa dinheiro).
      select: {
        id: true,
        titulo: true,
        formato: true,
        legenda: true,
        postadaEm: true,
        data: true,
        ordem: true,
        arquivos: { select: { id: true, tipo: true, pathname: true }, orderBy: [{ ordem: 'asc' }, { criadoEm: 'asc' }] },
      },
    })
    const publico = ({ data: _d, ordem: _o, ...p }: (typeof posts)[number]): PostPublico => ({
      ...p,
      postadaEm: p.postadaEm!.toISOString(),
      arquivos: p.arquivos.map(({ pathname, ...a }) => ({ ...a, v: versaoDoArquivo(pathname) })),
    })
    return {
      // Feed: os 12 postados mais recentemente, na MESMA ordem do perfil do Instagram
      // (o último do plano em cima à esquerda), para o mosaico da logo aparecer igual
      // no site (src/lib/mosaico.ts). Pelo plano, e não pela hora em que se tocou em
      // "Postado", para não embaralhar quando vários são marcados juntos.
      feed: ordemDoInstagram(posts.filter((p) => entraNaGrade(p.formato)).slice(0, LIMITE_FEED)).map(publico),
      // Destaques: na ordem planejada (data prevista e posição no dia): "Método" primeiro.
      destaques: ordemDoPlano(posts.filter((p) => p.formato === 'STORIES')).map(publico),
      // Vídeos (Reels): aba própria, como a aba Reels do perfil; o mais novo primeiro.
      videos: ordemDoInstagram(posts.filter((p) => p.formato === 'REELS').slice(0, LIMITE_FEED)).map(publico),
    }
  } catch (e) {
    // A galeria nunca pode derrubar a página inicial: sem banco, ela só não aparece.
    console.error('Galeria do Instagram indisponível:', e)
    return { feed: [], videos: [], destaques: [] }
  }
}

/** Título para o público: tira o controle interno ("Post 4 — Carrossel: ", "Destaque 2 — "). */
export function tituloPublico(titulo: string): string {
  return titulo
    .replace(/^\s*(post|destaque)\s*\d+\s*[—–-]\s*/i, '')
    .replace(/^\s*carrossel\s*:\s*/i, '')
    .trim()
}

/** "5 de dezembro" (ou "5 de dezembro de 2025" se não for do ano corrente), no horário de Brasília. */
export function dataPublica(iso: string, agora = new Date()): string {
  const d = new Date(new Date(iso).getTime() - 3 * 3600 * 1000)
  const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
  const anoAtual = new Date(agora.getTime() - 3 * 3600 * 1000).getUTCFullYear()
  return `${d.getUTCDate()} de ${meses[d.getUTCMonth()]}${d.getUTCFullYear() !== anoAtual ? ` de ${d.getUTCFullYear()}` : ''}`
}
