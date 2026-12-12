// Plano para atrair público novo no Instagram (dez/2026): calendário de Reels de
// 30 dias, perfis para seguir e comentar, parceiros de Brasília, mensagens de
// abordagem e comentários prontos. Mostrado em /sistema/crescer-instagram.
//
// Os @ foram achados em pesquisa na web (12/12/2026). Tamanhos são aproximados e
// mudam: conferir o perfil antes de abordar. Nada aqui é dado de paciente.
// Regras do CFP: sem autopromoção agressiva, sem prometer resultado, sem
// atender em comentário, sem pagar ou receber por encaminhamento.

export const ASSINATURA_IG = 'Érika Dias | Psicóloga | CRP 01/31768'

export type Reel = {
  data: string // AAAA-MM-DD
  tema: string
  gancho: string // texto na tela nos 3 primeiros segundos
  formato: string
  roteiro: string[]
  legenda: string // primeira linha da legenda (com palavras que as pessoas buscam)
  observacao?: string
}

/** 30 dias de Reels: de terça 15/12/2026 a quarta 13/01/2027. Só na aba Reels (não entram na grade). */
export const CALENDARIO_REELS: Reel[] = [
  {
    data: '2026-12-15',
    tema: '3 coisas que ninguém conta sobre o puerpério',
    gancho: 'Ninguém me contou isso sobre o pós-parto',
    formato: 'Érika falando para a câmera, 30 s',
    roteiro: [
      'Abrir já no gancho, sem "oi, gente".',
      '1) O choro sem motivo nos primeiros dias é comum. 2) Dá para amar o bebê e sentir falta da vida de antes. 3) Pedir ajuda não é fracasso.',
      'Fechar: "Se você está no puerpério, salva esse vídeo para os dias difíceis."',
    ],
    legenda: 'Puerpério real: o que quase ninguém conta sobre o pós-parto.',
  },
  {
    data: '2026-12-17',
    tema: 'Pré-natal psicológico em 30 segundos',
    gancho: 'Você faz pré-natal do corpo. E da cabeça?',
    formato: 'Érika falando, 30 s (combina com o Post 5 do mesmo dia)',
    roteiro: [
      'O que é: encontros durante a gestação para cuidar das emoções e preparar a chegada do bebê.',
      'Para quem: qualquer gestante, não só quem "está mal".',
      'Fechar: "Manda para uma amiga grávida."',
    ],
    legenda: 'Pré-natal psicológico: o que é e para quem é.',
  },
  {
    data: '2026-12-19',
    tema: 'Frases que a gestante não precisa ouvir (e o que dizer no lugar)',
    gancho: 'Pare de dizer isso para uma grávida',
    formato: 'Só texto na tela + música em alta (a Érika não precisa aparecer)',
    roteiro: [
      'Tela 1: "Aproveita, depois não dorme mais" → "Como você está dormindo?"',
      'Tela 2: "Nossa, que barrigão!" → "Você está se sentindo bem?"',
      'Tela 3: "Na minha época era mais fácil" → "Do que você está precisando?"',
      'Tela final: assinatura.',
    ],
    legenda: 'Gestação: frases que pesam e frases que acolhem. Compartilhe com quem convive com uma gestante.',
    observacao: 'Formato muito compartilhado: é o que leva o perfil a gente nova.',
  },
  {
    data: '2026-12-22',
    tema: 'Visitas ao recém-nascido no Natal: como dizer não com carinho',
    gancho: 'Bebê novo + Natal = visitas demais?',
    formato: 'Érika falando, 35 s',
    roteiro: [
      'Validar: é normal querer o bebê só para a família de casa.',
      'Três frases prontas: "Vamos adorar te ver quando ele estiver maior", "Hoje só por vídeo", "Pode vir, mas por 30 minutos".',
      'Fechar: "Quem ama entende. Salva para mandar para a família."',
    ],
    legenda: 'Puerpério nas festas: limites com visitas ao recém-nascido.',
  },
  {
    data: '2026-12-26',
    tema: 'Quando as festas pesam depois da chegada do bebê',
    gancho: 'Se este fim de ano está pesado, assiste até o fim',
    formato: 'Érika falando, tom calmo, 40 s',
    roteiro: [
      'Cansaço, comparação com fotos dos outros, saudade da vida de antes: é comum.',
      'Sinais que pedem atenção: tristeza que dura mais de duas semanas, culpa intensa, pensamentos de não querer estar aqui.',
      'Fechar com "Em crise: CVV 188 · SAMU 192" na tela.',
    ],
    legenda: 'Saúde mental materna nas festas: quando o cansaço vira sofrimento.',
    observacao: 'Mesmo dia da divulgação do perfil (atividade do plano de 90 dias).',
  },
  {
    data: '2026-12-29',
    tema: 'Expectativa x realidade: o primeiro ano como mãe',
    gancho: 'O que eu imaginava × o que aconteceu',
    formato: 'Trend de tela dividida, só texto + música',
    roteiro: [
      '"Vou voltar ao corpo de antes em 1 mês" × "Meu corpo fez uma pessoa".',
      '"Vou ler muito na licença" × "Li só a bula do remédio de cólica".',
      '"Amor à primeira vista" × "Amor que foi crescendo, e tudo bem".',
    ],
    legenda: 'Maternidade real: expectativa e realidade do primeiro ano.',
    observacao: 'Frases genéricas, nunca histórias de pacientes.',
  },
  {
    data: '2027-01-02',
    tema: 'Metas de ano novo para quem tem bebê pequeno',
    gancho: 'Sua meta de 2027 pode ser só esta',
    formato: 'Érika falando, 30 s',
    roteiro: [
      'Em vez de lista enorme: uma meta de cuidado (dormir quando der, aceitar ajuda, falar do que sente).',
      'Lembrar que o primeiro ano é de adaptação, não de produtividade.',
      'Fechar: "Comenta a sua meta de cuidado."',
    ],
    legenda: 'Ano novo com bebê: metas possíveis para o puerpério.',
  },
  {
    data: '2027-01-05',
    tema: 'Mito ou verdade: emoções na gestação',
    gancho: 'Mito ou verdade? Responde antes de eu falar',
    formato: 'Érika falando, com "MITO" / "VERDADE" na tela, 40 s',
    roteiro: [
      '"Toda mãe sente amor instantâneo": mito, o vínculo se constrói.',
      '"Ficar triste na gravidez é ingratidão": mito.',
      '"Terapia na gestação é só para quem tem problema grave": mito.',
      'Fechar: "Qual desses você já ouviu?"',
    ],
    legenda: 'Gestação e emoções: 3 mitos que fazem mal às mães.',
    observacao: 'Sem afirmações médicas sobre o bebê.',
  },
  {
    data: '2027-01-07',
    tema: 'Quem sou eu (Vídeo 1 do lote 1)',
    gancho: 'Psicologia perinatal: você já ouviu falar?',
    formato: 'Já roteirizado e já cadastrado no sistema (Posts do Instagram)',
    roteiro: ['Seguir o roteiro do Vídeo 1 (botão "Copiar roteiro" na tela do post).'],
    legenda: 'Psicóloga perinatal em Brasília: consultório, online e atendimento domiciliar.',
    observacao: 'Depois dele, os Vídeos 2 a 5 do lote 1 seguem às quintas (14/01 a 04/02).',
  },
  {
    data: '2027-01-09',
    tema: 'Culpa materna em 3 frases',
    gancho: 'Se você sente culpa o tempo todo, isso é para você',
    formato: 'Érika falando, 30 s (combina com o post de sexta "Culpa materna")',
    roteiro: [
      'A culpa aparece porque você se importa.',
      'Mas ela não é termômetro de que você está errando.',
      'Pergunta para levar: "Isso é culpa ou é cansaço?"',
    ],
    legenda: 'Culpa materna: de onde vem e como olhar para ela.',
  },
  {
    data: '2027-01-12',
    tema: 'Tentando engravidar: o que dizer (e o que não dizer)',
    gancho: '"Relaxa que vem" não ajuda',
    formato: 'Só texto na tela + música (ou Érika falando, 30 s)',
    roteiro: [
      'Evitar: "relaxa que vem", "por que não adota?", "pelo menos você não…".',
      'Dizer: "Estou aqui", "Quer falar sobre isso?", lembrar das datas difíceis.',
      'Fechar: "Manda para quem está tentando."',
    ],
    legenda: 'Tentantes e reprodução assistida: como apoiar sem machucar.',
    observacao: 'Combina com o post de segunda 04/01 (reprodução assistida).',
  },
]

