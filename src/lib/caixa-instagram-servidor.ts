import 'server-only'
import type { ArquivoPostCaixa, PostCaixa } from '@prisma/client'
import { chaveDasSessoes } from './auth'
import { criptografar, descriptografar } from './cripto'
import { db } from './db'
import { site } from './site'
import { caminhoAssinado } from './caixa-instagram-endereco'
import {
  CONTA_CAIXA,
  GRAPH,
  ROTA_RETORNO,
  acharCaixa,
  lerRitmo,
  mensagemDeErro,
  paradoHaTempo,
  pertoDeVencer,
  problemaDoPost,
  situacaoDoConteiner,
  vagaDoDisparo,
  vencimento,
  type Horario,
  type Ritmo,
} from './caixa-instagram'

// Onde cada coisa fica na tabela Configuracao. A chave secreta do app e a
// autorização ficam criptografadas (CHAVE_CRIPTOGRAFIA), nunca em texto puro.
const C = {
  appId: 'caixaIgAppId',
  segredo: 'caixaIgAppSecretCripto',
  configId: 'caixaIgConfigId',
  token: 'caixaIgTokenCripto',
  tokenEm: 'caixaIgTokenEm',
  venceEm: 'caixaIgTokenVence',
  contaId: 'caixaIgContaId',
  ritmo: 'caixaIgRitmo',
  ultimaRotina: 'caixaIgUltimaRotina',
  ultimoResumo: 'caixaIgUltimoResumo',
  erroGeral: 'caixaIgErro',
}

const ler = async (chave: string) => (await db.configuracao.findUnique({ where: { chave } }))?.valor || null
const gravar = (chave: string, valor: string) => db.configuracao.upsert({ where: { chave }, create: { chave, valor }, update: { valor } })

/** Endereço do sistema: o oficial em produção, o da própria requisição no teste local. */
export const origemDe = (req: Request) => (process.env.NODE_ENV === 'production' ? site.url : new URL(req.url).origin)

export async function guardarCredenciais(appId: string, segredo: string, configId: string): Promise<void> {
  await gravar(C.appId, appId)
  await gravar(C.segredo, criptografar(segredo)!)
  await gravar(C.configId, configId)
}

export async function idsDoLogin(): Promise<{ appId: string; configId: string } | null> {
  const [appId, configId] = await Promise.all([ler(C.appId), ler(C.configId)])
  return appId && configId ? { appId, configId } : null
}

async function credenciais() {
  const [appId, segredo] = await Promise.all([ler(C.appId), ler(C.segredo)])
  return appId && segredo ? { appId, segredo: descriptografar(segredo)! } : null
}

export async function situacaoDaConexao() {
  const [appId, segredo, configId, token, tokenEm, venceEm, ultimaRotina, ultimoResumo, erroGeral] = await Promise.all(
    [C.appId, C.segredo, C.configId, C.token, C.tokenEm, C.venceEm, C.ultimaRotina, C.ultimoResumo, C.erroGeral].map(ler),
  )
  return { temCredenciais: !!(appId && segredo && configId), conectada: !!token, conectadaEm: tokenEm, venceEm, ultimaRotina, ultimoResumo, erroGeral }
}

export const ritmoAtual = async (): Promise<Ritmo> => lerRitmo(await ler(C.ritmo))
export const gravarRitmo = (r: Ritmo) => gravar(C.ritmo, JSON.stringify(r))

/** Quantas coisas pedem atenção (número no menu): posts com erro + erro geral da conexão. */
export async function avisosDaCaixa(): Promise<number> {
  const [erros, geral] = await Promise.all([db.postCaixa.count({ where: { status: 'ERRO' } }), ler(C.erroGeral)])
  return erros + (geral ? 1 : 0)
}

async function pedir(caminho: string, campos: Record<string, string>, metodo: 'GET' | 'POST' = 'GET'): Promise<Record<string, unknown>> {
  const p = new URLSearchParams(campos)
  const base = `${process.env.NODE_ENV === 'production' ? GRAPH : (process.env.CAIXA_GRAPH_TESTE ?? GRAPH)}/${caminho}`
  const r = await fetch(metodo === 'GET' ? `${base}?${p}` : base, {
    method: metodo,
    body: metodo === 'POST' ? p : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(60000),
  })
  const corpo = (await r.json().catch(() => null)) as Record<string, unknown> | null
  if (!r.ok) throw new Error(mensagemDeErro(r.status, corpo))
  return corpo ?? {}
}

