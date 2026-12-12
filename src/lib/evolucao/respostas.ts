// Respostas da entrevista de evolução: leitura do formulário e cálculos da
// evolução (pontuação, comparação com a linha de base, mapa de calor).
// Código puro, testado em testes/evolucao.test.ts.

import type { ModeloEvolucao } from './modelo'

export type Instrumento = { nome: string; pontuacao: string; obs: string }

export type RespostasEvolucao = {
  versao: number
  /** Nota 0 a 10 de cada queixa (id da QueixaEvolucao). */
  queixas: Record<string, number>
  /** Nota 0 a 10 de cada área geral do modelo. */
  areas: Record<string, number>
  /** 1 (muito pior) a 7 (muito melhor). */
  percepcao: number | null
  abertas: Record<string, string>
  instrumentos: Instrumento[]
}

const nota = (v: FormDataEntryValue | null, max = 10, min = 0): number | null => {
  if (typeof v !== 'string' || v.trim() === '') return null
  const n = Number(v)
  return Number.isInteger(n) && n >= min && n <= max ? n : null
}
const texto = (v: FormDataEntryValue | null, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

/**
 * Lê o formulário. `psicologa` libera os campos só dela (observações e
 * instrumentos). Exige ao menos uma nota.
 */
export function lerRespostasEvolucao(
  modelo: ModeloEvolucao,
  dados: FormData,
  queixaIds: string[],
  psicologa: boolean,
): { respostas: RespostasEvolucao } | { erro: string } {
  const r: RespostasEvolucao = { versao: modelo.versao, queixas: {}, areas: {}, percepcao: null, abertas: {}, instrumentos: [] }
  for (const id of queixaIds) {
    const n = nota(dados.get(`q_${id}`))
    if (n !== null) r.queixas[id] = n
  }
  for (const a of modelo.areas) {
    const n = nota(dados.get(`a_${a.id}`))
    if (n !== null) r.areas[a.id] = n
  }
  r.percepcao = nota(dados.get('percepcao'), modelo.percepcao.opcoes.length, 1)
  for (const p of modelo.abertas) {
    if (p.soPsicologa && !psicologa) continue
    const t = texto(dados.get(`t_${p.id}`), 5000)
    if (t) r.abertas[p.id] = t
  }
  if (psicologa) {
    for (let i = 1; i <= modelo.instrumentos; i++) {
      const nome = texto(dados.get(`inst_nome_${i}`), 120)
      const pontuacao = texto(dados.get(`inst_pont_${i}`), 40)
      const obs = texto(dados.get(`inst_obs_${i}`), 500)
      if (nome || pontuacao) {
        if (!nome) return { erro: `Escreva o nome do instrumento ${i} (ex.: EPDS).` }
        r.instrumentos.push({ nome, pontuacao, obs })
      }
    }
  }
  if (Object.keys(r.queixas).length + Object.keys(r.areas).length === 0)
    return { erro: 'Marque ao menos uma nota de 0 a 10 (das queixas ou das áreas gerais).' }
  return { respostas: r }
}

// ----------------------------------------------------------------------------
// EVOLUÇÃO
// ----------------------------------------------------------------------------

export type Classe = 'melhora-importante' | 'melhora' | 'estavel' | 'piora' | 'so-base' | 'sem-dados'

export const CLASSES: Record<Classe, { texto: string; tom: 'verde' | 'azul' | 'cinza' | 'vermelho' | 'amarelo'; icone: string }> = {
  'melhora-importante': { texto: 'Melhora importante', tom: 'verde', icone: '▼▼' },
  melhora: { texto: 'Melhora', tom: 'verde', icone: '▼' },
  estavel: { texto: 'Estável', tom: 'cinza', icone: '=' },
  piora: { texto: 'Piora', tom: 'vermelho', icone: '▲' },
  'so-base': { texto: 'Só a 1ª medida', tom: 'amarelo', icone: '·' },
  'sem-dados': { texto: 'Sem notas', tom: 'cinza', icone: '·' },
}

/**
 * Regra da classificação (convenção usada em escalas de 0 a 10, ajustável):
 * mudança de menos de 2 pontos = estável (pode ser oscilação do dia a dia);
 * queda de 2+ pontos e 30%+ da nota inicial = melhora; 50%+ = melhora
 * importante; alta de 2+ pontos = piora.
 */
export function classificar(base: number | null, atual: number | null, medidas: number): Classe {
  if (base === null || atual === null) return 'sem-dados'
  if (medidas < 2) return 'so-base'
  const queda = base - atual
  if (queda <= -2) return 'piora'
  if (queda < 2 || base === 0) return 'estavel'
  const pct = queda / base
  if (pct >= 0.5) return 'melhora-importante'
  if (pct >= 0.3) return 'melhora'
  return 'estavel'
}

export type ResumoSerie = {
  base: number | null
  atual: number | null
  medidas: number
  /** Positivo = melhorou (caiu o incômodo), em pontos. */
  queda: number | null
  /** Positivo = melhorou, em % da nota inicial. */
  percentual: number | null
  classe: Classe
}

/** Primeira e última nota de uma série (null = não respondida naquela vez). */
export function resumirSerie(valores: (number | null)[]): ResumoSerie {
  const feitos = valores.filter((v): v is number => v !== null)
  const base = feitos.length ? feitos[0] : null
  const atual = feitos.length ? feitos[feitos.length - 1] : null
  const queda = base !== null && atual !== null ? base - atual : null
  return {
    base,
    atual,
    medidas: feitos.length,
    queda,
    percentual: queda !== null && base ? Math.round((queda / base) * 100) : null,
    classe: classificar(base, atual, feitos.length),
  }
}

/** Média (1 casa) das notas das queixas de uma entrevista: o "índice de incômodo". */
export function mediaQueixas(r: Pick<RespostasEvolucao, 'queixas'>, queixaIds?: string[]): number | null {
  const notas = Object.entries(r.queixas)
    .filter(([id]) => !queixaIds || queixaIds.includes(id))
    .map(([, n]) => n)
  if (notas.length === 0) return null
  return Math.round((notas.reduce((a, b) => a + b, 0) / notas.length) * 10) / 10
}

/** Sessões realizadas desde a última entrevista e se já é hora de outra. */
export function proximaEntrevista(sessoesDesde: number, cadaSessoes: number, temEntrevista: boolean): { hora: boolean; texto: string } {
  if (!temEntrevista) return { hora: true, texto: 'Ainda não tem entrevista: a primeira vira a linha de base.' }
  if (sessoesDesde >= cadaSessoes) return { hora: true, texto: `${sessoesDesde} sessão(ões) desde a última entrevista: hora de uma nova.` }
  const faltam = cadaSessoes - sessoesDesde
  return { hora: false, texto: `Próxima sugerida daqui a ${faltam} sessão(ões).` }
}

/**
 * Cor do mapa de calor para uma nota de 0 a 10: uma cor só (tons da marca),
 * do claro (pouco incômodo) ao escuro (muito). Texto claro nas células escuras.
 */
export const RAMPA_CALOR = [
  '#fbf7f4', '#f8ebe4', '#f3ddd2', '#efcfc2', '#e8bead',
  '#e2ad9a', '#cf8b74', '#b8735f', '#a2604d', '#874e3f', '#6b4335',
] as const

export function corCalor(n: number): { fundo: string; texto: string } {
  const i = Math.max(0, Math.min(10, Math.round(n)))
  return { fundo: RAMPA_CALOR[i], texto: i >= 7 ? '#ffffff' : '#44403c' }
}
