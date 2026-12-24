import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { usuarioAtual } from '@/lib/auth'
import { auditar } from '@/lib/audit'
import { guardarAutorizacao, origemDe } from '@/lib/caixa-instagram-servidor'
import { veCaixaInstagram } from '@/lib/permissoes'

/** A Meta volta para cá depois do "Permitir". */
export async function GET(req: Request) {
  const tela = origemDe(req) + '/sistema/caixa-instagram'
  const usuario = await usuarioAtual()
  if (!usuario || !veCaixaInstagram(usuario.papel)) return NextResponse.redirect(origemDe(req) + '/sistema/login')
  const url = new URL(req.url)
  const jarra = await cookies()
  const esperado = jarra.get('caixa_ig_estado')?.value
  jarra.delete({ name: 'caixa_ig_estado', path: '/api/caixa-instagram' })
  if (url.searchParams.get('error')) return NextResponse.redirect(tela + '?ig=recusado')
  const codigo = url.searchParams.get('code')?.replace(/#_$/, '') // a Meta às vezes põe "#_" no fim
  if (!codigo || !esperado || url.searchParams.get('state') !== esperado) return NextResponse.redirect(tela + '?ig=expirou')
  try {
    await guardarAutorizacao(codigo, origemDe(req))
  } catch (e) {
    const motivo = e instanceof Error ? e.message.slice(0, 250) : 'sem detalhe'
    console.error('Conexão do Instagram da Caixa falhou:', motivo)
    return NextResponse.redirect(tela + '?ig=falhou&motivo=' + encodeURIComponent(motivo))
  }
  await auditar({ usuario, acao: 'ALTERAR', entidade: 'PostCaixa', resumo: 'Conectou o Instagram da Caixa de Conversas' })
  return NextResponse.redirect(tela + '?ig=ok')
}