export type Perfil = {
  arroba: string // sem o @
  nome: string
  tamanho: string
  porque: string
  conferir?: string
}

export type Grupo = { titulo: string; dica: string; perfis: Perfil[] }

/** Perfis para seguir, interagir e comentar. Nacionais trazem gente nova; locais trazem gente de Brasília. */
export const PERFIS_PARA_INTERAGIR: Grupo[] = [
  {
    titulo: 'Grandes perfis nacionais de maternidade (alcance)',
    dica: 'Comentar na primeira hora depois que o post sai: o comentário aparece no topo e milhares de mães leem.',
    perfis: [
      {
        arroba: 'maeforadacaixa',
        nome: 'Thaís Vilarinho (Mãe Fora da Caixa)',
        tamanho: 'cerca de 1 milhão',
        porque: 'Maternidade real e puerpério sem idealização: exatamente o público da Érika.',
      },
      {
        arroba: 'flaviacalina',
        nome: 'Flávia Calina',
        tamanho: 'cerca de 3 milhões',
        porque: 'Uma das maiores audiências de mães do Brasil.',
        conferir: 'Conteúdo mais de rotina e família: comentar só quando o assunto for emoção ou maternidade.',
      },
    ],
  },
  {
    titulo: 'Colegas da psicologia perinatal (aprender e trocar)',
    dica: 'Seguir para acompanhar o que funciona. Comentar com respeito, acrescentando algo; nunca disputando paciente.',
    perfis: [
      {
        arroba: 'materonline',
        nome: 'Rafaela Schiavo',
        tamanho: 'cerca de 110 mil',
        porque: 'Referência nacional em psicologia perinatal; o público dela é de mães e profissionais.',
      },
      { arroba: 'psiperinatal', nome: 'Nicolle Maccari Soto', tamanho: 'cerca de 4 mil', porque: 'Psicóloga perinatal com textos autorais; bom exemplo de conteúdo.' },
      { arroba: 'raphaeladias.psi', nome: 'Raphaela Dias', tamanho: 'cerca de 4,5 mil', porque: 'Psicóloga perinatal; possível parceira para live entre colegas.' },
    ],
  },
  {
    titulo: 'Brasília: perfis com muitas mães da cidade',
    dica: 'Aqui está o público que pode virar paciente. Prioridade máxima para curtir, comentar e responder stories.',
    perfis: [
      {
        arroba: 'maternidadebrasilia',
        nome: 'Maternidade Brasília',
        tamanho: 'cerca de 50 mil',
        porque: 'Maternidade da cidade: quem segue está grávida ou acabou de ter bebê em Brasília.',
      },
      {
        arroba: 'feiradobebe_brasilia',
        nome: 'Feira do Bebê Brasília',
        tamanho: 'cerca de 83 mil',
        porque: 'Evento e perfil local de enxoval: gestantes de Brasília em fase de preparação.',
      },
      {
        arroba: 'partejardoula',
        nome: 'Patrícia Cambuy, doula em Brasília',
        tamanho: 'cerca de 4 mil',
        porque: 'Doula da gestação ao pós-parto: as seguidoras são gestantes locais.',
      },
    ],
  },
]

