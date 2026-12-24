import { randomBytes } from 'node:crypto'
import { NextResponse } from 'next/server'
import { usuarioAtual } from '@/lib/auth'
import { urlAutorizacao } from '@/lib/caixa-instagram'
import { idsDoLogin, origemDe } from '@/lib/caixa-instagram-servidor'
import { veCaixaInstagram } from '@/lib/permissoes'

/** Botão "Conectar": manda para a tela da Meta (login unificado). */
export async function GET(req: Request) {
  const origem = origemDe(req)
  const usuario = await usuarioAtual()
  if (!usuario || !veCaixaInstagram(usuario.papel)) return NextResponse.redirect(origem + '/sistema/login')
  const ids = await idsDoLogin()
  if (!ids) return NextResponse.redirect(origem + '/sistema/caixa-instagram?ig=sem-credenciais')
  const estado = randomBytes(24).toString('base64url')
  const resposta = NextResponse.redirect(urlAutorizacao(ids.appId, ids.configId, origem, estado))
  resposta.cookies.set('caixa_ig_estado', estado, { httpOnly: true, sameSite: 'lax', secure: origem.startsWith('https://'), path: '/api/caixa-instagram', maxAge: 900 })
  return resposta
}
