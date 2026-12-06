import 'server-only'
import { copy, get, put } from '@vercel/blob'
import { db } from '@/lib/db'
import { site } from '@/lib/site'
import { lerData } from '@/lib/formatos'
import { FORMATOS, caminhoNoBlob, slug } from '@/lib/postagens'
import { erroDaImagem, linkDeEnvio, tipoPelosBytes } from '@/lib/ponte'
import { EM_ABERTO, PRIORIDADES, STATUS, concluidoAoMudar, ehStatus, textoParaClaude } from '@/lib/pedidos-melhoria'

// Conector do chat do Claude (MCP, protocolo JSON-RPC por HTTP, sem estado).
// O chat entra por /api/mcp/<PONTE_CHAVE>. Só mexe na ponte e nos posts do
// Instagram e nos pedidos de melhoria do site: nada de pacientes, agenda,
// prontuário ou financeiro.

export const VERSOES_PROTOCOLO = ['2025-06-18', '2025-03-26', '2024-11-05']

export const INSTRUCOES = [
  'Ponte entre você (chat do Claude) e o Claude Code do site/sistema da Érika Dias, psicóloga (CRP 01/31768).',
  'Use enviar_mensagem para mandar pedidos e considerações ao Code; depois envie as imagens pelo link que a ferramenta devolve (curl do seu ambiente de código) ou, se não tiver internet lá, por enviar_imagem_base64 (só imagens pequenas).',
  'criar_post coloca um post novo na tela "Posts do Instagram" do sistema; anexar_ao_post põe as imagens e a legenda num post que já existe (os do plano de 90 dias). A psicóloga revisa e posta. Nada é publicado no Instagram automaticamente.',
  'Pedidos de melhoria do site (a psicóloga registra em Sistema → Melhorias do site): ver_pedidos_melhoria lista com o texto completo, ver_print_pedido mostra os prints, atualizar_pedido_melhoria muda o status e grava a resposta que ela lê.',
  'NUNCA envie dados de pacientes (nome, conversa, saúde). Regras do CFP: sempre nome + "Psicóloga" + CRP, sem preço, sem depoimento, sem promessa de resultado. Escreva "atendimento domiciliar", nunca "atendimento em casa".',
].join('\n')

type Ferramenta = { name: string; description: string; inputSchema: Record<string, unknown> }

const texto = (descricao: string, maximo?: number) => ({ type: 'string', description: descricao, ...(maximo ? { maxLength: maximo } : {}) })

