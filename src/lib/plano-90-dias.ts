// Plano de 90 dias (dez/2026 a mar/2027), transcrito do documento
// "Projeto de posicionamento e presença digital — Psicologia Perinatal e
// Parentalidade". Importado UMA vez pelo botão da tela de atividades (ids
// fixos: importar de novo não duplica). Depois disso, tudo é editável na tela.

export type FrentePlano = { id: string; titulo: string; objetivo: string; prazo: string; ordem: number }
export type AtividadePlano = {
  id: string
  frente: string
  titulo: string
  detalhe?: string
  data: string
  dataInicio?: string
  repetirDias?: number
}

const ASSINATURA = 'Toda arte e todo vídeo levam no rodapé: Érika Dias | Psicóloga | CRP 01/31768.'
const CHECKLIST =
  'Antes de publicar: tem nome, "Psicóloga" e CRP? Nenhuma frase promete resultado? Sem preço, desconto ou condição comercial? Sem relato, print ou foto de paciente? Nenhum caso reconhecível? Tom sem sensacionalismo e sem comparação com colegas? Tudo o que afirmo a ciência sustenta?'

export const FRENTES: FrentePlano[] = [
  { id: 'plano90-f1', ordem: 1, prazo: '2026-12-11', titulo: 'Semana 1 — Arrumar a casa', objetivo: 'Corrigir o perfil do Instagram: categoria, foto, bio, link de agendamento e os cinco destaques.' },
  { id: 'plano90-f2', ordem: 2, prazo: '2026-12-26', titulo: 'Semanas 2 e 3 — Lançamento', objetivo: 'Publicar os nove posts de lançamento antes de divulgar o perfil. A ordem importa: os três primeiros definem a leitura de quem chega.' },
  { id: 'plano90-f3', ordem: 3, prazo: '2027-01-02', titulo: 'Semana 4 — Primeiros contatos', objetivo: 'Lista de 20 obstetras e doulas de Brasília, material de apresentação e a operação de atendimento pronta (mensagens e documentos).' },
  { id: 'plano90-f4', ordem: 4, prazo: '2027-02-05', titulo: 'Mês 2 — Consistência e autoridade', objetivo: '12 posts (3 por semana), parcerias ativas e primeira revisão dos números.' },
  { id: 'plano90-f5', ordem: 5, prazo: '2027-03-05', titulo: 'Mês 3 — Conversão', objetivo: '12 posts, ajuste dos pilares conforme a resposta do público e meta de agenda.' },
  {
    id: 'plano90-f6',
    ordem: 6,
    prazo: '2027-03-05',
    titulo: 'Metas dos 90 dias e rotina',
    objetivo:
      'Metas: 36 publicações (hoje 0) · 1.000 seguidores (hoje 325) · 5 destaques · 10 contatos qualificados por mês · 4 primeiras sessões por mês · 8 pacientes em acompanhamento. Indicadores que importam mais que seguidor: salvamentos, compartilhamentos, visitas ao perfil, cliques no link e contatos que viram sessão.',
  },
]

/** Posts semanais do calendário (segunda = educação, quarta = método, sexta = maternidade real). */
const SEMANAS: [string, string, string, string][] = [
  // [segunda-feira da semana, educação, método, maternidade real]
  ['2026-12-28', 'Planejamento familiar: pensar antes de engravidar', 'Online, presencial ou domiciliar: qual formato escolher', 'O puerpério não é só alegria — e isso é esperado'],
  ['2027-01-04', 'Reprodução assistida: o desgaste emocional do tratamento', 'Como preparo cada encontro do acompanhamento', 'Culpa materna: de onde vem esse sentimento'],
  ['2027-01-11', 'Depressão pós-parto: sinais que pedem atenção', 'Adoção: a parentalidade que começa antes do encontro', 'Voltar ao trabalho depois da licença'],
  ['2027-01-18', 'Medo do parto: o que a psicologia pode fazer', 'O papel do pai e da rede de apoio no puerpério', 'Amamentação: quando amamentar dói e a cabeça pesa'],
  ['2027-01-25', 'Bebê prematuro: o impacto emocional na família', 'Como escolher uma psicóloga perinatal', 'Vínculo mãe-bebê: ele se constrói, não nasce pronto'],
  ['2027-02-01', 'Gravidez não planejada: acolher sem julgar', 'O que acontece no primeiro contato comigo', 'Ser mãe e não se reconhecer: a identidade que muda'],
  ['2027-02-08', 'Tentantes: o mês que não chega', 'Meu compromisso de sigilo e por que ele importa', 'Puerpério e sono: quando a exaustão vira sofrimento'],
  ['2027-02-15', 'Como falar com uma gestante ansiosa sem piorar', 'Dúvidas frequentes sobre atendimento domiciliar', 'Rede de apoio para quem não tem família por perto'],
  ['2027-02-22', 'Balanço e recomeço na maternidade', 'Agenda dos próximos meses: como marcar', 'Um trimestre de consultório: o que aprendi'],
]

