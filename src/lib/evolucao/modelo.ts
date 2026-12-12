// Perguntas da entrevista de evolução (mesmas a cada vez, para comparar).
//
// VERSIONADO, como a ficha de anamnese: para mudar perguntas, crie uma NOVA
// versão (copie MODELO_V1 para MODELO_V2, ajuste e aponte MODELO_ATUAL).
// Entrevistas já feitas continuam lidas pela versão com que foram feitas.
// Ids de áreas e perguntas que continuarem iguais mantêm a comparação.

export type Area = { id: string; rotulo: string; dica?: string }
export type Aberta = { id: string; rotulo: string; /** Só aparece para a psicóloga (não vai no link). */ soPsicologa?: boolean }

export type ModeloEvolucao = {
  versao: number
  periodo: string
  escala: { minimo: string; maximo: string }
  areas: Area[]
  percepcao: { pergunta: string; opcoes: string[] }
  abertas: Aberta[]
  /** Quantas linhas de "instrumento aplicado" a psicóloga pode registrar. */
  instrumentos: number
}

export const MODELO_V1: ModeloEvolucao = {
  versao: 1,
  periodo: 'nas últimas 2 semanas',
  escala: { minimo: 'não incomodou nada', maximo: 'incomodou o máximo possível' },
  areas: [
    { id: 'ansiedade', rotulo: 'Preocupação, ansiedade ou medo' },
    { id: 'tristeza', rotulo: 'Tristeza, desânimo ou vontade de chorar' },
    { id: 'sono', rotulo: 'Dificuldade com o sono e o descanso', dica: 'Sem contar as vezes em que o bebê acorda.' },
    { id: 'relacoes', rotulo: 'Dificuldade nas relações (parceria, família, amizades)' },
    { id: 'rotina', rotulo: 'Dificuldade para dar conta da rotina e cuidar de si' },
  ],
  percepcao: {
    pergunta: 'Comparando com o começo da terapia, como você está hoje?',
    opcoes: ['Muito pior', 'Pior', 'Um pouco pior', 'Igual', 'Um pouco melhor', 'Melhor', 'Muito melhor'],
  },
  abertas: [
    { id: 'mudou', rotulo: 'O que mudou desde a última vez?' },
    { id: 'ajudou', rotulo: 'O que tem ajudado?' },
    { id: 'preocupa', rotulo: 'O que ainda preocupa ou você gostaria de trabalhar?' },
    { id: 'observacoes', rotulo: 'Observações da psicóloga', soPsicologa: true },
  ],
  instrumentos: 3,
}

export const MODELOS_EVOLUCAO: Record<number, ModeloEvolucao> = { 1: MODELO_V1 }
export const MODELO_EVOLUCAO_ATUAL = MODELO_V1
