// Linha de baralhos terapêuticos (cartas para conduzir a conversa na sessão).
// Conteúdo fixo, sem dados de pacientes. Cada baralho tem naipes (um por
// emoção) e cada naipe tem cartas de tipos fixos (ver TIPOS_CARTA).
//
// Direitos autorais: a referência de quais emoções usar veio de uma animação
// conhecida, mas aqui só entram os NOMES das emoções (conceitos genéricos).
// Personagens, nomes, desenhos e cores são originais (testes/baralhos.test.ts
// confere que nada do filme aparece no texto).

export type TipoCarta = 'CONHECER' | 'CONVERSA' | 'SITUACAO' | 'CORPO' | 'AJUDA' | 'BRINCAR'

export type Carta = {
  id: string
  tipo: TipoCarta
  /** Texto principal da carta (pergunta, situação, convite). */
  texto: string
  /** Perguntinhas para continuar a conversa (opcional, no máximo 3). */
  extras?: string[]
}

export type Personagem = {
  nome: string
  /** O que é (bicho, coisa da natureza) e por que combina com a emoção. */
  quem: string
  /** Como o personagem se apresenta para a criança, na carta CONHECER. */
  fala: string
}

export type Naipe = {
  /** Id da emoção (ver EMOCOES). */
  emocao: IdEmocao
  /** Só no baralho infantil. */
  personagem?: Personagem
  cartas: Carta[]
}

export type Baralho = {
  id: string
  nome: string
  subtitulo: string
  publico: 'CRIANCAS' | 'ADULTOS'
  idade: string
  comoUsar: string[]
  naipes: Naipe[]
  /** Cartas sem naipe (coringas). */
  coringas: Carta[]
  /** Nome curto no rodapé das cartas (quando o nome inteiro não cabe). */
  nomeCurto?: string
  /** Versão para os pais usarem em casa (verso e caixa em outra cor; cartas-guia para os pais). */
  familia?: boolean
  /** Ainda em revisão pela psicóloga: aparece com a etiqueta "Rascunho". */
  rascunho?: boolean
  /** Orientação para os pais quando a criança conta uma violência (só na versão família; vai no "Como usar"). */
  seContarAlgoSerio?: string[]
  /** Cartas-guia para os pais (só na versão família). */
  guiasPais?: GuiaPais[]
}

/** Carta-guia para os pais: uma situação do dia a dia, 3 perguntas e uma dica. */
export type GuiaPais = {
  id: string
  titulo: string
  situacao: string
  perguntas: string[]
  dica: string
}

export const IDS_EMOCOES = ['alegria', 'tristeza', 'raiva', 'medo', 'nojo', 'ansiedade', 'inveja', 'tedio', 'vergonha'] as const
export type IdEmocao = (typeof IDS_EMOCOES)[number]

/**
 * As 9 emoções (naipes). Cores próprias da linha, escolhidas de propósito
 * diferentes das associações da animação de referência.
 */
export const EMOCOES: Record<IdEmocao, { nome: string; cor: string; corClara: string; resumo: string }> = {
  alegria: { nome: 'Alegria', cor: '#E2704F', corClara: '#FCE7DF', resumo: 'Avisa que algo é bom para nós e dá vontade de repetir e dividir.' },
  tristeza: { nome: 'Tristeza', cor: '#7C7FA8', corClara: '#E9EAF3', resumo: 'Aparece quando perdemos algo importante e pede cuidado e colo.' },
  raiva: { nome: 'Raiva', cor: '#A4513C', corClara: '#F5E3DD', resumo: 'Avisa que algo parece injusto ou passou do limite e dá força para se defender.' },
  medo: { nome: 'Medo', cor: '#4E6E58', corClara: '#E1EBE3', resumo: 'Protege do perigo: deixa o corpo atento e pede segurança.' },
  nojo: { nome: 'Nojo', cor: '#A39A2E', corClara: '#F3F1D8', resumo: 'Protege do que pode fazer mal (comida estragada, cheiros, atitudes) e ajuda a dizer "isso não".' },
  ansiedade: { nome: 'Ansiedade', cor: '#3F8DB5', corClara: '#DFEEF6', resumo: 'Olha para o futuro e tenta se preparar; quando cresce demais, acelera tudo.' },
  inveja: { nome: 'Inveja', cor: '#84507A', corClara: '#F1E4EF', resumo: 'Aparece ao desejar algo que o outro tem e mostra o que é importante para nós.' },
  tedio: { nome: 'Tédio', cor: '#9C8B70', corClara: '#F1ECE3', resumo: 'Surge quando nada parece interessante e pode virar convite para criar.' },
  vergonha: { nome: 'Vergonha', cor: '#C9806B', corClara: '#F8E8E2', resumo: 'Aparece quando sentimos que todos estão olhando ou que erramos na frente dos outros.' },
}

export const TIPOS_CARTA: Record<TipoCarta, { infantil: string; adultos: string; explicacao: string }> = {
  CONHECER: { infantil: 'Quem sou eu', adultos: 'Conhecer', explicacao: 'Apresenta a emoção: o que é e para que serve.' },
  CONVERSA: { infantil: 'Vamos conversar', adultos: 'Pergunta', explicacao: 'Pergunta para abrir a conversa, com perguntinhas para continuar.' },
  SITUACAO: { infantil: 'E se...', adultos: 'Situação', explicacao: 'Uma situação do dia a dia para a pessoa se imaginar nela.' },
  CORPO: { infantil: 'No meu corpo', adultos: 'No corpo', explicacao: 'Sinais da emoção no corpo, para aprender a reconhecer.' },
  AJUDA: { infantil: 'O que me ajuda', adultos: 'O que ajuda', explicacao: 'Jeitos de cuidar da emoção quando ela fica grande.' },
  BRINCAR: { infantil: 'Vamos brincar', adultos: 'Praticar', explicacao: 'Uma atividade para fazer na sessão (ou em casa).' },
}

/** Ordem das cartas dentro de cada naipe. */
export const ORDEM_TIPOS: TipoCarta[] = ['CONHECER', 'CONVERSA', 'CONVERSA', 'SITUACAO', 'CORPO', 'AJUDA', 'BRINCAR']
