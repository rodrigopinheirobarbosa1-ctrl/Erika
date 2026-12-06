'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { del, get, head, put } from '@vercel/blob'
import { z } from 'zod'
import { db } from '@/lib/db'
import { exigirAtividadesAction } from '@/lib/auth'
import { auditar } from '@/lib/audit'
import { lerData } from '@/lib/formatos'
import { FORMATOS, MAXIMO_ARQUIVOS, caminhoNoBlob, erroDoArquivo, pertenceAoPost } from '@/lib/postagens'
import { BLOCOS_MOSAICO, PREFIXO_MOSAICO, aplicarMosaico } from '@/lib/mosaico'
import { ATIVIDADES, POSTS_PLANO } from '@/lib/plano-90-dias'
import { POSTS_PACOTE } from '@/lib/pacote-lancamento'
import { POSTS_SEMANAS_4_6, observacaoCompleta } from '@/lib/posts-semanas-4-6'
import { anexarAoPost } from '@/lib/ponte-mcp'
import type { EstadoForm } from '@/components/form'

const vazio = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? null : v)
const texto = (max: number) => z.preprocess(vazio, z.string().trim().max(max).nullable())

const esquema = z.object({
  titulo: z.string().trim().min(3, 'Dê um nome ao post (ex.: Post 1 — Apresentação).').max(200),
  data: z.string().min(1, 'Informe a data prevista.'),
  formato: z.enum(Object.keys(FORMATOS) as [keyof typeof FORMATOS, ...(keyof typeof FORMATOS)[]]).default('FEED'),
  legenda: texto(2200), // limite de legenda do Instagram
  observacao: texto(2000),
  atividadeId: texto(40),
  ordem: z.preprocess(vazio, z.coerce.number().int().min(0).max(9999).nullable()),
})

const atualizar = () => {
  revalidatePath('/sistema', 'layout')
  // A página inicial mostra os posts já postados (galeria do Instagram).
  revalidatePath('/')
}

export async function salvarPostagem(id: string | null, _e: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const usuario = await exigirAtividadesAction()
  const r = esquema.safeParse(Object.fromEntries(dados))
  if (!r.success) return { erro: r.error.issues[0].message }
  const data = lerData(r.data.data)
  if (!data) return { erro: 'Data inválida.' }
  const campos = {
    titulo: r.data.titulo,
    data,
    formato: r.data.formato,
    legenda: r.data.legenda,
    observacao: r.data.observacao,
    atividadeId: r.data.atividadeId,
    ordem: r.data.ordem ?? 0,
  }
  if (id) {
    await db.postagem.update({ where: { id }, data: campos })
    await auditar({ usuario, acao: 'ALTERAR', entidade: 'Postagem', entidadeId: id, resumo: `Alterou o post "${campos.titulo}"` })
    atualizar()
    redirect(`/sistema/instagram/${id}?salvo=1`)
  }
  const novo = await db.postagem.create({ data: { ...campos, criadoPorNome: usuario.nome } })
  await auditar({ usuario, acao: 'CRIAR', entidade: 'Postagem', entidadeId: novo.id, resumo: `Criou o post "${campos.titulo}"` })
  atualizar()
  redirect(`/sistema/instagram/${novo.id}#arquivos`)
}