export type Parceiro = Perfil & { onde?: string }

export type CategoriaParceiro = { categoria: string; ideia: string; parceiros: Parceiro[]; semArroba?: { nome: string; onde: string }[] }

/** Parceiros locais para abordar (mesmo público, sem concorrência). */
export const PARCEIROS: CategoriaParceiro[] = [
  {
    categoria: 'Doulas',
    ideia: 'Acompanham a gestante do pré-natal ao pós-parto. Parceria natural: Reels em Collab ("o que a doula faz e o que a psicóloga faz"), live, indicação mútua.',
    parceiros: [
      { arroba: 'partejardoula', nome: 'Patrícia Cambuy', tamanho: 'cerca de 4 mil', porque: 'Maior perfil de doula de Brasília achado; atende também o pós-parto.', onde: 'Brasília' },
      { arroba: 'angelasrdoula', nome: 'Angela Santos', tamanho: 'cerca de 1,4 mil', porque: 'Doula, educadora perinatal e consultora de amamentação.', onde: 'Brasília' },
      { arroba: 'nathymaternandoedoulando', nome: 'Nathalia Alves', tamanho: 'cerca de 1 mil', porque: 'Doula da gestação ao pós-parto no DF.', onde: 'DF' },
      { arroba: 'doulastefannie', nome: 'Stefannie, doula e educadora perinatal', tamanho: 'conferir', porque: 'Educadora perinatal: pode convidar a Érika para os encontros de gestantes.', onde: 'Brasília', conferir: 'Achada pela página do Facebook; confirmar se o Instagram está ativo.' },
      { arroba: 'doulasacessiveis', nome: 'Doulas Acessíveis DF', tamanho: 'cerca de 540', porque: 'Doulas voluntárias e de baixo custo: ótima para ação social (roda de conversa gratuita).', onde: 'DF' },
      { arroba: 'gabrielladoula_', nome: 'Gabriella Santiago Faria', tamanho: 'pequeno', porque: 'Doula e educadora perinatal.', onde: 'Brazlândia (DF)' },
    ],
  },
  {
    categoria: 'Consultoras de amamentação',
    ideia: 'Atendem no puerpério, muitas vezes em casa: mesmo momento do atendimento domiciliar da Érika. Ideia de Collab: "quando amamentar dói e a cabeça pesa" (tema do post de 22/01).',
    parceiros: [
      { arroba: 'anna.aleitamento', nome: 'Anna Milanez', tamanho: 'conferir', porque: 'Consultora de aleitamento listada no DF.', onde: 'DF', conferir: 'Confirmar o perfil antes de abordar.' },
      { arroba: 'mundopequenino_ana', nome: 'Ana Carolina (Mundo Pequenino)', tamanho: 'conferir', porque: 'Consultoria materno-infantil listada no DF.', onde: 'DF', conferir: 'Confirmar o perfil antes de abordar.' },
    ],
    semArroba: [
      { nome: 'Cinthia Baião (enfermeira, consultoria em amamentação)', onde: 'Brasília; página no Facebook "consultoracinthiabaiao"' },
      { nome: 'Livre Maternagem (equipe com consultora IBCLC)', onde: 'Asa Norte; procurar o @ pelo site livrematernagem.com.br' },
    ],
  },
  {
    categoria: 'Fisioterapia pélvica',
    ideia: 'Atendem gestantes e puérperas toda semana. Bom para material na sala de espera e Collab sobre corpo e emoção no pós-parto.',
    parceiros: [
      { arroba: 'fisioterapebsb', nome: 'Fisioterape Brasília', tamanho: 'cerca de 14 mil', porque: 'Perfil grande e local, com fisioterapia pélvica.', onde: 'Brasília' },
      { arroba: 'ativefisioterapiapelvica', nome: 'Ative Fisioterapia Pélvica', tamanho: 'conferir', porque: 'Clínica de fisioterapia pélvica que atende gestantes.', onde: 'Asa Sul' },
    ],
  },
  {
    categoria: 'Fotógrafas de gestante e newborn',
    ideia: 'Entram na casa da família logo depois do nascimento e têm perfis muito vistos por mães. Ideia: post em Collab com foto autorizada pela fotógrafa e texto da Érika sobre o puerpério (nunca de paciente).',
    parceiros: [
      { arroba: 'fotosgestantesbrasilia', nome: 'Naikfotografia', tamanho: 'conferir', porque: 'Ensaios de gestantes em Brasília.', onde: 'Brasília' },
      { arroba: 'eternizefotografiadf', nome: 'Eternize Fotografia', tamanho: 'conferir', porque: 'Fotografia de família no DF.', onde: 'DF' },
    ],
    semArroba: [
      { nome: 'Letícia Franco (newborn e família)', onde: 'Lago Sul; site leticiafrancofotografia.com' },
      { nome: 'Cris Goulart (newborn em domicílio)', onde: 'Brasília; site crisgoulartphotography.com.br' },
      { nome: 'Anne Seixas', onde: 'Brasília; site anneseixas.com.br' },
      { nome: 'Graci Santiago (gestante, parto e newborn)', onde: 'Asa Norte; site gracisantiagofotografia.com' },
      { nome: 'Erika Muniz', onde: 'Brasília; site erikamuniz.com' },
      { nome: 'Alê Nardes', onde: 'Asa Norte; site alenardes.com.br' },
    ],
  },
  {
    categoria: 'Lojas, feiras e maternidades',
    ideia: 'Têm muitos seguidores locais. Ideia: oferecer uma palestra curta gratuita ("cuidar da cabeça também é preparar o enxoval") ou conteúdo para o perfil deles.',
    parceiros: [
      { arroba: 'feiradobebe_brasilia', nome: 'Feira do Bebê Brasília', tamanho: 'cerca de 83 mil', porque: 'Evento com gestantes de Brasília: pedir espaço para bate-papo.', onde: 'Brasília' },
      { arroba: 'babykidseciafabrica', nome: 'Feira do Bebê Babykids e Cia', tamanho: 'cerca de 78 mil', porque: 'Loja de enxoval com unidade em Brasília.', onde: 'Brasília, Goiânia e Uberlândia' },
      { arroba: 'maternidadebrasilia', nome: 'Maternidade Brasília', tamanho: 'cerca de 50 mil', porque: 'Pode ter curso ou grupo de gestantes: oferecer palestra.', onde: 'Brasília' },
    ],
  },
]