/** Troca por uma autorização de longa duração (60 dias). Se a Meta não aceitar, fica a que já tem. */
async function estender(token: string, cred: { appId: string; segredo: string }) {
  try {
    const r = await pedir('oauth/access_token', { grant_type: 'fb_exchange_token', client_id: cred.appId, client_secret: cred.segredo, fb_exchange_token: token })
    return r.access_token ? { token: String(r.access_token), expiresIn: r.expires_in } : null
  } catch {
    return null
  }
}

/** Troca o código que a Meta devolveu pela autorização, acha a @caixadeconversas e guarda. */
export async function guardarAutorizacao(codigo: string, origem: string): Promise<void> {
  const cred = await credenciais()
  if (!cred) throw new Error('Faltam o ID do app, a chave secreta e o ID da configuração.')
  const agora = new Date()
  const r = await pedir('oauth/access_token', { client_id: cred.appId, client_secret: cred.segredo, redirect_uri: origem + ROTA_RETORNO, code: codigo })
  if (!r.access_token) throw new Error('A Meta não devolveu a autorização. Tente conectar de novo.')
  let token = String(r.access_token)
  let venceEm = vencimento(r.expires_in, agora)
  if (pertoDeVencer(venceEm, agora)) {
    const longo = await estender(token, cred)
    if (longo) {
      token = longo.token
      venceEm = vencimento(longo.expiresIn, agora)
    }
  }
  const q = (caminho: string, fields: string) => pedir(caminho, { fields, limit: '100', access_token: token }).catch(() => null)
  const respostas: unknown[] = [await q('me/assigned_instagram_accounts', 'id,username'), await q('me/accounts', 'instagram_business_account{id,username}')]
  const portfolios = (await q('me/businesses', 'id')) as { data?: { id: string }[] } | null
  for (const b of portfolios?.data ?? []) {
    respostas.push(await q(`${b.id}/instagram_business_accounts`, 'id,username'))
    respostas.push(await q(`${b.id}/owned_instagram_accounts`, 'id,username'))
  }
  const { conta, achadas } = acharCaixa(respostas)
  if (!conta) {
    throw new Error(
      achadas.length
        ? `Achei ${achadas.join(', ')}, mas não a @${CONTA_CAIXA}. Conecte de novo e marque a @${CONTA_CAIXA}.`
        : `Não achei nenhuma conta do Instagram. Na tela da Meta, marque a @${CONTA_CAIXA}.`,
    )
  }
  await gravar(C.token, criptografar(token)!)
  await gravar(C.tokenEm, agora.toISOString())
  await gravar(C.venceEm, venceEm ? venceEm.toISOString() : '')
  await gravar(C.contaId, conta.id)
  await gravar(C.erroGeral, '')
}

/** Desliga a publicação: apaga a autorização guardada aqui (não mexe na Meta). */
export async function esquecerAutorizacao(): Promise<void> {
  await db.configuracao.deleteMany({ where: { chave: { in: [C.token, C.tokenEm, C.venceEm, C.contaId, C.erroGeral] } } })
}

async function acesso(): Promise<{ token: string; contaId: string }> {
  const [guardado, contaId, vence] = await Promise.all([ler(C.token), ler(C.contaId), ler(C.venceEm)])
  if (!guardado || !contaId) throw new Error('A conta do Instagram ainda não foi conectada.')
  let token = descriptografar(guardado)!
  const agora = new Date()
  const venceEm = vence ? new Date(vence) : null
  if (venceEm && venceEm <= agora) throw new Error('A autorização do Instagram venceu. Clique em "Conectar de novo".')
  if (pertoDeVencer(venceEm, agora)) {
    const cred = await credenciais()
    const longo = cred ? await estender(token, cred) : null
    const novo = longo ? vencimento(longo.expiresIn, agora) : null
    if (longo && (!novo || novo > venceEm!)) {
      token = longo.token
      await gravar(C.token, criptografar(token)!)
      await gravar(C.tokenEm, agora.toISOString())
      await gravar(C.venceEm, novo ? novo.toISOString() : '')
    }
  }
  return { token, contaId }
}