export const FERRAMENTAS: Ferramenta[] = [
  {
    name: 'enviar_mensagem',
    description: 'Manda uma mensagem (pedido, considerações, relatório) para o Claude Code. Devolve o id da mensagem e um link para enviar imagens a ela (válido por 1 hora).',
    inputSchema: { type: 'object', properties: { titulo: texto('Assunto curto', 200), texto: texto('Conteúdo, em português (pode usar markdown)', 20000) }, required: ['titulo', 'texto'] },
  },
  {
    name: 'link_para_imagem',
    description: 'Gera um novo link (1 hora) para enviar imagens a uma mensagem já criada. Uso: curl -X POST --data-binary @arquivo.png -H "Content-Type: image/png" "<link>&nome=arquivo.png"',
    inputSchema: { type: 'object', properties: { mensagem_id: texto('id devolvido por enviar_mensagem') }, required: ['mensagem_id'] },
  },
  {
    name: 'enviar_imagem_base64',
    description: 'Alternativa sem internet no ambiente de código: anexa uma imagem PEQUENA (até ~1 MB) em base64 a uma mensagem. Prefira o link de envio.',
    inputSchema: {
      type: 'object',
      properties: { mensagem_id: texto('id da mensagem'), nome: texto('Nome do arquivo, ex.: post-10.png', 120), base64: texto('Conteúdo da imagem em base64 (PNG, JPG ou WEBP)') },
      required: ['mensagem_id', 'nome', 'base64'],
    },
  },
  {
    name: 'ler_mensagens',
    description: 'Lista as mensagens recentes da ponte (do chat, do Code e do usuário), a mais nova primeiro, com o texto e quantas imagens cada uma tem.',
    inputSchema: { type: 'object', properties: { limite: { type: 'integer', minimum: 1, maximum: 50, description: 'Quantas (padrão 10)' } } },
  },
  {
    name: 'ver_posts',
    description: 'Lista os posts do Instagram cadastrados no sistema (título, data prevista, formato, se já foi postado, quantas imagens).',
    inputSchema: { type: 'object', properties: { so_pendentes: { type: 'boolean', description: 'Só os ainda não postados (padrão: sim)' } } },
  },
  {
    name: 'criar_post',
    description: 'Cria um post na tela "Posts do Instagram" com as imagens de uma mensagem da ponte (na ordem em que foram enviadas = ordem do carrossel), para a psicóloga revisar e postar.',
    inputSchema: {
      type: 'object',
      properties: {
        mensagem_id: texto('Mensagem cujas imagens vão para o post'),
        titulo: texto('Nome interno, ex.: "Post 10 — Sono no puerpério"', 200),
        data: texto('Data prevista AAAA-MM-DD'),
        formato: { type: 'string', enum: Object.keys(FORMATOS), description: 'FEED, CARROSSEL, REELS ou STORIES' },
        legenda: texto('Legenda pronta para colar no Instagram', 2200),
        observacao: texto('Dicas para a psicóloga (horário, primeiro comentário...)', 2000),
      },
      required: ['mensagem_id', 'titulo', 'data', 'formato'],
    },
  },
  {
    name: 'anexar_ao_post',
    description: 'Anexa imagens de uma mensagem da ponte a um post que JÁ EXISTE (ex.: os do plano de 90 dias, ids plano90-*) e grava a legenda e a observação. Só funciona em post ainda sem imagens e não postado. Use ver_posts para achar o id do post e ler_mensagens para os ids das imagens.',
    inputSchema: {
      type: 'object',
      properties: {
        mensagem_id: texto('Mensagem onde estão as imagens'),
        post_id: texto('Id do post que já existe, ex.: plano90-ig-s4-1'),
        arquivo_ids: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 10, description: 'Ids das imagens da mensagem, na ordem do carrossel (1ª = capa)' },
        legenda: texto('Legenda pronta para colar no Instagram (substitui a atual)', 2200),
        observacao: texto('Dicas para a psicóloga (substitui a atual)', 2000),
        formato: { type: 'string', enum: Object.keys(FORMATOS), description: 'FEED, CARROSSEL, REELS ou STORIES (opcional)' },
      },
      required: ['mensagem_id', 'post_id', 'arquivo_ids'],
    },
  },
  {
    name: 'ver_pedidos_melhoria',
    description: 'Lista os pedidos de melhoria do site/sistema que a psicóloga registrou (texto completo, urgência, status e ids dos prints). Padrão: só os em aberto, urgentes primeiro.',
    inputSchema: {
      type: 'object',
      properties: {
        todos: { type: 'boolean', description: 'Incluir os já feitos/descartados (padrão: não)' },
        numero: { type: 'integer', minimum: 1, description: 'Só este pedido (nº)' },
      },
    },
  },
  {
    name: 'ver_print_pedido',
    description: 'Mostra um print (imagem) anexado a um pedido de melhoria. Use o id do print que ver_pedidos_melhoria lista.',
    inputSchema: { type: 'object', properties: { print_id: texto('Id do print') }, required: ['print_id'] },
  },
  {
    name: 'atualizar_pedido_melhoria',
    description: 'Muda o status de um pedido de melhoria (NOVO, EM_ANALISE, EM_ANDAMENTO, FEITO, DESCARTADO) e grava a resposta que a psicóloga vê no sistema. Ao concluir, escreva em linguagem simples o que mudou.',
    inputSchema: {
      type: 'object',
      properties: {
        numero: { type: 'integer', minimum: 1, description: 'Nº do pedido' },
        status: { type: 'string', enum: Object.keys(STATUS) },
        resposta: texto('Resposta para a psicóloga (substitui a atual; omita para manter)', 5000),
      },
      required: ['numero', 'status'],
    },
  },
]

class ErroFerramenta extends Error {}
const exigir = (v: unknown, nome: string, max = 20000): string => {
  if (typeof v !== 'string' || !v.trim()) throw new ErroFerramenta(`Faltou "${nome}".`)
  if (v.length > max) throw new ErroFerramenta(`"${nome}" passou de ${max} caracteres.`)
  return v.trim()
}
const dataBr = (d: Date) => d.toISOString().slice(0, 10)

async function mensagemExiste(id: string) {
  const m = await db.mensagemPonte.findUnique({ where: { id }, select: { id: true, _count: { select: { arquivos: true } } } })
  if (!m) throw new ErroFerramenta('Mensagem não encontrada (confira o mensagem_id).')
  return m
}