const somar = (d: string, n: number) => {
  const x = new Date(`${d}T00:00:00Z`)
  x.setUTCDate(x.getUTCDate() + n)
  return x.toISOString().slice(0, 10)
}

const posts: AtividadePlano[] = SEMANAS.map(([seg, edu, met, real], i) => ({
  id: `plano90-sem${i + 4}`,
  frente: i < 1 ? 'plano90-f3' : i < 5 ? 'plano90-f4' : 'plano90-f5',
  titulo: `Posts da semana ${i + 4}`,
  dataInicio: seg,
  data: somar(seg, 4),
  detalhe: `Segunda — Educação: ${edu}\nQuarta — Método: ${met}\nSexta — Maternidade real: ${real}\nStories na terça e na quinta: bastidor, caixinha de perguntas, resposta a dúvida.\n\n${ASSINATURA}\n${CHECKLIST}`,
}))

// Ordem do documento de entrega (dez/2026): o diferencial aparece cedo e os
// posts 4 e 6 são carrosséis. Datas do plano (antes de divulgar o perfil, dia 26).
const lancamento: [string, string, string][] = [
  ['2026-12-12', 'Post 1 — Apresentação', 'Quem é, o que faz, para quem, CRP. Sem currículo longo.'],
  ['2026-12-14', 'Post 2 — Atendimento domiciliar', 'O diferencial explicado como solução, não como curiosidade: no puerpério, sair de casa com o recém-nascido é difícil.'],
  ['2026-12-15', 'Post 3 — Maternidade real', 'Expectativa x realidade, sem romantizar e sem dramatizar. Post de identificação.'],
  ['2026-12-16', 'Post 4 — Carrossel: o que é psicologia perinatal', 'Define o campo (do desejo de engravidar ao primeiro ano do bebê), para quem é e quando procurar. 4 slides.'],
  ['2026-12-17', 'Post 5 — Pré-natal psicológico', 'O que é, quando começa, o que se trabalha.'],
  ['2026-12-18', 'Post 6 — Carrossel: rede de apoio', 'Como pai, avós e amigos podem ajudar de verdade. 4 slides.'],
  ['2026-12-21', 'Post 7 — Ansiedade na gravidez', 'O que é esperado e quando vale procurar ajuda.'],
  ['2026-12-22', 'Post 8 — Luto perinatal', 'A perda que a sociedade não reconhece. Conteúdo delicado: sem imagem de bebê, sem tom de superação.'],
  ['2026-12-23', 'Post 9 — Como agendar', 'Formatos, passo a passo do primeiro contato, link do site (erikadiaspsi.com.br).'],
]

