'use server'

import { revalidatePath } from 'next/cache'
import { del, head } from '@vercel/blob'
import { db } from '@/lib/db'
import { auditar } from '@/lib/audit'
import { exigirCaixaInstagramAction, type UsuarioLogado } from '@/lib/auth'
import { MAXIMO_CARROSSEL, ehHorario, erroDoArquivoCaixa, esquemaPacote, pertenceAoPostCaixa, problemaDoPost, problemaNaLegenda, type Pacote } from '@/lib/caixa-instagram'
import * as servidor from '@/lib/caixa-instagram-servidor'
import type { EstadoForm } from '@/components/form'

const atualizar = () => revalidatePath('/sistema', 'layout')
const anotar = (usuario: UsuarioLogado, resumo: string, entidadeId?: string) => auditar({ usuario, acao: 'ALTERAR', entidade: 'PostCaixa', entidadeId, resumo })
const campo = (d: FormData, nome: string) => String(d.get(nome) ?? '').trim()
const EM_ESPERA = { status: { in: ['AGUARDANDO', 'ERRO'] } }
const JA_SAIU = 'Este post já saiu ou está saindo agora.'

// ---- Conexão ----

export async function salvarCredenciais(_e: EstadoForm, d: FormData): Promise<EstadoForm> {
  const usuario = await exigirCaixaInstagramAction()
  const [appId, segredo, configId] = [campo(d, 'appId'), campo(d, 'segredo'), campo(d, 'configId')]
  if (!/^\d{6,25}$/.test(appId)) return { erro: 'O ID do app tem só números. Confira se não entrou uma letra junto.' }
  if (!/^[0-9a-f]{20,64}$/i.test(segredo)) return { erro: 'A chave secreta parece incompleta. Na Meta, clique em Mostrar e copie de novo.' }
  if (!/^\d{6,25}$/.test(configId)) return { erro: 'O ID da configuração tem só números. Confira se não entrou uma letra junto.' }
  await servidor.guardarCredenciais(appId, segredo, configId)
  await anotar(usuario, 'Guardou os dados do app da Meta (Instagram da Caixa)')
  atualizar()
  return { ok: 'Guardado. Agora clique em "Conectar o Instagram".' }
}

export async function desconectar(_e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirCaixaInstagramAction()
  await servidor.esquecerAutorizacao()
  await anotar(usuario, 'Desconectou o Instagram da Caixa de Conversas')
  atualizar()
  return { ok: 'Desconectado. Nada mais sai sozinho até conectar de novo.' }
}

export async function salvarRitmo(_e: EstadoForm, d: FormData): Promise<EstadoForm> {
  const usuario = await exigirCaixaInstagramAction()
  const horarios = d.getAll('horario').map(String).filter(ehHorario)
  const dias = d.getAll('dia').map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6)
  if (horarios.length > 0 !== dias.length > 0) return { erro: 'Marque pelo menos um horário e um dia (ou desmarque tudo para parar a fila).' }
  await servidor.gravarRitmo({ horarios, dias })
  await anotar(usuario, horarios.length ? `Fila da Caixa: sai às ${horarios.join('h, ')}h em ${dias.length} dia(s) da semana` : 'Parou a fila da Caixa')
  atualizar()
  return { ok: horarios.length ? 'Horários salvos.' : 'Fila parada: nada sai sozinho.' }
}

// ---- Fila ----

async function buscar(id: string) {
  return db.postCaixa.findUnique({ where: { id }, include: { arquivos: true } })
}

export async function aprovar(id: string, versao: string, _e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirCaixaInstagramAction()
  const p = await buscar(id)
  if (!p) return { erro: 'Post não encontrado.' }
  const problema = problemaDoPost(p)
  if (problema) return { erro: problema }
  // Vale só para o conteúdo que estava na tela de quem clicou.
  if (p.atualizadoEm.toISOString() !== versao) return { erro: 'Este post mudou depois que a tela abriu. Atualize a página e confira de novo.' }
  const r = await db.postCaixa.updateMany({ where: { id, status: 'AGUARDANDO', atualizadoEm: p.atualizadoEm }, data: { aprovado: true, aprovadoEm: new Date(), aprovadoPorNome: usuario.nome } })
  if (!r.count) return { erro: JA_SAIU }
  await anotar(usuario, `Aprovou "${p.titulo}" para o Instagram da Caixa`, id)
  atualizar()
  return { ok: 'Aprovado.' }
}