/** Depois que o navegador enviou o arquivo ao Blob: confere que ele existe e guarda. */
export async function registrarArquivo(postagemId: string, arquivo: { pathname: string; nome: string }): Promise<{ erro?: string }> {
  const usuario = await exigirAtividadesAction()
  if (!pertenceAoPost(arquivo.pathname, postagemId)) return { erro: 'Arquivo não pertence a este post.' }
  const post = await db.postagem.findUnique({ where: { id: postagemId }, select: { ativo: true, titulo: true, _count: { select: { arquivos: true } } } })
  if (!post?.ativo) return { erro: 'Post não encontrado.' }
  if (post._count.arquivos >= MAXIMO_ARQUIVOS) return { erro: `Máximo de ${MAXIMO_ARQUIVOS} arquivos por post.` }
  let info
  try {
    info = await head(arquivo.pathname)
  } catch {
    return { erro: 'O arquivo não chegou ao armazenamento. Tente de novo.' }
  }
  const erro = erroDoArquivo(info.contentType, info.size)
  if (erro) {
    await del(arquivo.pathname).catch(() => {})
    return { erro }
  }
  const ultimo = await db.arquivoPostagem.findFirst({ where: { postagemId }, orderBy: { ordem: 'desc' }, select: { ordem: true } })
  await db.arquivoPostagem.upsert({
    where: { pathname: arquivo.pathname },
    update: {},
    create: { postagemId, pathname: arquivo.pathname, nome: arquivo.nome.slice(0, 200), tipo: info.contentType, tamanho: info.size, ordem: (ultimo?.ordem ?? 0) + 1 },
  })
  await auditar({ usuario, acao: 'ALTERAR', entidade: 'Postagem', entidadeId: postagemId, resumo: `Anexou "${arquivo.nome.slice(0, 80)}" ao post "${post.titulo}"` })
  atualizar()
  return {}
}

/** Muda a ordem no carrossel (troca com o vizinho). */
export async function moverArquivo(id: string, direcao: 'subir' | 'descer', _e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  await exigirAtividadesAction()
  const a = await db.arquivoPostagem.findUnique({ where: { id } })
  if (!a) return { erro: 'Arquivo não encontrado.' }
  const lista = await db.arquivoPostagem.findMany({ where: { postagemId: a.postagemId }, orderBy: [{ ordem: 'asc' }, { criadoEm: 'asc' }], select: { id: true } })
  const i = lista.findIndex((x) => x.id === id)
  const j = direcao === 'subir' ? i - 1 : i + 1
  if (j < 0 || j >= lista.length) return null
  ;[lista[i], lista[j]] = [lista[j], lista[i]]
  await db.$transaction(lista.map((x, k) => db.arquivoPostagem.update({ where: { id: x.id }, data: { ordem: k + 1 } })))
  atualizar()
  return null
}

export async function removerArquivo(id: string, _e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirAtividadesAction()
  const a = await db.arquivoPostagem.findUnique({ where: { id }, include: { postagem: { select: { titulo: true } } } })
  if (!a) return { erro: 'Arquivo não encontrado.' }
  await del(a.pathname).catch(() => {})
  await db.arquivoPostagem.delete({ where: { id } })
  await auditar({ usuario, acao: 'ALTERAR', entidade: 'Postagem', entidadeId: a.postagemId, resumo: `Removeu "${a.nome}" do post "${a.postagem.titulo}"` })
  atualizar()
  return { ok: 'Arquivo removido.' }
}

/**
 * "Postado": anota quem e quando. Se todos os posts da atividade ficaram
 * postados, a atividade (pendência) também é marcada como feita.
 */
export async function marcarPostada(id: string, _e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirAtividadesAction()
  const p = await db.postagem.findUnique({ where: { id } })
  if (!p?.ativo) return { erro: 'Post não encontrado.' }
  if (p.postadaEm) return { erro: 'Este post já está marcado como postado.' }
  await db.postagem.update({ where: { id }, data: { postadaEm: new Date(), postadaPorNome: usuario.nome } })
  let fechouAtividade = false
  if (p.atividadeId) {
    const faltam = await db.postagem.count({ where: { atividadeId: p.atividadeId, ativo: true, postadaEm: null } })
    const atividade = await db.atividade.findUnique({ where: { id: p.atividadeId }, select: { feitaEm: true, repetirDias: true, ativo: true } })
    if (faltam === 0 && atividade?.ativo && !atividade.feitaEm && !atividade.repetirDias) {
      await db.atividade.update({ where: { id: p.atividadeId }, data: { feitaEm: new Date(), feitaPorNome: usuario.nome, resultado: 'Postado no Instagram.' } })
      fechouAtividade = true
    }
  }
  await auditar({ usuario, acao: 'ALTERAR', entidade: 'Postagem', entidadeId: id, resumo: `Marcou como postado: "${p.titulo}"` })
  atualizar()
  redirect(`/sistema/instagram/${id}?postado=${fechouAtividade ? 'atividade' : '1'}`)
}