type Post = PostCaixa & { arquivos: ArquivoPostCaixa[] }
const comArquivos = { arquivos: { orderBy: [{ ordem: 'asc' as const }, { criadoEm: 'asc' as const }] } }
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function situacao(containerId: string, token: string) {
  const s = await pedir(containerId, { fields: 'status_code,status', access_token: token })
  return { sit: situacaoDoConteiner(s.status_code as string | undefined), detalhe: String(s.status ?? s.status_code ?? '') }
}

/** Espera o Instagram processar. false = o tempo acabou e ele ainda está processando. */
async function esperarPronto(containerId: string, token: string, ate: number, passoMs: number): Promise<boolean> {
  while (true) {
    const { sit, detalhe } = await situacao(containerId, token)
    if (sit === 'pronto' || sit === 'publicado') return true
    if (sit !== 'processando') throw new Error(`O Instagram não conseguiu processar o arquivo (${detalhe}).`)
    if (Date.now() + passoMs + 5000 > ate) return false
    await espera(passoMs)
  }
}

async function criarConteiner(post: Post, token: string, contaId: string, ate: number): Promise<string> {
  const endereco = (a: ArquivoPostCaixa) => site.url + caminhoAssinado(a, new Date(), chaveDasSessoes())
  const criar = async (campos: Record<string, string>) => {
    const id = (await pedir(`${contaId}/media`, { ...campos, access_token: token }, 'POST')).id
    if (!id) throw new Error('O Instagram não aceitou o arquivo (não devolveu o número do envio).')
    return String(id)
  }
  const comuns: Record<string, string> = { caption: post.legenda, ...(post.rotuloIa ? { is_ai_generated: 'true' } : {}) }
  if (post.formato === 'REELS') return criar({ ...comuns, media_type: 'REELS', video_url: endereco(post.arquivos[0]), share_to_feed: 'true' })
  if (post.formato === 'FEED') return criar({ ...comuns, image_url: endereco(post.arquivos[0]) })
  const filhos: string[] = []
  for (const a of post.arquivos) filhos.push(await criar({ image_url: endereco(a), is_carousel_item: 'true' }))
  for (const f of filhos) {
    if (!(await esperarPronto(f, token, ate, 3000))) throw new Error('O Instagram demorou demais para receber as imagens do carrossel. Tente de novo.')
  }
  return criar({ ...comuns, media_type: 'CAROUSEL', children: filhos.join(',') })
}

/**
 * Leva um post (já reservado para esta rodada) até o fim. Para nunca sair em
 * dobro: o número do contêiner é guardado antes de publicar, e uma nova tentativa
 * pergunta primeiro ao Instagram se aquele contêiner já foi publicado.
 */
async function levarAteOFim(post: Post, comoSaiu: 'ROTINA' | 'BOTAO', ate: number): Promise<string> {
  const { token, contaId } = await acesso()
  const guardar = (data: Parameters<typeof db.postCaixa.update>[0]['data']) => db.postCaixa.update({ where: { id: post.id }, data })
  const concluir = async (mediaId: string | null) => {
    const info: Record<string, unknown> = mediaId ? await pedir(mediaId, { fields: 'permalink', access_token: token }).catch(() => ({})) : {}
    await guardar({ status: 'PUBLICADO', mediaId, permalink: typeof info.permalink === 'string' ? info.permalink : null, publicadoEm: new Date(), comoSaiu, erro: null })
    return `publicado: ${post.titulo}`
  }

  let containerId = post.containerId
  if (containerId) {
    const { sit } = await situacao(containerId, token)
    if (sit === 'publicado') return concluir(null)
    if (sit === 'vencido' || sit === 'falhou') containerId = null
  }
  if (!containerId) {
    containerId = await criarConteiner(post, token, contaId, ate)
    await guardar({ containerId })
  }
  if (!(await esperarPronto(containerId, token, ate, post.formato === 'REELS' ? 10000 : 3000))) return `o Instagram ainda está processando "${post.titulo}"; a próxima rodada publica`
  await guardar({ status: 'PUBLICANDO' })
  let mediaId: string
  try {
    mediaId = String((await pedir(`${contaId}/media_publish`, { creation_id: containerId, access_token: token }, 'POST')).id)
  } catch (e) {
    // A resposta pode ter se perdido depois de publicar: pergunta antes de dar como erro.
    const depois = await situacao(containerId, token).catch(() => null)
    if (depois?.sit === 'publicado') return concluir(null)
    throw e
  }
  return concluir(mediaId)
}

