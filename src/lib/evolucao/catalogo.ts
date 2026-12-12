// Lista das queixas mais comuns no atendimento perinatal, para padronizar o
// acompanhamento da evolução. Cada tipo traz SUGESTÕES de apoio para a
// psicóloga avaliar (não é protocolo): pontos para explorar, recursos e
// instrumentos que costumam ser usados. Ela complementa cada tipo com o
// próprio material (tabela MaterialQueixa, editável na tela "Tipos de queixa").
//
// Os ids ficam gravados nas queixas das pacientes: nunca mude um id já usado.
// Para tirar um tipo da lista, marque `oculto: true`.

export type TipoQueixa = {
  id: string
  nome: string
  /** Frase curta para ajudar a escolher. */
  resumo: string
  /** Sugestão de como escrever a queixa nas palavras da paciente. */
  exemplo: string
  explorar: string[]
  recursos: string[]
  instrumentos: string[]
  /** Sinais que pedem atenção imediata (avaliação de risco, encaminhamento). */
  alerta?: string
  oculto?: boolean
}

export const OUTRA = 'outra'

export const TIPOS_QUEIXA: TipoQueixa[] = [
  {
    id: 'ansiedade',
    nome: 'Ansiedade e preocupação excessiva',
    resumo: 'Preocupação constante com a gestação, o bebê ou o futuro; tensão, sintomas físicos de ansiedade.',
    exemplo: 'Preocupação o tempo todo com a saúde do bebê',
    explorar: ['Gatilhos e situações que aumentam a preocupação', 'Comportamentos de checagem e busca de garantias (exames, internet)', 'Impacto no sono, no apetite e na rotina'],
    recursos: ['Psicoeducação sobre ansiedade no período perinatal', 'Registro de pensamentos e reestruturação cognitiva', 'Respiração diafragmática e relaxamento muscular progressivo', '"Hora da preocupação" e redução da busca por garantias'],
    instrumentos: ['GAD-7 (Transtorno de Ansiedade Generalizada)', 'EPDS, itens 3 a 5 (subescala de ansiedade)'],
  },
  {
    id: 'depressao',
    nome: 'Tristeza, desânimo ou depressão perinatal',
    resumo: 'Tristeza persistente, choro, falta de prazer, culpa, cansaço além do esperado.',
    exemplo: 'Tristeza e vontade de chorar quase todos os dias',
    explorar: ['Duração e intensidade (diferenciar do "baby blues", que passa em até 2 semanas)', 'Culpa, sentimento de ser "má mãe"', 'Histórico de depressão e rede de apoio'],
    recursos: ['Psicoeducação sobre depressão perinatal (é comum e tem tratamento)', 'Ativação comportamental com metas pequenas e possíveis', 'Plano de autocuidado e divisão de tarefas com a rede', 'Avaliar encaminhamento para psiquiatria quando indicado'],
    instrumentos: ['EPDS (Escala de Depressão Pós-Parto de Edimburgo)', 'PHQ-9'],
    alerta: 'Perguntar sobre pensamentos de morte ou de se machucar (EPDS item 10). Havendo risco, fazer plano de segurança e acionar a rede / CVV 188 / SAMU 192.',
  },
  {
    id: 'medo-parto',
    nome: 'Medo do parto',
    resumo: 'Medo intenso do parto, da dor, de complicações; pode levar a evitar o assunto ou pedir cesárea por medo.',
    exemplo: 'Medo muito grande da hora do parto',
    explorar: ['De onde vem o medo (experiência anterior, relatos, falta de informação)', 'Desejos e expectativas sobre o parto', 'Conversas com a equipe obstétrica'],
    recursos: ['Informação de qualidade sobre o parto (com a equipe de saúde)', 'Plano de parto como ferramenta de controle e diálogo', 'Exposição gradual e imaginação guiada', 'Técnicas de manejo da dor e de relaxamento'],
    instrumentos: ['W-DEQ (Wijma Delivery Expectancy Questionnaire)'],
  },
  {
    id: 'parto-dificil',
    nome: 'Parto difícil ou traumático',
    resumo: 'Lembranças intrusivas do parto, evitação, sensação de ameaça ou desrespeito vivido no parto.',
    exemplo: 'Lembranças do parto que voltam e fazem mal',
    explorar: ['Narrativa do parto, no ritmo da paciente', 'Sintomas de estresse pós-traumático (reviver, evitar, alerta constante)', 'Impacto no vínculo e em uma futura gestação'],
    recursos: ['Construção da narrativa do parto', 'Técnicas de estabilização e aterramento (grounding)', 'Validação da experiência e trabalho com culpa', 'Avaliar abordagens focadas em trauma (ex.: TCC focada no trauma, EMDR, se habilitada)'],
    instrumentos: ['City Birth Trauma Scale', 'PCL-5 (estresse pós-traumático)'],
  },
  {
    id: 'luto',
    nome: 'Perda gestacional, neonatal ou luto',
    resumo: 'Aborto espontâneo, óbito fetal ou neonatal, luto perinatal.',
    exemplo: 'Saudade e dor pela perda do bebê',
    explorar: ['Como a perda foi vivida e reconhecida pelas pessoas ao redor', 'Rituais de despedida e memórias', 'Luto da parceria e de outros filhos; medo numa nova gestação'],
    recursos: ['Validação do luto (luto não reconhecido)', 'Rituais e caixa de memórias', 'Cartas ao bebê, escrita expressiva', 'Grupos de apoio ao luto perinatal'],
    instrumentos: ['Perinatal Grief Scale (Escala de Luto Perinatal)'],
  },
  {
    id: 'vinculo',
    nome: 'Vínculo com o bebê',
    resumo: 'Dificuldade de sentir conexão, estranhamento, rejeição ou culpa por não "sentir o amor de imediato".',
    exemplo: 'Ainda não me sinto ligada ao bebê',
    explorar: ['Expectativas sobre o "amor à primeira vista"', 'Interação no dia a dia (olhar, toque, conversa)', 'Fatores que atrapalham (cansaço, depressão, parto difícil)'],
    recursos: ['Psicoeducação: vínculo se constrói com o tempo', 'Observação do bebê e leitura dos sinais dele', 'Momentos de contato pele a pele e brincadeira', 'Trabalho com a história de vínculo da própria mãe'],
    instrumentos: ['PBQ (Postpartum Bonding Questionnaire)'],
  },
  {
    id: 'amamentacao',
    nome: 'Dificuldades na amamentação',
    resumo: 'Dor, frustração, culpa ou pressão em torno da amamentação ou do desmame.',
    exemplo: 'Sofrimento e culpa com a amamentação',
    explorar: ['Expectativas e pressão (família, redes sociais)', 'Dor e cansaço; apoio de consultora/equipe', 'Decisões sobre complemento ou desmame'],
    recursos: ['Encaminhar para consultoria de amamentação / banco de leite quando houver questão técnica', 'Trabalho com culpa e com a "mãe ideal"', 'Apoio à decisão informada (amamentar, complementar ou desmamar)'],
    instrumentos: [],
  },
  {
    id: 'identidade',
    nome: 'Identidade e mudanças da maternidade (matrescência)',
    resumo: 'Sensação de ter se perdido de si, mudanças no corpo, na carreira, nos interesses.',
    exemplo: 'Sinto que não sei mais quem eu sou',
    explorar: ['O que mudou e o que ela sente falta', 'Corpo e autoimagem', 'Valores e partes de si que quer recuperar'],
    recursos: ['Psicoeducação sobre matrescência', 'Linha do tempo da identidade (antes, agora, o que quer construir)', 'Trabalho com valores e pequenos espaços para si'],
    instrumentos: [],
  },
  {
    id: 'relacionamento',
    nome: 'Relação com parceria e família',
    resumo: 'Conflitos com a parceria, divisão de tarefas, interferência da família, solidão.',
    exemplo: 'Brigas com meu marido desde que o bebê nasceu',
    explorar: ['Divisão de tarefas e carga mental', 'Comunicação e intimidade', 'Limites com a família de origem'],
    recursos: ['Mapa da divisão de tarefas do casal', 'Treino de comunicação assertiva e pedidos claros', 'Avaliar sessão conjunta ou encaminhamento para terapia de casal'],
    instrumentos: [],
    alerta: 'Atenção a sinais de violência doméstica: avaliar segurança e orientar sobre a rede (Ligue 180).',
  },
  {
    id: 'sobrecarga',
    nome: 'Sobrecarga, cansaço e rede de apoio',
    resumo: 'Exaustão, falta de ajuda, sensação de dar conta de tudo sozinha.',
    exemplo: 'Cansaço enorme e sensação de fazer tudo sozinha',
    explorar: ['Quem é a rede hoje (real e possível)', 'Rotina de um dia comum', 'Dificuldade de pedir ajuda'],
    recursos: ['Mapa da rede de apoio', 'Lista de pedidos concretos de ajuda', 'Priorização e "bom o suficiente" (mãe suficientemente boa)', 'Plano de descanso e autocuidado possível'],
    instrumentos: [],
  },
  {
    id: 'sono',
    nome: 'Sono',
    resumo: 'Dificuldade para dormir mesmo quando o bebê dorme, sono não reparador.',
    exemplo: 'Não consigo dormir nem quando o bebê dorme',
    explorar: ['Diferenciar privação de sono (bebê) de insônia', 'Preocupações na hora de deitar', 'Possibilidade de turnos com a parceria/rede'],
    recursos: ['Higiene do sono adaptada ao puerpério', 'Organização de turnos noturnos', 'Técnicas de relaxamento antes de dormir'],
    instrumentos: [],
  },
  {
    id: 'pensamentos-intrusivos',
    nome: 'Pensamentos intrusivos sobre o bebê',
    resumo: 'Pensamentos ou imagens indesejadas de que algo ruim aconteça ao bebê, com muito medo e evitação.',
    exemplo: 'Pensamentos assustadores que aparecem sem eu querer',
    explorar: ['Conteúdo, frequência e sofrimento causado', 'Rituais e evitação (ex.: evitar dar banho, ficar sozinha com o bebê)', 'Diferenciar de sintomas psicóticos (a paciente sente os pensamentos como estranhos e indesejados)'],
    recursos: ['Psicoeducação: pensamentos intrusivos são comuns e não significam desejo de fazer mal', 'Redução de rituais e evitação de forma gradual', 'Avaliar encaminhamento para psiquiatria quando intenso'],
    instrumentos: [],
    alerta: 'Confusão, alucinações, ideias estranhas ou agitação após o parto podem ser psicose puerperal: é urgência médica.',
  },
  {
    id: 'prematuridade',
    nome: 'Bebê prematuro ou UTI neonatal',
    resumo: 'Vivência de UTI neonatal, separação do bebê, medo pela saúde dele.',
    exemplo: 'Medo e angústia com o bebê na UTI',
    explorar: ['Como foi o nascimento e a internação', 'Participação nos cuidados e relação com a equipe', 'Culpa e medo pelo desenvolvimento do bebê'],
    recursos: ['Apoio à participação nos cuidados (método canguru, quando possível)', 'Validação e manejo da ansiedade', 'Preparação para a alta e a vida em casa'],
    instrumentos: [],
  },
  {
    id: 'infertilidade',
    nome: 'Tentantes, infertilidade e reprodução assistida',
    resumo: 'Sofrimento com a demora para engravidar, tratamentos, perdas e expectativas.',
    exemplo: 'Angústia a cada tentativa que não dá certo',
    explorar: ['Tempo de tentativa e tratamentos já feitos', 'Impacto no casal e na vida social', 'Como lida com cada resultado'],
    recursos: ['Manejo da espera e da incerteza', 'Espaços de vida além do projeto de ter filhos', 'Apoio à tomada de decisão sobre tratamentos'],
    instrumentos: [],
  },
  {
    id: 'trabalho',
    nome: 'Volta ao trabalho e conciliação',
    resumo: 'Culpa, insegurança e logística no retorno ao trabalho após a licença.',
    exemplo: 'Ansiedade com a volta ao trabalho',
    explorar: ['Sentimentos sobre deixar o bebê', 'Rede de cuidado (creche, família, babá)', 'Expectativas sobre carreira'],
    recursos: ['Planejamento gradual da adaptação', 'Trabalho com culpa e com valores', 'Conversa sobre direitos e combinados no trabalho'],
    instrumentos: [],
  },
  {
    id: OUTRA,
    nome: 'Outra queixa',
    resumo: 'Qualquer queixa que não esteja na lista.',
    exemplo: 'Descreva com as palavras da paciente',
    explorar: [],
    recursos: [],
    instrumentos: [],
  },
]

export const TIPOS_VISIVEIS = TIPOS_QUEIXA.filter((t) => !t.oculto)

export function tipoQueixa(id: string): TipoQueixa {
  return TIPOS_QUEIXA.find((t) => t.id === id) ?? TIPOS_QUEIXA.find((t) => t.id === OUTRA)!
}

export const ehTipoQueixa = (id: string) => TIPOS_QUEIXA.some((t) => t.id === id && !t.oculto)