export async function desfazerPostada(id: string, _e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirAtividadesAction()
  const p = await db.postagem.update({ where: { id }, data: { postadaEm: null, postadaPorNome: null } })
  await auditar({ usuario, acao: 'ALTERAR', entidade: 'Postagem', entidadeId: id, resumo: `Desfez "postado" de "${p.titulo}"` })
  atualizar()
  return { ok: 'Voltou para "a postar".' }
}

/** Exclui o post e apaga as imagens do armazenamento (não fica cobrando espaço). */
export async function excluirPostagem(id: string, _e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirAtividadesAction()
  const arquivos = await db.arquivoPostagem.findMany({ where: { postagemId: id }, select: { pathname: true } })
  if (arquivos.length) await del(arquivos.map((a) => a.pathname)).catch(() => {})
  const p = await db.$transaction(async (tx) => {
    await tx.arquivoPostagem.deleteMany({ where: { postagemId: id } })
    return tx.postagem.update({ where: { id }, data: { ativo: false } })
  })
  await auditar({ usuario, acao: 'ALTERAR', entidade: 'Postagem', entidadeId: id, resumo: `Excluiu o post "${p.titulo}"` })
  atualizar()
  redirect('/sistema/instagram')
}

/** Cria um registro por post do plano de 90 dias, na data prevista (ids fixos: não duplica). */
export async function criarPostsDoPlano(_e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirAtividadesAction()
  const existentes = new Set(
    (await db.atividade.findMany({ where: { id: { in: POSTS_PLANO.map((p) => p.atividade) } }, select: { id: true } })).map((a) => a.id),
  )
  const r = await db.postagem.createMany({
    skipDuplicates: true,
    data: POSTS_PLANO.map((p) => ({
      id: p.id,
      atividadeId: existentes.has(p.atividade) ? p.atividade : null,
      data: lerData(p.data)!,
      ordem: p.ordem,
      titulo: p.titulo,
      observacao: p.observacao,
      criadoPorNome: 'Plano de 90 dias',
    })),
  })
  await auditar({ usuario, acao: 'CRIAR', entidade: 'Postagem', resumo: `Criou ${r.count} posts do plano de 90 dias` })
  atualizar()
  return { ok: r.count ? `${r.count} posts criados nas datas do plano. Agora é só anexar as imagens e a legenda de cada um.` : 'Os posts do plano já estavam criados.' }
}

/**
 * Pacote de lançamento: aplica textos, datas e formatos do documento de entrega
 * aos 9 posts e cria os 5 destaques (ids fixos). Post que já tem arquivo ou já
 * foi postado não é tocado (a importação pode ser repetida sem estragar nada).
 * Também atualiza o texto das atividades do plano ainda não feitas.
 * Devolve, para cada post, se o navegador deve enviar as imagens.
 */
