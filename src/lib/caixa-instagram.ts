// Instagram da Caixa de Conversas (@caixadeconversas): partes "puras", testadas em
// testes/caixa-instagram.test.ts. Nada aqui fala com o banco nem com a internet.
//
// Mesmo caminho do app Antes da Placa (dez/2026): API oficial do Instagram com o
// "login unificado" da Meta (Facebook Login for Business + id de uma configuração).
// Publicar = criar o "contêiner" com o endereço público do arquivo, esperar o
// Instagram processar (status_code FINISHED) e mandar publicar (media_publish).
// Carrossel = um contêiner por imagem + um contêiner que junta todos.
import { z } from 'zod'
import { somarDias, utcParaLocal, localParaUtc } from './horario'

/** Conta onde este módulo pode publicar. Nenhuma outra é aceita na conexão. */
export const CONTA_CAIXA = 'caixadeconversas'

/** Versão da API usada nos pedidos (conferir quando a Meta aposentar). */
export const VERSAO_GRAPH = 'v24.0'
export const GRAPH = `https://graph.facebook.com/${VERSAO_GRAPH}`
export const ROTA_RETORNO = '/api/caixa-instagram/retorno'

export const FORMATOS_CAIXA = { FEED: 'Post (uma imagem)', CARROSSEL: 'Carrossel', REELS: 'Reel (vídeo)' } as const
export type FormatoCaixa = keyof typeof FORMATOS_CAIXA
export const ehFormatoCaixa = (v: unknown): v is FormatoCaixa => typeof v === 'string' && v in FORMATOS_CAIXA

// ---- Arquivos ----

export const TIPOS_CAIXA = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime']
/** 200 MB (o Instagram aceita Reels de até 300 MB). */
export const TAMANHO_MAXIMO_CAIXA = 200 * 1024 * 1024
/** Limite de itens de um carrossel pela API. */
export const MAXIMO_CARROSSEL = 10

export const pertenceAoPostCaixa = (pathname: string, postId: string) =>
  /^[\w-]{1,60}$/.test(postId) && pathname.startsWith(`caixa-instagram/${postId}/`) && !pathname.includes('..')

export function erroDoArquivoCaixa(tipo: string, tamanho: number): string | null {
  if (!TIPOS_CAIXA.includes(tipo)) return 'Envie imagem (JPG, PNG, WEBP) ou vídeo (MP4, MOV).'
  if (tamanho <= 0) return 'Arquivo vazio.'
  if (tamanho > TAMANHO_MAXIMO_CAIXA) return 'Arquivo maior que 200 MB.'
  return null
}

// ---- Conferência antes de aprovar ----

export const LIMITE_LEGENDA = 2200
export const LIMITE_HASHTAGS = 30