/** Grava a imagem no Blob e liga à mensagem. Usado pelo link de envio e pelo base64. */
export async function guardarImagemDaPonte(mensagemId: string, nomeOriginal: string, bytes: Uint8Array, tipoDeclarado: string): Promise<{ id: string; nome: string; tamanho: number }> {
  const m = await mensagemExiste(mensagemId)
  if (m._count.arquivos >= 20) throw new ErroFerramenta('Máximo de 20 imagens por mensagem.')
  const tipo = tipoPelosBytes(bytes)
  const erro = erroDaImagem(tipo ?? tipoDeclarado, bytes.length) ?? (tipo ? null : 'O arquivo não parece ser PNG, JPG ou WEBP.')
  if (erro || !tipo) throw new ErroFerramenta(erro ?? 'Tipo de arquivo não reconhecido.')
  const nome = (nomeOriginal || 'imagem').replace(/[^\p{L}\p{N}._ -]/gu, '').slice(0, 120) || 'imagem'
  const base = slug(nome.replace(/\.[a-z0-9]{2,5}$/i, ''), 40) || 'imagem'
  const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }[tipo]
  const salvo = await put(`ponte/${mensagemId}/${base}.${ext}`, Buffer.from(bytes), { access: 'private', contentType: tipo, addRandomSuffix: true })
  const a = await db.arquivoPonte.create({ data: { mensagemId, pathname: salvo.pathname, nome, tipo, tamanho: bytes.length } })
  return { id: a.id, nome, tamanho: bytes.length }
}

type Conteudo = { type: 'text'; text: string } | { type: 'image'; data: string; mimeType: string }