export async function aplicarPacoteLancamento(): Promise<{ erro?: string; posts?: { id: string; enviar: boolean }[] }> {
  const usuario = await exigirAtividadesAction()
  const ids = POSTS_PACOTE.map((p) => p.id)
  const existentes = await db.postagem.findMany({ where: { id: { in: ids } }, select: { id: true, ativo: true, postadaEm: true, _count: { select: { arquivos: true } } } })
  const porId = new Map(existentes.map((p) => [p.id, p]))
  const atividadesExistentes = new Set(
    (await db.atividade.findMany({ where: { id: { in: [...POSTS_PACOTE.map((p) => p.atividade), ...ATIVIDADES.map((a) => a.id)] } }, select: { id: true } })).map((a) => a.id),
  )
  const resultado: { id: string; enviar: boolean }[] = []
  await db.$transaction(async (tx) => {
    for (const p of POSTS_PACOTE) {
      const atual = porId.get(p.id)
      const intocavel = atual && (atual.postadaEm || atual._count.arquivos > 0)
      resultado.push({ id: p.id, enviar: !intocavel })
      if (intocavel) continue
      const campos = {
        titulo: p.titulo,
        data: lerData(p.data)!,
        ordem: p.ordem,
        formato: p.formato,
        legenda: p.legenda,
        observacao: p.observacao,
        atividadeId: atividadesExistentes.has(p.atividade) ? p.atividade : null,
        ativo: true,
      }
      if (atual) await tx.postagem.update({ where: { id: p.id }, data: campos })
      else await tx.postagem.create({ data: { id: p.id, ...campos, criadoPorNome: 'Pacote de lançamento' } })
    }
    // Atividades do plano ainda não feitas: título e "como fazer" da versão atual do plano.
    for (const a of ATIVIDADES) {
      if (!atividadesExistentes.has(a.id)) continue
      await tx.atividade.updateMany({ where: { id: a.id, feitaEm: null }, data: { titulo: a.titulo, detalhe: a.detalhe ?? null } })
    }
    // Posts semanais ainda não postados e sem imagem: título da versão atual do plano.
    for (const p of POSTS_PLANO.filter((x) => !ids.includes(x.id))) {
      await tx.postagem.updateMany({ where: { id: p.id, postadaEm: null, arquivos: { none: {} } }, data: { titulo: p.titulo, observacao: p.observacao } })
    }
  })
  await auditar({ usuario, acao: 'ALTERAR', entidade: 'Postagem', resumo: `Aplicou o pacote de lançamento do Instagram (${resultado.filter((r) => r.enviar).length} posts preparados)` })
  atualizar()
  return { posts: resultado }
}

/**
 * Mosaico da logo: troca a 1ª imagem de cada um dos 9 posts do pacote pela mesma
 * imagem com o seu pedaço do monograma (ver src/lib/mosaico.ts). Lê o original no
 * Blob, desenha aqui no servidor, grava a nova e só então apaga a antiga. Imagem
 * que já tem o mosaico (nome começa com "mosaico-") fica como está: pode repetir.
 */
export async function aplicarMosaicoNosPosts(_e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirAtividadesAction()
  const feitos: number[] = []
  const problemas: string[] = []
  const semImagem: number[] = []
  let jaTinham = 0
  for (const bloco of BLOCOS_MOSAICO) {
    for (const [i, postagemId] of bloco.posts.entries()) {
      const pedaco = i + 1
      const numero = bloco.primeiro + i
      const arquivo = await db.arquivoPostagem.findFirst({
        where: { postagemId, postagem: { ativo: true } },
        orderBy: [{ ordem: 'asc' }, { criadoEm: 'asc' }],
        select: { id: true, pathname: true, nome: true, tipo: true },
      })
      if (!arquivo) {
        semImagem.push(numero)
        continue
      }
      if (arquivo.nome.startsWith(PREFIXO_MOSAICO)) {
        jaTinham++
        continue
      }
      if (!arquivo.tipo.startsWith('image/')) {
        problemas.push(`Post ${numero}: a 1ª mídia não é imagem`)
        continue
      }
      try {
        const lido = await get(arquivo.pathname, { access: 'private' })
        if (!lido || lido.statusCode !== 200 || !lido.stream) throw new Error('não achei a imagem no armazenamento')
        const original = Buffer.from(await new Response(lido.stream).arrayBuffer())
        const nova = await aplicarMosaico(original, pedaco)
        const nome = `${PREFIXO_MOSAICO}${arquivo.nome.replace(/\.[a-z0-9]{2,5}$/i, '')}.png`.slice(0, 200)
        const salvo = await put(caminhoNoBlob(postagemId, nome, 'image/png'), nova, { access: 'private', contentType: 'image/png', addRandomSuffix: true })
        await db.arquivoPostagem.update({ where: { id: arquivo.id }, data: { pathname: salvo.pathname, nome, tipo: 'image/png', tamanho: nova.length } })
        await del(arquivo.pathname).catch(() => {})
        feitos.push(numero)
      } catch (e) {
        problemas.push(`Post ${numero}: ${e instanceof Error ? e.message : 'falhou'}`)
      }
    }
  }
  if (feitos.length) {
    await auditar({ usuario, acao: 'ALTERAR', entidade: 'Postagem', entidadeId: BLOCOS_MOSAICO[0].posts[0], resumo: `Aplicou o mosaico da logo nos posts ${feitos.join(', ')}` })
    atualizar()
  }
  const faltam = semImagem.length ? ` Ainda sem imagem: ${semImagem.join(', ')}.` : ''
  if (problemas.length) return { erro: `Apliquei em ${feitos.length} post(s). Problemas: ${problemas.join('; ')}.${faltam}` }
  return { ok: feitos.length ? `Pronto! Mosaico aplicado em ${feitos.length} post(s)${jaTinham ? ` (${jaTinham} já tinham)` : ''}.${faltam}` : `Nenhum post novo para aplicar.${faltam}` }
}