/** Confere a legenda. Divulgação de psicólogo (CFP): nome, "Psicóloga" e CRP sempre. */
export function problemaNaLegenda(legenda: string): string | null {
  if (!legenda.trim()) return 'Escreva a legenda.'
  if (legenda.length > LIMITE_LEGENDA) return `A legenda tem ${legenda.length} caracteres; o Instagram aceita até ${LIMITE_LEGENDA}.`
  const tags = legenda.match(/#[\p{L}\p{N}_]+/gu) ?? []
  if (tags.length > LIMITE_HASHTAGS) return `A legenda tem ${tags.length} hashtags; o Instagram aceita até ${LIMITE_HASHTAGS}.`
  if (!/Érika Dias/i.test(legenda) || !/Psicóloga/i.test(legenda) || !/CRP\s*01\/31768/i.test(legenda))
    return 'Falta a assinatura na legenda: "Érika Dias, Psicóloga, CRP 01/31768" (regra do CFP).'
  return null
}

/** O que falta para o post poder ser aprovado (null = nada). */
export function problemaDoPost(p: { formato: string; legenda: string; esperados: number; arquivos: { tipo: string }[] }): string | null {
  const imagens = p.arquivos.filter((a) => a.tipo.startsWith('image/')).length
  const videos = p.arquivos.length - imagens
  if (p.formato === 'FEED' && (imagens !== 1 || videos)) return 'O post precisa de uma imagem só.'
  if (p.formato === 'CARROSSEL' && (videos || imagens < 2 || imagens > MAXIMO_CARROSSEL)) return `O carrossel precisa de 2 a ${MAXIMO_CARROSSEL} imagens.`
  if (p.formato === 'REELS' && (videos !== 1 || imagens)) return 'O Reel precisa de um vídeo só.'
  if (!ehFormatoCaixa(p.formato)) return 'Formato desconhecido.'
  if (p.arquivos.length !== p.esperados) return `Chegaram ${p.arquivos.length} de ${p.esperados} arquivos. Envie o pacote de novo para completar.`
  return problemaNaLegenda(p.legenda)
}

// ---- Horários (rotina da Vercel: um disparo por dia em cada horário) ----

/** Horários de Brasília que existem no vercel.json. No plano gratuito, sai até 1 hora depois. */
export const HORARIOS = ['7', '12', '19'] as const
export type Horario = (typeof HORARIOS)[number]
export const ehHorario = (v: unknown): v is Horario => HORARIOS.includes(v as Horario)
export const DIAS_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

/** Em que horários e dias da semana (0 = domingo) a fila anda. Vazio = nada sai sozinho. */
export type Ritmo = { horarios: Horario[]; dias: number[] }
export const RITMO_DESLIGADO: Ritmo = { horarios: [], dias: [] }

export function lerRitmo(texto: string | null): Ritmo {
  try {
    const r = JSON.parse(texto ?? '') as Partial<Ritmo>
    return {
      horarios: HORARIOS.filter((h) => r.horarios?.includes(h)),
      dias: [0, 1, 2, 3, 4, 5, 6].filter((d) => r.dias?.includes(d)),
    }
  } catch {
    return RITMO_DESLIGADO
  }
}

const diaDaSemana = (data: string) => new Date(`${data}T12:00:00Z`).getUTCDay()

/** Vaga (dia + horário) deste disparo da rotina, ou null se o horário não está ligado hoje. */
export function vagaDoDisparo(ritmo: Ritmo, turno: Horario, agora: Date): string | null {
  const { data } = utcParaLocal(agora)
  return ritmo.horarios.includes(turno) && ritmo.dias.includes(diaDaSemana(data)) ? `${data}#${turno}` : null
}

/** Próximos horários em que a fila anda (o de agora ainda vale por 1 hora, se não foi usado). */
export function proximasVagas(ritmo: Ritmo, agora: Date, usadas: Set<string>, quantas: number): Date[] {
  const saida: Date[] = []
  if (!ritmo.horarios.length || !ritmo.dias.length) return saida
  let dia = utcParaLocal(agora).data
  for (let i = 0; saida.length < quantas && i < 400; i++, dia = somarDias(dia, 1)) {
    if (!ritmo.dias.includes(diaDaSemana(dia))) continue
    for (const h of ritmo.horarios) {
      const d = localParaUtc(dia, `${h.padStart(2, '0')}:00`)!
      if (d.getTime() + 3600000 <= agora.getTime() || usadas.has(`${dia}#${h}`)) continue
      if (saida.length < quantas) saida.push(d)
    }
  }
  return saida
}

/** Post que ficou no meio do caminho: só outra rodada pode assumir, e só depois de 10 minutos parado. */
export const paradoHaTempo = (atualizadoEm: Date, agora: Date) => agora.getTime() - atualizadoEm.getTime() > 10 * 60000

// ---- Conexão com a Meta ----

export function urlAutorizacao(appId: string, configId: string, origem: string, estado: string): string {
  const p = new URLSearchParams({
    client_id: appId,
    config_id: configId,
    redirect_uri: origem + ROTA_RETORNO,
    response_type: 'code',
    override_default_response_type: 'true',
    state: estado,
  })
  return `https://www.facebook.com/${VERSAO_GRAPH}/dialog/oauth?` + p.toString()
}

export type ContaInstagram = { id: string; usuario: string }

/** Procura a @caixadeconversas nas respostas da Meta (o formato muda conforme o caminho). Nunca aceita outra. */
export function acharCaixa(respostas: unknown[]): { conta: ContaInstagram | null; achadas: string[] } {
  const achadas = new Map<string, ContaInstagram>()
  const olhar = (x: unknown): void => {
    if (!x || typeof x !== 'object') return
    if (Array.isArray(x)) return x.forEach(olhar)
    const o = x as Record<string, unknown>
    if (typeof o.id === 'string' && typeof o.username === 'string') achadas.set(o.id, { id: o.id, usuario: o.username })
    for (const v of Object.values(o)) if (v && typeof v === 'object') olhar(v)
  }
  respostas.forEach(olhar)
  const lista = [...achadas.values()]
  return { conta: lista.find((c) => c.usuario.toLowerCase() === CONTA_CAIXA) ?? null, achadas: lista.map((c) => '@' + c.usuario) }
}

/** Data de vencimento da autorização (null = não vence, como a do usuário do sistema). */
export function vencimento(expiresIn: unknown, agora: Date): Date | null {
  const n = Number(expiresIn)
  return Number.isFinite(n) && n > 0 ? new Date(agora.getTime() + n * 1000) : null
}

export const pertoDeVencer = (venceEm: Date | null, agora: Date) => !!venceEm && venceEm.getTime() - agora.getTime() < 10 * 86400000

/** Resposta do Instagram sobre o processamento do arquivo. */
export function situacaoDoConteiner(statusCode: string | undefined): 'pronto' | 'processando' | 'falhou' | 'vencido' | 'publicado' {
  if (statusCode === 'FINISHED') return 'pronto'
  if (statusCode === 'PUBLISHED') return 'publicado'
  if (statusCode === 'EXPIRED') return 'vencido'
  if (statusCode === 'ERROR') return 'falhou'
  return 'processando'
}

/** Texto curto do erro da API, para guardar e mostrar na tela (nunca leva a autorização junto). */
export function mensagemDeErro(status: number, corpo: unknown): string {
  const e = (corpo as { error?: { message?: string; error_user_msg?: string; code?: number } } | null)?.error
  const texto = String(e?.error_user_msg || e?.message || 'sem detalhe').replace(/access_token=[^&\s]+/g, 'access_token=***')
  return `Instagram respondeu ${status}${e?.code ? ` (código ${e.code})` : ''}: ${texto.slice(0, 300)}`
}

// ---- Pacote (.zip) com vários posts: fila.json + arquivos ----

const caminhoNoZip = z.string().min(1).max(200).refine((c) => !c.includes('..') && !c.startsWith('/'), 'Caminho inválido no pacote.')
export const esquemaPacote = z.object({
  versao: z.literal(1),
  posts: z
    .array(
      z.object({
        id: z.string().regex(/^[a-z0-9-]{3,60}$/, 'Id inválido no pacote.'),
        titulo: z.string().trim().min(3).max(200),
        formato: z.enum(['FEED', 'CARROSSEL', 'REELS']),
        legenda: z.string().trim().min(1).max(LIMITE_LEGENDA),
        rotuloIa: z.boolean().default(false),
        arquivos: z.array(caminhoNoZip).min(1).max(MAXIMO_CARROSSEL),
      }),
    )
    .min(1)
    .max(100),
})
export type Pacote = z.infer<typeof esquemaPacote>