async function executar(id: string, comoSaiu: 'ROTINA' | 'BOTAO', tempoMs: number): Promise<{ ok: boolean; resumo: string }> {
  const post = await db.postCaixa.findUniqueOrThrow({ where: { id }, include: comArquivos })
  try {
    const problema = problemaDoPost(post)
    if (problema) throw new Error(problema)
    return { ok: true, resumo: await levarAteOFim(post, comoSaiu, Date.now() + tempoMs) }
  } catch (e) {
    const erro = e instanceof Error ? e.message : 'falhou'
    await db.postCaixa.update({ where: { id }, data: { status: 'ERRO', erro, tentativas: { increment: 1 } } })
    return { ok: false, resumo: `${post.titulo}: ${erro}` }
  }
}

/** Botão "Publicar agora": só post aprovado; não gasta o horário da rotina. */
export async function publicarAgora(id: string): Promise<{ ok: boolean; resumo: string }> {
  const dezMinutosAtras = new Date(Date.now() - 10 * 60000)
  const reservado = await db.postCaixa.updateMany({
    where: { id, aprovado: true, OR: [{ status: 'AGUARDANDO' }, { status: { in: ['PROCESSANDO', 'PUBLICANDO'] }, atualizadoEm: { lt: dezMinutosAtras } }] },
    data: { status: 'PROCESSANDO', erro: null },
  })
  if (!reservado.count) return { ok: false, resumo: 'Este post não está aprovado ou já está saindo.' }
  return executar(id, 'BOTAO', 270000)
}

/**
 * Rotina da Vercel. Em cada horário ligado, publica UM post: o que ficou pela
 * metade na rodada anterior ou o próximo aprovado da fila. Repetir o mesmo
 * disparo não publica outro (a vaga dia+horário é única no banco).
 */
export async function rodarRotina(turno: Horario): Promise<{ ok: boolean; resumo: string }> {
  const agora = new Date()
  const vaga = vagaDoDisparo(await ritmoAtual(), turno, agora)
  const anotar = async (ok: boolean, resumo: string, erroGeral = '') => {
    await gravar(C.ultimaRotina, new Date().toISOString())
    await gravar(C.ultimoResumo, resumo)
    await gravar(C.erroGeral, erroGeral)
    return { ok, resumo }
  }
  if (!vaga) return { ok: true, resumo: 'horário desligado' }
  if (await db.postCaixa.count({ where: { vaga } })) return { ok: true, resumo: 'este horário já foi usado' }
  try {
    await acesso()
  } catch (e) {
    const erro = (e as Error).message
    return anotar(false, erro, erro)
  }

  const noMeio = await db.postCaixa.findFirst({ where: { status: { in: ['PROCESSANDO', 'PUBLICANDO'] } }, orderBy: { atualizadoEm: 'asc' } })
  if (noMeio && !paradoHaTempo(noMeio.atualizadoEm, agora)) return anotar(true, `"${noMeio.titulo}" está sendo publicado agora`)
  const escolhido = noMeio ?? (await db.postCaixa.findFirst({ where: { aprovado: true, status: 'AGUARDANDO' }, orderBy: [{ ordem: 'asc' }, { criadoEm: 'asc' }] }))
  if (!escolhido) return anotar(true, 'nenhum post aprovado na fila')
  try {
    const reservado = await db.postCaixa.updateMany({
      where: { id: escolhido.id, status: escolhido.status, atualizadoEm: escolhido.atualizadoEm },
      data: { status: 'PROCESSANDO', vaga, erro: null },
    })
    if (!reservado.count) return { ok: true, resumo: 'outra rodada já pegou este post' }
  } catch (e) {
    if ((e as { code?: string }).code === 'P2002') return { ok: true, resumo: 'este horário já foi usado' }
    throw e
  }
  const r = await executar(escolhido.id, 'ROTINA', 270000)
  return anotar(r.ok, r.resumo)
}