/** Hashtags para achar mais perfis locais (pesquisar na lupa do Instagram). */
export const BUSCAS_PARA_ACHAR_MAIS = ['#doulabrasilia', '#gestantesdebrasilia', '#maesdebrasilia', '#partohumanizadobrasilia', '#newbornbrasilia', '#puerperio', '#maternidadereal']

export type Modelo = { titulo: string; texto: string }

/** Mensagens de primeira abordagem (direct ou WhatsApp). Trocar [nome] e [algo do perfil]. */
export const MENSAGENS_PARCEIROS: Modelo[] = [
  {
    titulo: 'Para doula',
    texto:
      'Oi, [nome]! Tudo bem? Sou a Érika Dias, psicóloga perinatal aqui em Brasília (CRP 01/31768). Acompanho seu trabalho e gostei muito de [algo do perfil]. Atendo gestantes e puérperas no consultório, online e em atendimento domiciliar, e acho que nossos trabalhos se completam. Topa um café ou uma chamada de 20 minutos para a gente se conhecer? Penso em trocar experiências, quem sabe fazer um Reels ou uma live juntas sobre o que a doula faz e o que a psicóloga faz. Sem compromisso!',
  },
  {
    titulo: 'Para consultora de amamentação',
    texto:
      'Oi, [nome]! Sou a Érika Dias, psicóloga perinatal em Brasília (CRP 01/31768). Vejo que muitas mães chegam até você com a amamentação difícil e a cabeça cansada, e é esse o momento que eu acompanho. Que tal a gente se conhecer? Tenho uma ideia de conteúdo juntas: "quando amamentar dói e a cabeça pesa", cada uma falando da sua parte. Fico feliz em também ter seu contato para indicar às mães que eu atendo.',
  },
  {
    titulo: 'Para fotógrafa de gestante ou newborn',
    texto:
      'Oi, [nome]! Que trabalho lindo o seu, especialmente [algo do perfil]. Sou a Érika Dias, psicóloga perinatal em Brasília (CRP 01/31768). Você entra na casa das famílias logo depois do nascimento, e eu cuido do lado emocional desse mesmo momento. Topa fazer um post em parceria (Collab)? Você escolhe uma foto que já tem autorização para divulgar e eu escrevo um texto curto sobre o puerpério. Os dois perfis aparecem juntos.',
  },
  {
    titulo: 'Para fisioterapeuta pélvica',
    texto:
      'Oi, [nome]! Sou a Érika Dias, psicóloga perinatal em Brasília (CRP 01/31768). Atendemos as mesmas mulheres no mesmo momento: gestação e pós-parto. Gostaria de te conhecer e trocar contatos para indicação mútua. Também posso deixar um material educativo sobre saúde emocional na gestação para a sua sala de espera, se fizer sentido para você.',
  },
  {
    titulo: 'Para loja, feira ou maternidade',
    texto:
      'Olá! Sou a Érika Dias, psicóloga perinatal em Brasília (CRP 01/31768). Gostaria de oferecer, sem custo, um bate-papo de 30 minutos para gestantes sobre "preparar a cabeça para a chegada do bebê" (ou um conteúdo para o perfil de vocês). Com quem posso conversar sobre isso?',
  },
  {
    titulo: 'Para colega psicóloga (live)',
    texto:
      'Oi, [nome]! Sou a Érika Dias, psicóloga perinatal em Brasília (CRP 01/31768). Admiro seu conteúdo, principalmente [algo do perfil]. Topa fazer uma live juntas sobre [tema, ex.: luto perinatal ou volta ao trabalho]? Acho que somaria para o público das duas.',
  },
]