export async function aprovarTodos(_e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirCaixaInstagramAction()
  const lista = await db.postCaixa.findMany({ where: { status: 'AGUARDANDO', aprovado: false }, include: { arquivos: true } })
  const prontos = lista.filter((p) => !problemaDoPost(p))
  const r = await db.postCaixa.updateMany({ where: { id: { in: prontos.map((p) => p.id) }, status: 'AGUARDANDO' }, data: { aprovado: true, aprovadoEm: new Date(), aprovadoPorNome: usuario.nome } })
  await anotar(usuario, `Aprovou ${r.count} posts de uma vez para o Instagram da Caixa`)
  atualizar()
  const faltam = lista.length - prontos.length
  return { ok: `${r.count} post(s) aprovado(s).${faltam ? ` ${faltam} ficaram de fora porque falta alguma coisa (veja o aviso em cada um).` : ''}` }
}

export async function tirarAprovacao(id: string, _e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirCaixaInstagramAction()
  const r = await db.postCaixa.updateMany({ where: { id, ...EM_ESPERA }, data: { aprovado: false, aprovadoEm: null, aprovadoPorNome: null } })
  if (!r.count) return { erro: JA_SAIU }
  await anotar(usuario, 'Tirou a aprovação de um post da Caixa', id)
  atualizar()
  return { ok: 'Aprovação tirada.' }
}

/** Mudou o texto, precisa aprovar de novo. */
export async function editar(id: string, _e: EstadoForm, d: FormData): Promise<EstadoForm> {
  const usuario = await exigirCaixaInstagramAction()
  const titulo = campo(d, 'titulo').slice(0, 200)
  const legenda = campo(d, 'legenda').replace(/\r\n/g, '\n')
  if (titulo.length < 3) return { erro: 'Dê um nome ao post.' }
  const problema = problemaNaLegenda(legenda)
  if (problema) return { erro: problema }
  const r = await db.postCaixa.updateMany({
    where: { id, ...EM_ESPERA },
    data: { titulo, legenda, rotuloIa: d.get('rotuloIa') === '1', aprovado: false, aprovadoEm: null, aprovadoPorNome: null, containerId: null },
  })
  if (!r.count) return { erro: JA_SAIU }
  await anotar(usuario, `Alterou o post "${titulo}" da Caixa`, id)
  atualizar()
  return { ok: 'Salvo. Aprove de novo para ele poder sair.' }
}

export async function mover(id: string, direcao: 'subir' | 'descer', _e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  await exigirCaixaInstagramAction()
  const lista = await db.postCaixa.findMany({ where: { status: { not: 'PUBLICADO' } }, orderBy: [{ ordem: 'asc' }, { criadoEm: 'asc' }], select: { id: true } })
  const i = lista.findIndex((x) => x.id === id)
  const j = direcao === 'subir' ? i - 1 : i + 1
  if (i < 0 || j < 0 || j >= lista.length) return null
  ;[lista[i], lista[j]] = [lista[j], lista[i]]
  // SQL direto: mudar a ordem não pode mexer no atualizadoEm (a rotina usa para saber se um post parou no meio).
  await db.$transaction(lista.map((x, k) => db.$executeRaw`UPDATE "PostCaixa" SET "ordem" = ${k + 1} WHERE "id" = ${x.id}`))
  atualizar()
  return null
}

export async function publicarAgora(id: string, _e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirCaixaInstagramAction()
  await anotar(usuario, 'Clicou em "Publicar agora" num post da Caixa', id)
  const r = await servidor.publicarAgora(id)
  atualizar()
  return r.ok ? { ok: r.resumo } : { erro: r.resumo }
}

export async function tentarDeNovo(id: string, _e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  await exigirCaixaInstagramAction()
  // Guarda o containerId: antes de repetir, o sistema pergunta ao Instagram se já não saiu.
  const r = await db.postCaixa.updateMany({ where: { id, status: 'ERRO' }, data: { status: 'AGUARDANDO', erro: null } })
  atualizar()
  return r.count ? { ok: 'Voltou para a fila.' } : { erro: JA_SAIU }
}

/** Post que já foi postado pelo celular: sai da fila sem publicar de novo. */
export async function marcarPostadoAMao(id: string, _e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirCaixaInstagramAction()
  const r = await db.postCaixa.updateMany({ where: { id, ...EM_ESPERA }, data: { status: 'PUBLICADO', comoSaiu: 'MANUAL', publicadoEm: new Date(), erro: null } })
  if (!r.count) return { erro: JA_SAIU }
  await anotar(usuario, 'Marcou um post da Caixa como postado à mão', id)
  atualizar()
  return { ok: 'Marcado como já postado.' }
}