async function executar(nome: string, args: Record<string, unknown>): Promise<string | Conteudo[]> {
  switch (nome) {
    case 'ver_pedidos_melhoria': {
      const numero = Number(args.numero) || null
      const pedidos = await db.pedidoMelhoria.findMany({
        where: numero ? { numero } : args.todos === true ? {} : { status: { in: EM_ABERTO } },
        orderBy: [{ criadoEm: 'asc' }],
        take: 50,
        include: { arquivos: { select: { id: true, nome: true }, orderBy: [{ ordem: 'asc' }, { criadoEm: 'asc' }] } },
      })
      if (!pedidos.length) return numero ? `Pedido nº ${numero} não encontrado.` : 'Nenhum pedido de melhoria em aberto.'
      const peso = { URGENTE: 0, IMPORTANTE: 1, QUANDO_DER: 2 } as const
      pedidos.sort((a, b) => peso[a.prioridade] - peso[b.prioridade] || a.criadoEm.getTime() - b.criadoEm.getTime())
      return pedidos
        .map((p) => {
          const prints = p.arquivos.length ? `\n\nIds dos prints (ver_print_pedido): ${p.arquivos.map((a) => a.id).join(', ')}` : ''
          return `## Status: ${STATUS[p.status].nome} (${p.status}) · ${PRIORIDADES[p.prioridade].nome}\n\n${textoParaClaude({ ...p, prints: p.arquivos.length })}${prints}`
        })
        .join('\n\n---\n\n')
    }
    case 'ver_print_pedido': {
      const id = exigir(args.print_id, 'print_id', 40)
      const a = await db.arquivoPedido.findUnique({ where: { id }, select: { pathname: true, tipo: true, nome: true, pedido: { select: { numero: true } } } })
      if (!a) throw new ErroFerramenta('Print não encontrado (confira o id em ver_pedidos_melhoria).')
      const lido = await get(a.pathname, { access: 'private' })
      if (!lido || lido.statusCode !== 200 || !lido.stream) throw new ErroFerramenta('Não consegui ler o print no armazenamento.')
      const bytes = Buffer.from(await new Response(lido.stream).arrayBuffer())
      return [
        { type: 'text', text: `Print "${a.nome}" do pedido nº ${a.pedido.numero}:` },
        { type: 'image', data: bytes.toString('base64'), mimeType: a.tipo },
      ]
    }
    case 'atualizar_pedido_melhoria': {
      const numero = Number(args.numero)
      if (!Number.isInteger(numero) || numero < 1) throw new ErroFerramenta('Faltou "numero" do pedido.')
      const status = args.status
      if (!ehStatus(status)) throw new ErroFerramenta('Status deve ser NOVO, EM_ANALISE, EM_ANDAMENTO, FEITO ou DESCARTADO.')
      const antes = await db.pedidoMelhoria.findUnique({ where: { numero }, select: { id: true, status: true, concluidoEm: true, titulo: true } })
      if (!antes) throw new ErroFerramenta(`Pedido nº ${numero} não encontrado.`)
      const resposta = typeof args.resposta === 'string' && args.resposta.trim() ? args.resposta.trim().slice(0, 5000) : undefined
      await db.pedidoMelhoria.update({ where: { numero }, data: { status, resposta, concluidoEm: concluidoAoMudar(status, antes.concluidoEm) } })
      await db.auditoria.create({
        data: { usuarioId: null, usuarioNome: 'Claude (chat)', acao: 'ALTERAR', entidade: 'PedidoMelhoria', entidadeId: antes.id, resumo: `Pedido de melhoria nº ${numero}: ${STATUS[antes.status].nome} → ${STATUS[status].nome}` },
      })
      return `Pedido nº ${numero} ("${antes.titulo}") agora está como ${STATUS[status].nome}.${resposta ? ' Resposta gravada: a psicóloga vê em Sistema → Melhorias do site.' : ''}`
    }
    case 'enviar_mensagem': {
      const m = await db.mensagemPonte.create({ data: { origem: 'CHAT', titulo: exigir(args.titulo, 'titulo', 200), texto: exigir(args.texto, 'texto') } })
      const link = linkDeEnvio(site.url, m.id)
      return [
        `Mensagem recebida (id ${m.id}). O Code e o usuário veem em Sistema → "Chat ↔ Code".`,
        link
          ? `Para anexar imagens (link válido por 1 hora; repita o comando para cada arquivo, na ordem do carrossel):\ncurl -sS -X POST --data-binary @ARQUIVO.png -H "Content-Type: image/png" "${link}&nome=ARQUIVO.png"`
          : 'O envio de imagens está desligado (falta PONTE_CHAVE).',
      ].join('\n\n')
    }
    case 'link_para_imagem': {
      const id = exigir(args.mensagem_id, 'mensagem_id', 40)
      await mensagemExiste(id)
      const link = linkDeEnvio(site.url, id)
      if (!link) throw new ErroFerramenta('Envio de imagens desligado.')
      return `Link (1 hora):\ncurl -sS -X POST --data-binary @ARQUIVO.png -H "Content-Type: image/png" "${link}&nome=ARQUIVO.png"`
    }
    case 'enviar_imagem_base64': {
      const id = exigir(args.mensagem_id, 'mensagem_id', 40)
      const b64 = exigir(args.base64, 'base64', 1_500_000).replace(/^data:[^,]+,/, '').replace(/\s+/g, '')
      const bytes = Buffer.from(b64, 'base64')
      const r = await guardarImagemDaPonte(id, typeof args.nome === 'string' ? args.nome : 'imagem.png', bytes, '')
      return `Imagem "${r.nome}" anexada (${Math.round(r.tamanho / 1024)} KB).`
    }
    case 'ler_mensagens': {
      const limite = Math.min(50, Math.max(1, Number(args.limite) || 10))
      const lista = await db.mensagemPonte.findMany({
        orderBy: [{ criadoEm: 'desc' }, { id: 'desc' }],
        take: limite,
        select: { id: true, origem: true, titulo: true, texto: true, criadoEm: true, lidaEm: true, postagemId: true, _count: { select: { arquivos: true } } },
      })
      if (!lista.length) return 'Nenhuma mensagem ainda.'
      const quem = { CHAT: 'Chat', CODE: 'Claude Code', USUARIO: 'Usuário' } as const
      return lista
        .map((m) => `### ${m.titulo}\n${quem[m.origem]} · ${m.criadoEm.toISOString()} · id ${m.id} · ${m._count.arquivos} imagem(ns)${m.lidaEm ? ' · lida' : ''}${m.postagemId ? ` · virou o post ${m.postagemId}` : ''}\n\n${m.texto}`)
        .join('\n\n---\n\n')
    }
    case 'ver_posts': {
      const pendentes = args.so_pendentes !== false
      const posts = await db.postagem.findMany({
        where: { ativo: true, ...(pendentes ? { postadaEm: null } : {}) },
        orderBy: [{ data: 'asc' }, { ordem: 'asc' }],
        take: 60,
        select: { id: true, titulo: true, data: true, formato: true, postadaEm: true, _count: { select: { arquivos: true } } },
      })
      if (!posts.length) return pendentes ? 'Nenhum post pendente.' : 'Nenhum post cadastrado.'
      return posts.map((p) => `- ${dataBr(p.data)} · ${p.titulo} · ${p.formato} · ${p._count.arquivos} arquivo(s) · ${p.postadaEm ? 'postado' : 'a postar'} (id ${p.id})`).join('\n')
    }
    case 'criar_post': {
      const id = exigir(args.mensagem_id, 'mensagem_id', 40)
      const titulo = exigir(args.titulo, 'titulo', 200)
      const data = lerData(exigir(args.data, 'data', 10))
      if (!data) throw new ErroFerramenta('Data inválida: use AAAA-MM-DD.')
      const formato = exigir(args.formato, 'formato', 20)
      if (!(formato in FORMATOS)) throw new ErroFerramenta('Formato deve ser FEED, CARROSSEL, REELS ou STORIES.')
      const opcional = (v: unknown, max: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null)
      const mensagem = await db.mensagemPonte.findUnique({ where: { id }, include: { arquivos: { orderBy: [{ criadoEm: 'asc' }, { id: 'asc' }] } } })
      if (!mensagem) throw new ErroFerramenta('Mensagem não encontrada.')
      if (!mensagem.arquivos.length) throw new ErroFerramenta('A mensagem não tem imagens: envie as imagens antes de criar o post.')
      if (mensagem.postagemId) throw new ErroFerramenta(`Esta mensagem já virou o post ${mensagem.postagemId}.`)
      const post = await db.postagem.create({
        data: { titulo, data, formato, legenda: opcional(args.legenda, 2200), observacao: opcional(args.observacao, 2000), criadoPorNome: 'Claude (chat)' },
      })
      // Copia as imagens para a pasta do post (a mensagem continua com as dela).
      for (const [i, a] of mensagem.arquivos.entries()) {
        const destino = await copy(a.pathname, caminhoNoBlob(post.id, a.nome, a.tipo), { access: 'private', addRandomSuffix: true, contentType: a.tipo })
        await db.arquivoPostagem.create({ data: { postagemId: post.id, pathname: destino.pathname, nome: a.nome, tipo: a.tipo, tamanho: a.tamanho, ordem: i + 1 } })
      }
      await db.mensagemPonte.update({ where: { id }, data: { postagemId: post.id } })
      await db.auditoria.create({ data: { usuarioId: null, usuarioNome: 'Claude (chat)', acao: 'CRIAR', entidade: 'Postagem', entidadeId: post.id, resumo: `Criou o post "${titulo}" pela ponte do chat` } })
      return `Post criado (id ${post.id}) com ${mensagem.arquivos.length} imagem(ns), previsto para ${dataBr(data)}. A psicóloga vê em Sistema → Posts do Instagram.`
    }
    case 'anexar_ao_post': {
      const id = exigir(args.mensagem_id, 'mensagem_id', 40)
      const postId = exigir(args.post_id, 'post_id', 40)
      const ids = Array.isArray(args.arquivo_ids) ? args.arquivo_ids.filter((x): x is string => typeof x === 'string' && !!x.trim()).map((x) => x.trim()) : []
      if (!ids.length) throw new ErroFerramenta('Faltou "arquivo_ids" (lista com os ids das imagens).')
      if (ids.length > 10) throw new ErroFerramenta('No máximo 10 imagens por post.')
      if (new Set(ids).size !== ids.length) throw new ErroFerramenta('Há imagem repetida em "arquivo_ids".')
      const formato = typeof args.formato === 'string' && args.formato.trim() ? args.formato.trim() : null
      if (formato && !(formato in FORMATOS)) throw new ErroFerramenta('Formato deve ser FEED, CARROSSEL, REELS ou STORIES.')
      const opcional = (v: unknown, max: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined)
      const arquivos = await db.arquivoPonte.findMany({ where: { id: { in: ids }, mensagemId: id } })
      if (arquivos.length !== ids.length) throw new ErroFerramenta('Alguma imagem não pertence a essa mensagem (confira os ids com ler_mensagens).')
      const porId = new Map(arquivos.map((a) => [a.id, a]))
      const r = await anexarAoPost(postId, ids.map((x) => porId.get(x)!), { legenda: opcional(args.legenda, 2200), observacao: opcional(args.observacao, 2000), formato })
      if ('erro' in r) throw new ErroFerramenta(r.erro)
      const post = r.post
      await db.auditoria.create({ data: { usuarioId: null, usuarioNome: 'Claude (chat)', acao: 'ALTERAR', entidade: 'Postagem', entidadeId: post.id, resumo: `Anexou ${ids.length} imagem(ns) ao post "${post.titulo}" pela ponte do chat` } })
      return `Pronto: ${ids.length} imagem(ns) no post "${post.titulo}" (id ${post.id}). Não foi marcado como postado; a psicóloga revisa em Sistema → Posts do Instagram.`
    }
    default:
      throw new ErroFerramenta(`Ferramenta desconhecida: ${nome}`)
  }
}

