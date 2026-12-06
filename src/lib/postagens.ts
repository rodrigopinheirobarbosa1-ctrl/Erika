// Posts do Instagram preparados para a psicóloga postar. Código puro
// (testes/postagens.test.ts). Datas são dias (meia-noite UTC); "hoje" é o dia
// em Brasília (AAAA-MM-DD).

export const FORMATOS = {
  FEED: 'Post (uma imagem)',
  CARROSSEL: 'Carrossel (várias imagens)',
  REELS: 'Reels (vídeo)',
  STORIES: 'Stories',
} as const
export type Formato = keyof typeof FORMATOS
export const ehFormato = (v: unknown): v is Formato => typeof v === 'string' && v in FORMATOS

/** Imagens e vídeos que o Instagram aceita (HEIC = foto do iPhone). */
export const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'video/mp4', 'video/quicktime']
/** 200 MB: cabe um Reels de alguns minutos. */
export const TAMANHO_MAXIMO = 200 * 1024 * 1024
/** O Instagram aceita até 20 itens num carrossel. */
export const MAXIMO_ARQUIVOS = 20

export function erroDoArquivo(tipo: string, tamanho: number): string | null {
  if (!TIPOS_PERMITIDOS.includes(tipo)) return 'Envie imagem (JPG, PNG, WEBP, HEIC) ou vídeo (MP4, MOV).'
  if (tamanho <= 0) return 'Arquivo vazio.'
  if (tamanho > TAMANHO_MAXIMO) return 'Arquivo maior que 200 MB.'
  return null
}

export type SituacaoPostagem = 'POSTADA' | 'ATRASADA' | 'HOJE' | 'PROXIMA' | 'FUTURA'

export const ROTULO_SITUACAO_POSTAGEM: Record<SituacaoPostagem, string> = {
  POSTADA: 'Postado',
  ATRASADA: 'Atrasado',
  HOJE: 'Postar hoje',
  PROXIMA: 'Próximos 7 dias',
  FUTURA: 'Mais para frente',
}

function somar(diaIso: string, n: number) {
  const d = new Date(`${diaIso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export function situacaoPostagem(p: { data: Date; postadaEm: Date | null }, hoje: string): SituacaoPostagem {
  if (p.postadaEm) return 'POSTADA'
  const dia = p.data.toISOString().slice(0, 10)
  if (dia < hoje) return 'ATRASADA'
  if (dia === hoje) return 'HOJE'
  return dia <= somar(hoje, 7) ? 'PROXIMA' : 'FUTURA'
}

/** Pronto para postar = tem arquivo e legenda (Stories pode ir sem legenda). */
export function faltaParaPostar(p: { formato: string; legenda: string | null; arquivos: number }): string[] {
  const falta: string[] = []
  if (p.arquivos === 0) falta.push(p.formato === 'REELS' ? 'vídeo' : 'imagem')
  if (!p.legenda?.trim() && p.formato !== 'STORIES') falta.push('legenda')
  return falta
}

/** Trecho seguro para nome de arquivo: sem acento, minúsculo, com hífens. */
export function slug(texto: string, max = 50): string {
  return (
    texto
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, max)
      .replace(/-+$/g, '') || 'arquivo'
  )
}

function extensao(nome: string, tipo: string): string {
  const m = /\.([a-z0-9]{2,5})$/i.exec(nome)
  if (m) return m[1].toLowerCase()
  return { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic', 'image/heif': 'heif', 'video/mp4': 'mp4', 'video/quicktime': 'mov' }[tipo] ?? 'bin'
}

/** Onde o arquivo fica no Blob: tudo de um post na mesma pasta. */
export function caminhoNoBlob(postagemId: string, nomeOriginal: string, tipo: string): string {
  const base = slug(nomeOriginal.replace(/\.[a-z0-9]{2,5}$/i, ''), 40)
  return `postagens/${postagemId}/${base}.${extensao(nomeOriginal, tipo)}`
}

export const pertenceAoPost = (pathname: string, postagemId: string) =>
  pathname.startsWith(`postagens/${postagemId}/`) && !pathname.includes('..')

/** Nome ao baixar, na ordem do carrossel: 2026-12-12-post-1-apresentacao-1.jpg */
export function nomeParaBaixar(p: { data: Date; titulo: string }, a: { ordem: number; nome: string; tipo: string }, posicao: number): string {
  return `${p.data.toISOString().slice(0, 10)}-${slug(p.titulo, 40)}-${posicao}.${extensao(a.nome, a.tipo)}`
}

/** Marca, nas orientações do post, onde começa o texto do teleprompter (Reels). */
export const MARCA_ROTEIRO = 'ROTEIRO PARA O TELEPROMPTER:'

/**
 * Separa as orientações do roteiro do teleprompter: tudo depois da marca é o
 * texto que a psicóloga lê gravando (vai num cartão com botão de copiar).
 */
export function separarRoteiro(observacao: string | null): { orientacoes: string; roteiro: string } {
  const texto = observacao ?? ''
  const i = texto.indexOf(MARCA_ROTEIRO)
  if (i < 0) return { orientacoes: texto.trim(), roteiro: '' }
  return { orientacoes: texto.slice(0, i).trim(), roteiro: texto.slice(i + MARCA_ROTEIRO.length).trim() }
}