/** O que dizer e o que nunca dizer na abordagem (CFP). */
export const REGRAS_PARCERIA = [
  'Nunca oferecer nem aceitar dinheiro, comissão ou desconto por indicação (o Código de Ética do Psicólogo proíbe).',
  'Sem preço na conversa pública; valores só em conversa direta com a paciente.',
  'Nenhum dado de paciente, nem para "dar exemplo".',
  'Se não responder em 7 dias, mandar um lembrete curto uma vez só. Depois, seguir interagindo nos posts sem insistir.',
  'Anotar quem foi abordado e a resposta na atividade "Contatar os primeiros 5 obstetras ou doulas" (menu Atividades).',
]

export type GrupoComentario = { situacao: string; exemplos: string[] }

/** Comentários prontos: ponto de partida. Sempre ajustar ao post (citar algo dele). */
export const COMENTARIOS: GrupoComentario[] = [
  {
    situacao: 'Mãe desabafando sobre o puerpério (cansaço, choro, solidão)',
    exemplos: [
      'Obrigada por falar disso com tanta verdade. O puerpério pede muito de quem acabou de parir, e cansaço não é falta de amor. 🤍',
      'Quantas mães vão ler isso e se sentir menos sozinhas hoje. Cuidar de quem cuida também é cuidar do bebê.',
    ],
  },
  {
    situacao: 'Post de doula ou de equipe de parto',
    exemplos: [
      'Que lindo ver o cuidado com a mulher além do parto. Emoção e corpo caminham juntos. 👏',
      'Concordo muito com o ponto sobre [citar]. A gestante que se sente ouvida chega ao parto mais segura.',
    ],
  },
  {
    situacao: 'Foto de newborn ou de gestante',
    exemplos: [
      'Que registro delicado. Esses primeiros dias passam tão rápido e mexem tanto com a família toda. 🤍',
      'A luz dessa foto conta uma história inteira. Parabéns pelo olhar!',
    ],
  },
  {
    situacao: 'Post informativo de colega psicóloga',
    exemplos: [
      'Conteúdo muito necessário. Acrescento que [complemento curto e técnico], porque muitas mães não sabem disso.',
      'Que bom ver esse tema ganhando espaço. Saúde mental materna precisa ser conversa de todo dia.',
    ],
  },
  {
    situacao: 'Amamentação difícil',
    exemplos: [
      'Amamentar pode ser bonito e também doer, no corpo e na cabeça. As duas coisas podem ser verdade ao mesmo tempo.',
      'Que importante falar que pedir ajuda na amamentação não é fracasso. 🤍',
    ],
  },
  {
    situacao: 'Perda gestacional ou luto perinatal',
    exemplos: [
      'Sinto muito. Essa perda é real e merece ser vivida com cuidado e respeito. 🤍',
      'Obrigada por dar nome a uma dor que tanta gente vive em silêncio.',
    ],
  },
  {
    situacao: 'Post bem-humorado sobre maternidade real',
    exemplos: ['Rindo para não chorar e chorando de rir 😂 Toda mãe já viveu isso.', 'A parte do [citar] me representou demais 😅'],
  },
]

