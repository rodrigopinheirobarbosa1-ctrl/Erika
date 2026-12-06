import { createHmac, timingSafeEqual } from 'node:crypto'

// Ponte chat ↔ Code (ver MensagemPonte no schema). Funções puras: chave do
// conector, links assinados para o chat enviar imagens e limites de arquivo.

export const TAMANHO_MINIMO_CHAVE = 32
export const LIMITE_IMAGEM = 4 * 1024 * 1024 // a Vercel recusa corpo acima de ~4,5 MB
export const TIPOS_IMAGEM_PONTE = ['image/png', 'image/jpeg', 'image/webp'] as const
export const VALIDADE_LINK_MS = 60 * 60 * 1000 // 1 hora

const iguais = (a: string, b: string) => {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

/** A chave do conector (PONTE_CHAVE na Vercel). Sem ela, ou curta demais, a ponte fica desligada. */
export function chaveDaPonte(env: Record<string, string | undefined> = process.env): string | null {
  const c = env.PONTE_CHAVE?.trim() ?? ''
  return c.length >= TAMANHO_MINIMO_CHAVE ? c : null
}

/** Confere a chave que veio no endereço (comparação em tempo constante). */
export function chaveConfere(recebida: string | undefined | null, env?: Record<string, string | undefined>): boolean {
  const certa = chaveDaPonte(env)
  return Boolean(certa && recebida && iguais(recebida, certa))
}

const assinar = (chave: string, mensagemId: string, expira: number) => createHmac('sha256', chave).update(`ponte:${mensagemId}:${expira}`).digest('base64url')

/** Link (sem a chave do conector) para o chat enviar uma imagem à mensagem, válido por 1 hora. */
export function linkDeEnvio(base: string, mensagemId: string, agora = Date.now(), env?: Record<string, string | undefined>): string | null {
  const chave = chaveDaPonte(env)
  if (!chave) return null
  const expira = agora + VALIDADE_LINK_MS
  return `${base}/api/ponte/enviar/${encodeURIComponent(mensagemId)}?expira=${expira}&assinatura=${assinar(chave, mensagemId, expira)}`
}

/** Confere o link de envio: assinatura certa e dentro da validade. */
export function envioAutorizado(mensagemId: string, expira: string | null, assinatura: string | null, agora = Date.now(), env?: Record<string, string | undefined>): boolean {
  const chave = chaveDaPonte(env)
  const quando = Number(expira)
  if (!chave || !assinatura || !Number.isFinite(quando) || quando < agora || quando > agora + VALIDADE_LINK_MS + 60_000) return false
  return iguais(assinatura, assinar(chave, mensagemId, quando))
}

/** Problema com a imagem enviada pelo chat, ou null se estiver tudo certo. */
export function erroDaImagem(tipo: string, tamanho: number): string | null {
  if (!(TIPOS_IMAGEM_PONTE as readonly string[]).includes(tipo)) return 'Envie PNG, JPG ou WEBP (cabeçalho Content-Type).'
  if (tamanho <= 0) return 'Arquivo vazio.'
  if (tamanho > LIMITE_IMAGEM) return 'Imagem maior que 4 MB: reduza antes de enviar.'
  return null
}

/** Confere o tipo pelo começo do arquivo (não confia só no cabeçalho). */
export function tipoPelosBytes(b: Uint8Array): string | null {
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png'
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg'
  if (b.length >= 12 && String.fromCharCode(...b.slice(0, 4)) === 'RIFF' && String.fromCharCode(...b.slice(8, 12)) === 'WEBP') return 'image/webp'
  return null
}