export async function excluir(id: string, _e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirCaixaInstagramAction()
  const p = await buscar(id)
  if (!p) return { erro: 'Post não encontrado.' }
  const r = await db.postCaixa.deleteMany({ where: { id, ...EM_ESPERA } })
  if (!r.count) return { erro: JA_SAIU }
  if (p.arquivos.length) await del(p.arquivos.map((a) => a.pathname)).catch(() => {})
  await anotar(usuario, `Excluiu "${p.titulo}" da fila da Caixa`, id)
  atualizar()
  return { ok: 'Excluído da fila.' }
}

// ---- Entrada de posts (pacote .zip ou um post novo) ----

/** Cria os posts do pacote que ainda não existem, no fim da fila e sem aprovação. Devolve em quais enviar os arquivos. */
export async function criarDoPacote(dados: Pacote): Promise<{ erro?: string; enviar?: { id: string; ordens: number[] }[] }> {
  const usuario = await exigirCaixaInstagramAction()
  const r = esquemaPacote.safeParse(dados)
  if (!r.success) return { erro: r.error.issues[0].message }
  const ids = r.data.posts.map((p) => p.id)
  if (new Set(ids).size !== ids.length) return { erro: 'O pacote tem dois posts com o mesmo id.' }
  const existentes = await db.postCaixa.findMany({ where: { id: { in: ids } }, select: { id: true, status: true, arquivos: { select: { ordem: true } } } })
  const jaTem = new Map(existentes.map((e) => [e.id, e]))
  let ordem = (await db.postCaixa.aggregate({ _max: { ordem: true } }))._max.ordem ?? 0
  const novos = r.data.posts.filter((p) => !jaTem.has(p.id))
  await db.postCaixa.createMany({
    data: novos.map((p) => ({ id: p.id, titulo: p.titulo, formato: p.formato, legenda: p.legenda, rotuloIa: p.rotuloIa, esperados: p.arquivos.length, ordem: ++ordem, criadoPorNome: usuario.nome })),
    skipDuplicates: true,
  })
  await auditar({ usuario, acao: 'CRIAR', entidade: 'PostCaixa', resumo: `Pôs ${novos.length} posts na fila da Caixa` })
  atualizar()
  // Envio interrompido: só os arquivos que faltam. Post completo não é tocado.
  const enviar = r.data.posts.flatMap((p) => {
    const e = jaTem.get(p.id)
    if (e && e.status !== 'AGUARDANDO') return []
    const tem = new Set(e?.arquivos.map((a) => a.ordem))
    const ordens = p.arquivos.map((_, i) => i + 1).filter((o) => !tem.has(o))
    return ordens.length ? [{ id: p.id, ordens }] : []
  })
  return { enviar }
}

/** Depois que o navegador enviou ao Blob: confere que o arquivo existe e guarda na posição certa. */
export async function registrarArquivo(postId: string, a: { pathname: string; nome: string; ordem: number }): Promise<{ erro?: string }> {
  await exigirCaixaInstagramAction()
  if (!pertenceAoPostCaixa(a.pathname, postId)) return { erro: 'Arquivo não pertence a este post.' }
  const post = await db.postCaixa.findUnique({ where: { id: postId }, select: { status: true, _count: { select: { arquivos: true } } } })
  if (post?.status !== 'AGUARDANDO') return { erro: 'Este post não aceita arquivos.' }
  if (post._count.arquivos >= MAXIMO_CARROSSEL) return { erro: `Máximo de ${MAXIMO_CARROSSEL} arquivos por post.` }
  let info
  try {
    info = await head(a.pathname)
  } catch {
    return { erro: 'O arquivo não chegou ao armazenamento. Tente de novo.' }
  }
  const erro = erroDoArquivoCaixa(info.contentType, info.size)
  if (erro) {
    await del(a.pathname).catch(() => {})
    return { erro }
  }
  await db.$transaction([
    db.arquivoPostCaixa.upsert({
      where: { pathname: a.pathname },
      update: {},
      create: { postId, pathname: a.pathname, nome: a.nome.slice(0, 200), tipo: info.contentType, tamanho: info.size, ordem: Math.max(1, Math.min(99, Math.trunc(a.ordem) || 1)) },
    }),
    // Arquivo novo = conteúdo mudou: perde a aprovação.
    db.postCaixa.update({ where: { id: postId }, data: { aprovado: false, aprovadoEm: null, aprovadoPorNome: null, containerId: null } }),
  ])
  atualizar()
  return {}
}
