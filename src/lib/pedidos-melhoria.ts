// Pedidos de melhoria do site/sistema (ver PedidoMelhoria no schema). Código puro,
// testado em testes/pedidos-melhoria.test.ts: opções dos campos, validação e o
// texto pronto para colar no Claude.

export type Prioridade = 'QUANDO_DER' | 'IMPORTANTE' | 'URGENTE'
export type StatusPedido = 'NOVO' | 'EM_ANALISE' | 'EM_ANDAMENTO' | 'FEITO' | 'DESCARTADO'

export const PRIORIDADES: Record<Prioridade, { nome: string; tom: 'cinza' | 'amarelo' | 'vermelho' }> = {
  QUANDO_DER: { nome: 'Quando der', tom: 'cinza' },
  IMPORTANTE: { nome: 'Importante', tom: 'amarelo' },
  URGENTE: { nome: 'Urgente', tom: 'vermelho' },
}

export const STATUS: Record<StatusPedido, { nome: string; tom: 'azul' | 'amarelo' | 'roxo' | 'verde' | 'cinza'; explicacao: string }> = {
  NOVO: { nome: 'Novo', tom: 'azul', explicacao: 'Ainda ninguém olhou.' },
  EM_ANALISE: { nome: 'Em análise', tom: 'amarelo', explicacao: 'Rodrigo está vendo como fazer.' },
  EM_ANDAMENTO: { nome: 'Em andamento', tom: 'roxo', explicacao: 'Já está sendo feito.' },
  FEITO: { nome: 'Feito', tom: 'verde', explicacao: 'Pronto e publicado.' },
  DESCARTADO: { nome: 'Descartado', tom: 'cinza', explicacao: 'Não será feito (veja a resposta).' },
}

/** Status que ainda pedem trabalho (aparecem primeiro e contam no menu). */
export const EM_ABERTO: StatusPedido[] = ['NOVO', 'EM_ANALISE', 'EM_ANDAMENTO']

/** Lugares mais comuns, para a psicóloga escolher em vez de explicar. "Outro" abre texto livre. */
export const PAGINAS = [
  'Site — página inicial',
  'Site — formulário de contato / pré-cadastro',
  'Site — galeria do Instagram',
  'Site — WhatsApp',
  'Sistema — Painel',
  'Sistema — Agenda',
  'Sistema — Pacientes / ficha do paciente',
  'Sistema — Prontuário',
  'Sistema — Financeiro',
  'Sistema — Lembretes e mensagens',
  'Sistema — Atividades',
  'Sistema — Posts do Instagram',
  'Sistema — Usuários e senhas',
  'Sistema — Ficha de anamnese',
] as const
export const OUTRA_PAGINA = 'Outro lugar'

export const MAXIMO_PRINTS = 3
export const TAMANHO_MAXIMO_PRINT = 3 * 1024 * 1024 // cada print já chega reduzido pelo navegador
export const TAMANHO_MAXIMO_TOTAL = 4 * 1024 * 1024 // a Vercel recusa corpo acima de ~4,5 MB

export const ehPrioridade = (v: unknown): v is Prioridade => typeof v === 'string' && v in PRIORIDADES
export const ehStatus = (v: unknown): v is StatusPedido => typeof v === 'string' && v in STATUS

export type DadosPedido = { titulo: string; pagina: string; hoje: string; desejado: string; prioridade: Prioridade }

const limpo = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

/** Lê e confere os campos do formulário. Devolve os dados ou a mensagem de erro. */
export function lerPedido(campos: Record<string, unknown>): { dados: DadosPedido } | { erro: string } {
  const titulo = limpo(campos.titulo, 150)
  const escolhida = limpo(campos.pagina, 120)
  const outra = limpo(campos.paginaOutra, 200)
  const pagina = escolhida === OUTRA_PAGINA ? outra : escolhida
  const hoje = limpo(campos.hoje, 5000)
  const desejado = limpo(campos.desejado, 5000)
  const prioridade = campos.prioridade
  if (!titulo) return { erro: 'Dê um nome curto ao pedido (ex.: "Botão do WhatsApp maior").' }
  if (!escolhida) return { erro: 'Escolha onde fica o que você quer mudar.' }
  if (!pagina) return { erro: 'Escreva em que lugar fica (você escolheu "Outro lugar").' }
  if (!desejado) return { erro: 'Conte como você gostaria que ficasse.' }
  if (!ehPrioridade(prioridade)) return { erro: 'Escolha a urgência.' }
  return { dados: { titulo, pagina, hoje, desejado, prioridade } }
}

/** Data/hora de quando o pedido foi concluído ao mudar o status (null = segue em aberto). */
export function concluidoAoMudar(novo: StatusPedido, antes: Date | null, agora = new Date()): Date | null {
  if (novo === 'FEITO' || novo === 'DESCARTADO') return antes ?? agora
  return null
}

export type PedidoParaTexto = DadosPedido & {
  numero: number
  status: StatusPedido
  resposta?: string | null
  criadoPorNome: string
  criadoEm: Date
  prints: number
}

const dataBr = (d: Date) => {
  // Brasília = UTC-3 fixo (ver src/lib/horario.ts).
  const b = new Date(d.getTime() - 3 * 3600_000)
  return `${String(b.getUTCDate()).padStart(2, '0')}/${String(b.getUTCMonth() + 1).padStart(2, '0')}/${b.getUTCFullYear()}`
}

/**
 * Texto pronto para colar numa conversa com o Claude (Code ou chat): contexto
 * do projeto, o pedido em partes e o que se espera da resposta.
 */
export function textoParaClaude(p: PedidoParaTexto): string {
  const linhas = [
    `Pedido de melhoria nº ${p.numero} — site/sistema da Érika Dias (repositório rodrigopinheirobarbosa1-ctrl/Erika)`,
    '',
    `**Título:** ${p.titulo}`,
    `**Onde:** ${p.pagina}`,
    `**Urgência:** ${PRIORIDADES[p.prioridade].nome}`,
    `**Pedido por:** ${p.criadoPorNome}, em ${dataBr(p.criadoEm)}`,
    '',
    '**Como está hoje:**',
    p.hoje || '(não informado)',
    '',
    '**Como ela gostaria que ficasse:**',
    p.desejado,
  ]
  if (p.prints > 0)
    linhas.push('', `**Prints:** ${p.prints} imagem(ns) anexada(s) no sistema (Sistema → Melhorias do site → pedido nº ${p.numero}). Pelo conector da ponte: ferramenta ver_print_pedido.`)
  if (p.resposta) linhas.push('', '**Observações até agora:**', p.resposta)
  linhas.push(
    '',
    'Por favor: confirme se entendeu o pedido (e pergunte se algo estiver ambíguo), faça a mudança seguindo o CLAUDE.md do repositório, teste e publique. No fim, marque o pedido como Feito com um resumo do que mudou (ferramenta atualizar_pedido_melhoria, ou direto na tabela PedidoMelhoria).',
  )
  return linhas.join('\n')
}