type ArquivoDaPonte = { pathname: string; nome: string; tipo: string; tamanho: number }

/**
 * Coloca imagens da ponte num post que JÁ existe (copia no Blob, a mensagem fica
 * com as dela) e grava legenda/observação/formato quando vierem. Recusa post
 * inexistente, já postado ou que já tem arquivos. Usado pela ferramenta
 * anexar_ao_post e pelo botão dos posts 10 a 18 (src/lib/posts-semanas-4-6.ts).
 */
export async function anexarAoPost(
  postId: string,
  arquivos: ArquivoDaPonte[],
  dados: { legenda?: string; observacao?: string; formato?: string | null },
): Promise<{ post: { id: string; titulo: string } } | { erro: string; jaTinha?: boolean }> {
  const post = await db.postagem.findUnique({ where: { id: postId }, select: { id: true, titulo: true, ativo: true, postadaEm: true, _count: { select: { arquivos: true } } } })
  if (!post || !post.ativo) return { erro: 'Post não encontrado (confira o post_id com ver_posts).' }
  if (post.postadaEm) return { erro: 'Este post já foi marcado como postado: não mexo nele.', jaTinha: true }
  if (post._count.arquivos) return { erro: `O post já tem ${post._count.arquivos} arquivo(s). Para trocar, a psicóloga remove na tela do post antes.`, jaTinha: true }
  for (const [i, a] of arquivos.entries()) {
    const destino = await copy(a.pathname, caminhoNoBlob(post.id, a.nome, a.tipo), { access: 'private', addRandomSuffix: true, contentType: a.tipo })
    await db.arquivoPostagem.create({ data: { postagemId: post.id, pathname: destino.pathname, nome: a.nome, tipo: a.tipo, tamanho: a.tamanho, ordem: i + 1 } })
  }
  await db.postagem.update({
    where: { id: post.id },
    data: { legenda: dados.legenda, observacao: dados.observacao, ...(dados.formato ? { formato: dados.formato } : {}) },
  })
  return { post: { id: post.id, titulo: post.titulo } }
}