export const ATIVIDADES: AtividadePlano[] = [
  // ---------------------------------------------------------------- Semana 1
  { id: 'plano90-a01', frente: 'plano90-f1', data: '2026-12-05', titulo: 'Trocar a categoria do Instagram para "Psicólogo" ou "Saúde mental"', detalhe: 'Instagram → Editar perfil → Categoria. Hoje está "Vestuário (marca)", que põe o perfil no diretório errado. Leva dois minutos e é a correção de maior retorno.' },
  { id: 'plano90-a02', frente: 'plano90-f1', data: '2026-12-05', titulo: 'Definir o objetivo principal dos próximos 3 meses', detalhe: 'Escrever em uma frase. Sugestão do plano: ser encontrada por cerca de 40 mulheres de Brasília por trimestre, no momento em que estão procurando.' },
  { id: 'plano90-a03', frente: 'plano90-f1', data: '2026-12-07', titulo: 'Marcar sessão de fotos profissional', detalhe: 'Rosto visível, fundo neutro. A foto vai para o perfil do Instagram (em saúde, rosto real gera mais confiança que ilustração).' },
  { id: 'plano90-a04', frente: 'plano90-f1', data: '2026-12-08', titulo: 'Trocar o link da bio para o site (agendamento)', detalhe: 'Hoje o único link é o grupo de WhatsApp (comunidade, não agendamento). Link principal: erikadiaspsi.com.br — ali tem o botão de WhatsApp e o formulário. Testar pelo celular depois de trocar.' },
  { id: 'plano90-a05', frente: 'plano90-f1', data: '2026-12-08', titulo: 'Reescrever a bio em 5 linhas', detalhe: 'Érika Dias | Psicóloga | CRP 01/31768\nPsicologia perinatal e parentalidade\nGestante, puerpério e rede de apoio\nBrasília · online · atendimento domiciliar\nAgende pelo link' },
  { id: 'plano90-a06', frente: 'plano90-f1', data: '2026-12-09', titulo: 'Reduzir "seguindo" para menos de 200', detalhe: 'Hoje: 400 seguindo x 325 seguidores. A proporção invertida sugere conta em construção.' },
  { id: 'plano90-a07', frente: 'plano90-f1', data: '2026-12-09', titulo: 'Destaque "Método"', detalhe: 'Como funciona o pré-natal psicológico, quantos encontros, o que se trabalha. Objetivo: mostrar que existe um processo, não sessões soltas.' },
  { id: 'plano90-a08', frente: 'plano90-f1', data: '2026-12-10', titulo: 'Destaque "Domiciliar"', detalhe: 'Como é o atendimento domiciliar (na casa da paciente), para quem faz sentido, como agendar. Tornar o diferencial concreto e sem mistério.' },
  { id: 'plano90-a09', frente: 'plano90-f1', data: '2026-12-10', titulo: 'Destaque "Dúvidas"', detalhe: 'Primeira vez na terapia, sigilo, frequência, formatos, convênio. Remover objeções antes do primeiro contato.' },
  { id: 'plano90-a10', frente: 'plano90-f1', data: '2026-12-11', titulo: 'Destaque "Sobre"', detalhe: 'Formação, trajetória, por que perinatal, CRP. Construir autoridade sem se promover contra colegas (só formação que de fato possui).' },
  { id: 'plano90-a11', frente: 'plano90-f1', data: '2026-12-11', titulo: 'Destaque "Rede"', detalhe: 'Conteúdo para pais e rede de apoio. Ampliar o público e alcançar quem decide a indicação.' },
  { id: 'plano90-a12', frente: 'plano90-f1', data: '2026-12-15', titulo: 'Trocar a foto do perfil pela foto profissional', detalhe: 'Depois da sessão de fotos. A ilustração de gestante continua como elemento gráfico das artes, não como foto de perfil.' },
  // ---------------------------------------------------------- Semanas 2 e 3
  ...lancamento.map(([data, titulo, texto], i) => ({
    id: `plano90-post${i + 1}`,
    frente: 'plano90-f2',
    data,
    titulo,
    detalhe: `${texto}\n\n${ASSINATURA}\n${CHECKLIST}`,
  })),
  { id: 'plano90-a13', frente: 'plano90-f2', data: '2026-12-19', titulo: 'Primeiros stories', detalhe: 'Bastidor e apresentação. Depois, stories nas terças e quintas: bastidor, caixinha de perguntas, resposta a dúvida.' },
  { id: 'plano90-a14', frente: 'plano90-f2', data: '2026-12-26', titulo: 'Divulgar o perfil (só depois dos 9 posts)', detalhe: 'Avisar contatos pessoais e grupos. Convite e informação, sim; pressão e insistência, não.' },
  // --------------------------------------------------------------- Semana 4
  { id: 'plano90-a15', frente: 'plano90-f3', data: '2026-12-28', titulo: 'Montar lista de 20 obstetras e doulas de Brasília', detalhe: 'Nome, contato, onde atende. Quem encaminha não é o público — é quem já tem o público.' },
  { id: 'plano90-a16', frente: 'plano90-f3', data: '2026-12-29', titulo: 'Mensagens-modelo de primeiro contato e de triagem', detalhe: 'Resposta em até 2 horas úteis. Triagem em 4 perguntas: momento (gestação, puerpério, tentante), cidade, formato preferido, urgência. Depois, convite ao agendamento — não deixar a conversa morrer no "vou ver e te aviso". (Os lembretes de sessão já estão no sistema, menu Lembretes.)' },
  { id: 'plano90-a17', frente: 'plano90-f3', data: '2026-12-30', titulo: 'Material de apresentação de 1 página para obstetras e doulas', detalhe: 'Apresentar o serviço e oferecer material para a sala de espera. Sem contrapartida financeira: o CFP proíbe pagar por encaminhamento.' },
  { id: 'plano90-a18', frente: 'plano90-f3', data: '2027-01-02', titulo: 'Documentos: termo de consentimento, contrato terapêutico e termo domiciliar', detalhe: 'Contrato com frequência, duração, formato e política de faltas. Para atendimento domiciliar: termo específico com endereço e responsabilidade. (Recibo e prontuário já estão no sistema.)' },
  ...posts,
  // ------------------------------------------------------------------ Mês 2
  { id: 'plano90-a19', frente: 'plano90-f4', data: '2027-01-06', titulo: 'Contatar os primeiros 5 obstetras ou doulas da lista', detalhe: 'Enviar o material de apresentação e anotar a resposta no resultado desta atividade.' },
  { id: 'plano90-a20', frente: 'plano90-f4', data: '2027-01-13', titulo: 'Contatar mais 5 obstetras ou doulas', detalhe: 'Doulas circulam por todo o pré-parto: parceria de mão dupla e sem custo.' },
  { id: 'plano90-a21', frente: 'plano90-f4', data: '2027-01-20', titulo: 'Contatar pediatras, fisioterapeutas pélvicas e consultoras de amamentação', detalhe: 'Atendem o mesmo público no mesmo momento e não competem. Pediatras identificam depressão pós-parto antes de qualquer outro profissional.' },
  { id: 'plano90-a22', frente: 'plano90-f4', data: '2027-01-27', titulo: 'Mapear maternidades e hospitais de Brasília com grupo de gestantes', detalhe: 'Oferecer palestra ou material educativo.' },
  { id: 'plano90-a23', frente: 'plano90-f4', data: '2027-01-15', titulo: 'Primeira revisão dos números', detalhe: 'Publicações, seguidores, contatos qualificados, primeiras sessões (os pedidos de contato e a agenda estão no sistema). Comparar com as metas dos 90 dias.' },
  // ------------------------------------------------------------------ Mês 3
  { id: 'plano90-a24', frente: 'plano90-f5', data: '2027-02-10', titulo: 'Ajustar os pilares de conteúdo conforme a resposta do público', detalhe: 'Pilares: educação perinatal 40% · posicionamento e método 25% · maternidade real 20% · bastidores e formação 15%. Ver o que mais foi salvo e compartilhado.' },
  { id: 'plano90-a25', frente: 'plano90-f5', data: '2027-02-17', titulo: 'Definir meta de agenda para os próximos meses', detalhe: 'Quantos pacientes em acompanhamento e quantas primeiras sessões por mês.' },
  { id: 'plano90-a26', frente: 'plano90-f5', data: '2027-03-04', titulo: 'Fechamento dos 90 dias: comparar resultados com as metas', detalhe: 'O calendário do plano é ponto de partida, não profecia: decidir o próximo trimestre com base nos números.' },
  // ---------------------------------------------------------------- Rotina
  { id: 'plano90-r1', frente: 'plano90-f6', data: '2026-12-11', repetirDias: 7, titulo: 'Revisão semanal (30 minutos)', detalhe: 'Sempre no mesmo dia: o que foi publicado, o que performou, quantos contatos chegaram, quantos agendaram. Ao marcar como feita, a próxima é criada para daqui a 7 dias.' },
  { id: 'plano90-r2', frente: 'plano90-f6', data: '2027-01-04', repetirDias: 30, titulo: 'Revisão mensal', detalhe: 'Revisão mais profunda: ajustar os pilares conforme o que o público respondeu.' },
]

