// Atividades internas: classificação por data. Código puro
// (testes/atividades.test.ts). Datas são dias (meia-noite UTC); "hoje" é o
// dia em Brasília (AAAA-MM-DD).

export type Situacao = 'FEITA' | 'ATRASADA' | 'HOJE' | 'ANDAMENTO' | 'PROXIMA' | 'FUTURA' | 'SEM_DATA'

export const ROTULO_SITUACAO: Record<Situacao, string> = {
  FEITA: 'Feita',
  ATRASADA: 'Atrasada',
  HOJE: 'Hoje',
  ANDAMENTO: 'Em andamento',
  PROXIMA: 'Próximos dias',
  FUTURA: 'Mais para frente',
  SEM_DATA: 'Sem data',
}

const dia = (d: Date) => d.toISOString().slice(0, 10)

function somar(diaIso: string, n: number) {
  const d = new Date(`${diaIso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** Em que grupo a atividade aparece hoje. "Próximos dias" = até 7 dias. */
export function situacao(a: { data: Date | null; dataInicio: Date | null; feitaEm: Date | null }, hoje: string): Situacao {
  if (a.feitaEm) return 'FEITA'
  if (!a.data) return 'SEM_DATA'
  const limite = dia(a.data)
  if (limite < hoje) return 'ATRASADA'
  if (a.dataInicio && dia(a.dataInicio) <= hoje) return limite === hoje ? 'HOJE' : 'ANDAMENTO'
  if (limite === hoje) return 'HOJE'
  return limite <= somar(hoje, 7) ? 'PROXIMA' : 'FUTURA'
}

/** Data da próxima repetição: dia da conclusão + N dias. */
export function proximaRepeticao(concluidaEm: string, repetirDias: number): string {
  return somar(concluidaEm, repetirDias)
}

/** Dias de atraso (0 se não está atrasada). */
export function diasDeAtraso(data: Date | null, hoje: string): number {
  if (!data || dia(data) >= hoje) return 0
  return Math.round((Date.parse(`${hoje}T00:00:00Z`) - Date.parse(`${dia(data)}T00:00:00Z`)) / 86400000)
}
