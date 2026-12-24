// Quem pode ver o quê. Código puro (testado em testes/permissoes.test.ts).
//
// Sigilo profissional (Código de Ética do Psicólogo; Resolução CFP 001/2009):
// os textos clínicos (queixa, motivo da procura, anotações) são da psicóloga.
// Exceção combinada: UM administrador do sistema (TOTAL), quem mantém o app,
// vê tudo — com a psicóloga sabendo (aviso na tela de usuários), podendo
// desativá-lo, e com todo acesso registrado no histórico.

export type Papel = 'ADMIN' | 'TOTAL' | 'ASSISTENTE' | 'SUPORTE'

export const PAPEIS: Record<Papel, { nome: string; descricao: string }> = {
  ADMIN: { nome: 'Psicóloga (administradora)', descricao: 'Acesso a tudo, inclusive textos clínicos e histórico.' },
  TOTAL: {
    nome: 'Administrador do sistema',
    descricao: 'Quem mantém o sistema: acesso a tudo, inclusive textos clínicos. Só um por vez; a psicóloga vê e pode desativar.',
  },
  ASSISTENTE: { nome: 'Secretária(o)', descricao: 'Pedidos de contato e cadastro dos pacientes, sem textos clínicos.' },
  SUPORTE: { nome: 'Suporte técnico', descricao: 'Cria usuários e redefine senhas. Não vê pacientes.' },
}

export const ehPapel = (v: unknown): v is Papel => typeof v === 'string' && v in PAPEIS

/** Psicóloga ou administrador do sistema. */
export const acessoTotal = (p: Papel) => p === 'ADMIN' || p === 'TOTAL'

/** Pedidos de contato e cadastro de pacientes. */
export const vePacientes = (p: Papel) => acessoTotal(p) || p === 'ASSISTENTE'
/** Queixa, motivo da procura, observações e anotações (criptografados). */
export const veClinico = (p: Papel) => acessoTotal(p)
/** Agenda (datas e horários, sem conteúdo clínico). */
export const veAgenda = (p: Papel) => vePacientes(p)
/**
 * Escrever no prontuário é ato da psicóloga: só ela registra. O administrador
 * do sistema lê (acesso total), mas não escreve.
 */
export const escreveProntuario = (p: Papel) => p === 'ADMIN'
/**
 * Acompanhamento da evolução (queixas, entrevistas, mapa de calor): dado
 * clínico, só psicóloga e administrador do sistema; a secretária não vê.
 */
export const veEvolucao = (p: Papel) => veClinico(p)
/** Registrar entrevista, queixas e material de apoio: ato da psicóloga. */
export const registraEvolucao = (p: Papel) => escreveProntuario(p)
/** Contas a receber: ver saldos e registrar pagamentos (inclui a secretária). */
export const registraPagamentos = (p: Papel) => vePacientes(p)
/** Resumo do mês, despesas e relatório do carnê-leão. */
export const veFinanceiro = (p: Papel) => acessoTotal(p)
/** Atividades internas (plano de trabalho do consultório). Não são dados clínicos. */
export const veAtividades = (p: Papel) => acessoTotal(p) || p === 'ASSISTENTE'
/** Histórico de acessos (cita nomes de pacientes). */
export const veHistorico = (p: Papel) => acessoTotal(p)
/** Ponte chat ↔ Code (mensagens e imagens do chat do Claude): psicóloga e administrador. */
export const vePonte = (p: Papel) => acessoTotal(p)
/** Pedir melhorias no site/sistema e acompanhar os pedidos (não são dados clínicos). */
export const pedeMelhorias = (p: Papel) => acessoTotal(p) || p === 'ASSISTENTE'
/** Mudar o status e responder aos pedidos de melhoria (psicóloga e administrador). */
export const trataMelhorias = (p: Papel) => acessoTotal(p)
/** Baralhos terapêuticos (cartas para usar na sessão): psicóloga e administrador. */
export const veBaralhos = (p: Papel) => acessoTotal(p)
/** Fila do Instagram da Caixa de Conversas (publica em perfil público): psicóloga e administrador. */
export const veCaixaInstagram = (p: Papel) => acessoTotal(p)
/** Tela de usuários. */
export const gereUsuarios = (p: Papel) => acessoTotal(p) || p === 'SUPORTE'

/**
 * Quem pode dar qual perfil. O suporte não dá perfis de acesso total:
 * senão bastaria criar um desses logins para ver os pacientes.
 */
export function podeAtribuir(quem: Papel, papel: Papel): boolean {
  if (acessoTotal(quem)) return true
  if (quem === 'SUPORTE') return !acessoTotal(papel)
  return false
}

/** O suporte não mexe em contas de acesso total (só redefine a senha, se pedido). */
export function podeEditar(quem: Papel, alvo: Papel): boolean {
  if (acessoTotal(quem)) return true
  if (quem === 'SUPORTE') return !acessoTotal(alvo)
  return false
}

/**
 * Apagar contato ou paciente cadastrado por engano / para teste. Só a psicóloga
 * e o administrador do sistema; e nunca quem já tem registro no prontuário
 * (ver `bloqueioParaApagar`).
 */
export const apagaCadastro = (p: Papel) => acessoTotal(p)

/** Palavra que a pessoa digita para confirmar que quer mesmo apagar. */
export const PALAVRA_APAGAR = 'APAGAR'

/**
 * Por que este paciente NÃO pode ser apagado (ou null se pode). Prontuário
 * tem guarda mínima de 5 anos (Resolução CFP 001/2009): quem tem registro
 * clínico é paciente real e só muda de situação (Inativo / Alta).
 */
export function bloqueioParaApagar(c: { registrosProntuario: number }): string | null {
  if (c.registrosProntuario > 0)
    return 'Este paciente tem registros no prontuário, que precisam ser guardados por no mínimo 5 anos (Resolução CFP 001/2009). Em vez de apagar, mude a situação para Inativo ou Alta em "Editar cadastro".'
  return null
}