// ------------------------------------------------------------- POSTS (Instagram)
// Um registro por post, na data prevista, para anexar as imagens e a legenda.
// Ids fixos (criar de novo não duplica).

export type PostPlano = { id: string; atividade: string; data: string; ordem: number; titulo: string; observacao: string }

export const POSTS_PLANO: PostPlano[] = [
  ...lancamento.map(([data, titulo, texto], i) => ({
    id: `plano90-ig${i + 1}`,
    atividade: `plano90-post${i + 1}`,
    data,
    ordem: i + 1,
    titulo,
    observacao: `${texto}\n\n${ASSINATURA}`,
  })),
  ...SEMANAS.flatMap(([seg, edu, met, real], i) =>
    (
      [
        [0, 'Educação', edu],
        [2, 'Método', met],
        [4, 'Maternidade real', real],
      ] as const
    ).map(([dias, pilar, tema], j) => ({
      id: `plano90-ig-s${i + 4}-${j + 1}`,
      atividade: `plano90-sem${i + 4}`,
      data: somar(seg, dias),
      ordem: 100 + i * 3 + j,
      // Continua a contagem dos 9 posts de lançamento: semana 4 começa no Post 10.
      titulo: `Post ${10 + i * 3 + j} — ${pilar}: ${tema}`,
      observacao: `Semana ${i + 4} · ${pilar}.\n\n${ASSINATURA}`,
    })),
  ),
]