/** O que fazer e o que nunca fazer nos comentários (CFP e bom senso). */
export const REGRAS_COMENTARIOS = [
  'Comentar como pessoa, não como anúncio: nada de "me chama no direct", "agende sua sessão" ou link.',
  'Nunca avaliar nem diagnosticar alguém pelo comentário ("isso parece depressão"). Nada de atendimento em comentário.',
  'Se alguém pedir ajuda num comentário, responder com acolhimento curto e indicar procurar um profissional. Em risco: CVV 188 ou SAMU 192.',
  'Citar algo específico do post: comentário genérico ("lindo!") não gera curiosidade sobre o perfil.',
  'Em posts de luto ou temas delicados: só acolher, sem emoji alegre e sem falar de si.',
  'Não copiar o mesmo comentário em vários perfis no mesmo dia: o Instagram pode tratar como spam.',
]

/** Rotina curta para fazer todo dia e toda semana. */
export const ROTINA = {
  diaria: [
    '15 minutos por dia, de preferência no mesmo horário.',
    'Comentar em 5 posts (2 de Brasília, 2 de maternidade nacional, 1 de parceira).',
    'Responder 3 stories de perfis locais (reação ou frase curta).',
    'Responder todos os comentários e directs do próprio perfil no mesmo dia.',
  ],
  semanal: [
    '2 a 3 Reels (veja o calendário abaixo). Reels vão só para a aba Reels, para não quebrar o mosaico da grade.',
    'Stories nas terças e quintas: caixinha de perguntas ("O que ninguém te contou sobre a gestação?"), enquete, bastidor.',
    'Uma nova parceira abordada por semana (mensagens prontas abaixo).',
    'Os carrosséis da grade (seg, qua, sex) terminam com "Salve para reler" ou "Envie para uma gestante": salvamento e compartilhamento valem mais que curtida.',
  ],
  mensal: [
    'Impulsionar o Reels que foi melhor no mês: R$ 10 a 20 por dia, 3 a 5 dias, público mulheres 24 a 40 anos, Brasília + 30 km.',
    'Uma live ou um post em Collab com uma parceira.',
    'Olhar o painel do Instagram: quais posts trouxeram mais "não seguidores" e mais salvamentos. Repetir o formato.',
  ],
}

/** Dicas para o Instagram mostrar os Reels a quem ainda não segue. */
export const DICAS_REELS = [
  'Os 3 primeiros segundos decidem tudo: começar pelo gancho escrito na tela, sem "oi, gente".',
  'Legenda escrita no vídeo (muita gente assiste sem som). O app Edits faz automático.',
  'Na hora de postar, se aparecer a opção "Reels de teste", usar: o Instagram mostra primeiro só para quem não segue.',
  'Na legenda: primeira linha com as palavras que as mães buscam (puerpério, gestação, pós-parto, Brasília) e de 3 a 5 hashtags.',
  'Marcar a localização "Brasília" em todo Reels.',
  'Usar áudio em alta (ícone de seta ↗ na biblioteca de músicas) baixinho, por trás da voz.',
  'Nome do perfil (o campo "Nome", que a busca lê): "Érika Dias | Psicóloga Perinatal Brasília".',
  'Toda legenda termina com a assinatura: ' + ASSINATURA_IG + '.',
]

/** Link do perfil no Instagram. */
export const linkInstagram = (arroba: string) => `https://www.instagram.com/${arroba}/`