/**
 * Posts 10 a 18 (src/lib/posts-semanas-4-6.ts): pega cada imagem que o chat mandou
 * pela ponte (pelo nome do arquivo, a mais recente), coloca no post do plano e grava
 * legenda e observação. Post que já tem imagem ou já foi postado fica como está.
 */
export async function trazerPostsDaPonte(_e: EstadoForm, _d: FormData): Promise<EstadoForm> {
  const usuario = await exigirAtividadesAction()
  const feitos: string[] = []
  const problemas: string[] = []
  let jaTinham = 0
  for (const [i, p] of POSTS_SEMANAS_4_6.entries()) {
    const numero = i + 10
    const arquivo = await db.arquivoPonte.findFirst({
      where: { nome: p.imagem, mensagem: { origem: 'CHAT' } },
      orderBy: [{ criadoEm: 'desc' }, { id: 'desc' }],
      select: { pathname: true, nome: true, tipo: true, tamanho: true },
    })
    try {
      if (!arquivo) {
        const post = await db.postagem.findUnique({ where: { id: p.id }, select: { _count: { select: { arquivos: true } } } })
        if (post?._count.arquivos) jaTinham++
        else problemas.push(`Post ${numero}: a imagem ${p.imagem} não está na ponte`)
        continue
      }
      const r = await anexarAoPost(p.id, [arquivo], { legenda: p.legenda, observacao: observacaoCompleta(p), formato: 'FEED' })
      if ('erro' in r) {
        if (r.jaTinha) jaTinham++
        else problemas.push(`Post ${numero}: ${r.erro}`)
        continue
      }
      feitos.push(String(numero))
    } catch (e) {
      problemas.push(`Post ${numero}: ${e instanceof Error ? e.message : 'falhou'}`)
    }
  }
  if (feitos.length) {
    await auditar({ usuario, acao: 'ALTERAR', entidade: 'Postagem', entidadeId: POSTS_SEMANAS_4_6[0].id, resumo: `Trouxe da ponte do chat as artes e legendas dos posts ${feitos.join(', ')}` })
    atualizar()
  }
  if (problemas.length) return { erro: `Coloquei ${feitos.length} post(s). Problemas: ${problemas.join('; ')}.` }
  return { ok: feitos.length ? `Pronto! ${feitos.length} post(s) com imagem e legenda${jaTinham ? ` (${jaTinham} já tinham)` : ''}. Nenhum foi marcado como postado.` : 'Os 9 posts já estavam com imagem.' }
}
