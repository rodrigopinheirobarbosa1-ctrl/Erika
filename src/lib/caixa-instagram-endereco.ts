// Só no servidor (usa node:crypto). Testado em testes/caixa-instagram.test.ts.
import { createHmac, timingSafeEqual } from 'node:crypto'

// ---- Endereço temporário do arquivo (o Instagram baixa por ele) ----
// O Blob é privado: o arquivo só sai por este endereço assinado, que vale 2 horas.
// Fica fora de /api porque o robots.txt fecha /api e a Meta respeita o robots.txt.

export const VALIDADE_ENDERECO_MS = 2 * 3600000

const assinar = (texto: string, chave: string) => createHmac('sha256', chave).update('caixa-instagram:' + texto).digest('base64url')

export function caminhoAssinado(arquivo: { id: string; tipo: string }, agora: Date, chave: string): string {
  const vence = Math.floor((agora.getTime() + VALIDADE_ENDERECO_MS) / 1000)
  const ext = arquivo.tipo.startsWith('image/') ? 'jpg' : 'mp4'
  return `/midia-caixa/${arquivo.id}.${vence}.${assinar(`${arquivo.id}.${vence}`, chave)}.${ext}`
}

/** Id do arquivo, se a assinatura confere e o prazo não passou. */
export function conferirCaminho(nome: string, agora: Date, chave: string): string | null {
  const m = /^([a-z0-9]{10,40})\.(\d{10})\.([\w-]{43})\.(jpg|mp4)$/i.exec(nome)
  if (!m || Number(m[2]) * 1000 < agora.getTime()) return null
  const a = Buffer.from(m[3])
  const b = Buffer.from(assinar(`${m[1]}.${m[2]}`, chave))
  return a.length === b.length && timingSafeEqual(a, b) ? m[1] : null
}