type Pedido = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> }
type Resposta = { jsonrpc: '2.0'; id: string | number | null; result?: unknown; error?: { code: number; message: string } }

/** Responde um pedido JSON-RPC do MCP. Notificação (sem id) devolve null. */
export async function responderMcp(p: Pedido): Promise<Resposta | null> {
  const id = p.id ?? null
  const ok = (result: unknown): Resposta => ({ jsonrpc: '2.0', id, result })
  if (p.id === undefined || p.id === null) return null // notificação: nada a responder
  switch (p.method) {
    case 'initialize': {
      const pedida = typeof p.params?.protocolVersion === 'string' ? p.params.protocolVersion : ''
      return ok({
        protocolVersion: VERSOES_PROTOCOLO.includes(pedida) ? pedida : VERSOES_PROTOCOLO[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'erika-dias-ponte', version: '1.0.0' },
        instructions: INSTRUCOES,
      })
    }
    case 'ping':
      return ok({})
    case 'tools/list':
      return ok({ tools: FERRAMENTAS })
    case 'tools/call': {
      const nome = typeof p.params?.name === 'string' ? p.params.name : ''
      const args = (p.params?.arguments && typeof p.params.arguments === 'object' ? p.params.arguments : {}) as Record<string, unknown>
      try {
        const r = await executar(nome, args)
        return ok({ content: typeof r === 'string' ? [{ type: 'text', text: r }] : r })
      } catch (e) {
        const msg = e instanceof ErroFerramenta ? e.message : 'Erro interno ao executar a ferramenta.'
        if (!(e instanceof ErroFerramenta)) console.error('ponte mcp', nome, e)
        return ok({ content: [{ type: 'text', text: msg }], isError: true })
      }
    }
    default:
      return { jsonrpc: '2.0', id, error: { code: -32601, message: `Método não suportado: ${p.method}` } }
  }
}
