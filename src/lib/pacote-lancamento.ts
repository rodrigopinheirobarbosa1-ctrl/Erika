// Pacote de lançamento do Instagram (documento "Entrega Site e Instagram - Erika
// Dias", dez/2026): textos, datas e o lugar de cada imagem do .zip que acompanha o
// documento. As IMAGENS não ficam no repositório (que é público): a tela
// /sistema/instagram/importar lê o .zip no navegador e envia cada arquivo ao post
// certo. Os 9 posts reaproveitam os ids do plano (plano90-ig1..9, na ordem nova).

export type PostPacote = {
  id: string
  atividade: string
  data: string
  ordem: number
  titulo: string
  formato: 'FEED' | 'CARROSSEL' | 'STORIES'
  legenda: string | null
  observacao: string
  /** Caminhos dentro do .zip (sem a pasta de cima), na ordem do carrossel. */
  arquivos: string[]
}

const ASSINATURA = 'Toda arte já sai assinada no rodapé (Érika Dias | Psicóloga | CRP 01/31768): não recortar nem editar a imagem.'

export const POSTS_PACOTE: PostPacote[] = [
  {
    id: 'plano90-ig1',
    atividade: 'plano90-post1',
    data: '2026-12-12',
    ordem: 1,
    titulo: "Post 1 — Apresentação",
    formato: 'FEED',
    legenda: "Olá, eu sou a Érika Dias. Psicóloga, CRP 01/31768.\n\nSou esposa, mãe e madrasta. Viver a maternidade em mais de uma forma é o que me trouxe até a parentalidade como campo de trabalho — e o que me faz acreditar, sem idealização, que não existe um jeito certo de ser mãe.\n\nComo psicóloga, dedico minha atenção à saúde emocional da mulher na gestação, no puerpério e na maternidade. Acompanho também pais e famílias, porque essa travessia não se faz sozinha.\n\nAqui você vai encontrar conteúdo sobre o ciclo gravídico-puerperal, sobre a maternidade real — a que ninguém posta — e sobre quando vale procurar ajuda.\n\nAtendo em Brasília, no consultório, online e em atendimento domiciliar.\n\nSe esse espaço faz sentido para você, me chama.\n\n#psicologiaperinatal #psicologa #brasilia #puerperio #maternidade",
    observacao: `${"Primeiro post do perfil: a apresentação e a razão de o perfil existir. Antes dele, o perfil precisa estar arrumado (categoria, bio, link e os 5 destaques)."}\n\n${ASSINATURA}`,
    arquivos: ["02-instagram-posts/01-apresentacao.png"],
  },
  {
    id: 'plano90-ig2',
    atividade: 'plano90-post2',
    data: '2026-12-14',
    ordem: 2,
    titulo: "Post 2 — Atendimento domiciliar",
    formato: 'FEED',
    legenda: "No puerpério, sair de casa com um recém-nascido é difícil. Amamentação, sono picado, corpo em recuperação, visitas — e ainda a expectativa de dar conta de tudo.\n\nÉ exatamente aí que o cuidado emocional faz mais falta. E é exatamente aí que ele costuma ser adiado.\n\nO atendimento domiciliar existe para isso: a psicóloga vai até a sua casa, na sua rotina e no seu tempo. Mesmo sigilo do consultório, mesma profissional — você não precisa trocar de terapeuta quando a fase muda.\n\nAtendo gestantes, puérperas e famílias em Brasília, no consultório, online ou na sua casa.\n\nÉrika Dias | Psicóloga | CRP 01/31768\n\n#puerperio #posparto #psicologiaperinatal #brasilia #maternidadereal",
    observacao: `${"O diferencial do consultório, publicado cedo de propósito."}\n\n${ASSINATURA}`,
    arquivos: ["02-instagram-posts/03-atendimento-domiciliar.png"],
  },
  {
    id: 'plano90-ig3',
    atividade: 'plano90-post3',
    data: '2026-12-15',
    ordem: 3,
    titulo: "Post 3 — Maternidade real",
    formato: 'FEED',
    legenda: "Não existe uma única maneira de ser mãe.\n\nE a família real quase nunca é a que a gente imaginou — nem a que aparece no feed.\n\nTem mãe que amamentou por dois anos e mãe que não conseguiu. Tem mãe que pariu e mãe que adotou. Tem madrasta que cria e mãe que não estava pronta. Tem mulher que sentiu amor na primeira olhada e mulher que precisou de meses para sentir.\n\nNada disso é falha. É vida real.\n\nSe você está grávida, vivendo o puerpério ou construindo a sua forma de maternar, esse espaço também é seu.\n\nÉrika Dias | Psicóloga | CRP 01/31768\n\nAtendimento em Brasília — consultório, online e domiciliar.\n\n#maternidadereal #psicologiaperinatal #puerperio #parentalidade",
    observacao: `${"Post de identificação: é o que mais rende compartilhamento."}\n\n${ASSINATURA}`,
    arquivos: ["02-instagram-posts/06-maternidade-real.png"],
  },
  {
    id: 'plano90-ig4',
    atividade: 'plano90-post4',
    data: '2026-12-16',
    ordem: 4,
    titulo: "Post 4 — Carrossel: o que é psicologia perinatal",
    formato: 'CARROSSEL',
    legenda: "\"Psicologia perinatal\" ainda é um termo que pouca gente conhece — e muita gente precisa.\n\nÉ o cuidado psicológico de um ciclo inteiro: do desejo de engravidar ao primeiro ano de vida do bebê. Não começa na gravidez e não termina no parto.\n\nArraste para entender o recorte, para quem é e quando procurar.\n\nSe você está tentando engravidar, grávida, no puerpério, ou vivendo o luto de uma perda gestacional, esse cuidado existe para você.\n\nAtendo em Brasília — consultório, online e atendimento domiciliar.\n\nÉrika Dias | Psicóloga | CRP 01/31768\n\n#psicologiaperinatal #saudementalmaterna #puerperio #gestacao #brasilia",
    observacao: `${"Carrossel de 4 slides: subir na ordem (1 a 4). A legenda vale para o carrossel inteiro."}\n\n${ASSINATURA}`,
    arquivos: ["03-instagram-carrossel-perinatal/slide-1.png", "03-instagram-carrossel-perinatal/slide-2.png", "03-instagram-carrossel-perinatal/slide-3.png", "03-instagram-carrossel-perinatal/slide-4.png"],
  },
  {
    id: 'plano90-ig5',
    atividade: 'plano90-post5',
    data: '2026-12-17',
    ordem: 5,
    titulo: "Post 5 — Pré-natal psicológico",
    formato: 'FEED',
    legenda: "Assim como existe o pré-natal com o obstetra, existe o acompanhamento psicológico da gestação.\n\nA diferença é o que se olha. O obstetra acompanha o corpo e o bebê. O pré-natal psicológico olha para o que não cabe na consulta de rotina: o medo do parto, a expectativa sobre o bebê que não bate com a realidade, a relação com o próprio corpo, a ansiedade que não deixa dormir.\n\nNão é preciso ter um diagnóstico para começar. É um espaço preventivo — e, quando já existe algo apertando, de intervenção.\n\nAtendo em Brasília — consultório, online e domiciliar.\n\nÉrika Dias | Psicóloga | CRP 01/31768\n\n#gestacao #prenatal #psicologiaperinatal #saudementalmaterna #brasilia",
    observacao: `${"Conteúdo educativo que explica um serviço concreto."}\n\n${ASSINATURA}`,
    arquivos: ["02-instagram-posts/04-prenatal-psicologico.png"],
  },
  {
    id: 'plano90-ig6',
    atividade: 'plano90-post6',
    data: '2026-12-18',
    ordem: 6,
    titulo: "Post 6 — Carrossel: rede de apoio",
    formato: 'CARROSSEL',
    legenda: "Rede de apoio boa não é a que dá conselho. É a que assume tarefa.\n\nQuem acabou de ter um filho recebe, por dia, mais opiniões do que consegue processar. O que falta não é informação — é alguém que lave a louça, segure o bebê por uma hora e feche a porta para visita.\n\nArraste para ver o que ajuda de fato e quando vale procurar ajuda profissional.\n\nSe você é pai, avó ou amigo de alguém no puerpério, esse post é para você. E se você é quem está vivendo isso, mande para quem precisa ler.\n\nÉrika Dias | Psicóloga | CRP 01/31768\n\nAtendimento em Brasília — consultório, online e domiciliar.\n\n#rededeapoio #puerperio #posparto #psicologiaperinatal #brasilia",
    observacao: `${"Carrossel de 4 slides: subir na ordem (1 a 4). A legenda vale para o carrossel inteiro."}\n\n${ASSINATURA}`,
    arquivos: ["04-instagram-carrossel-rede/slide-1.png", "04-instagram-carrossel-rede/slide-2.png", "04-instagram-carrossel-rede/slide-3.png", "04-instagram-carrossel-rede/slide-4.png"],
  },
  {
    id: 'plano90-ig7',
    atividade: 'plano90-post7',
    data: '2026-12-21',
    ordem: 7,
    titulo: "Post 7 — Ansiedade na gravidez",
    formato: 'FEED',
    legenda: "Sentir medo e insegurança na gestação é comum. O corpo muda, a vida muda, e a cabeça tenta acompanhar.\n\nMas existe diferença entre a preocupação esperada e a ansiedade que passa a atrapalhar o dia. Alguns sinais merecem atenção:\n• sono ruim na maior parte das noites\n• pensamentos que não param\n• medo constante de que algo dê errado\n• isolamento ou irritação fora do habitual\n\nGravidez não é sinônimo de sofrimento obrigatório. Se você se reconhece em algum desses pontos, vale conversar com um profissional — e isso não é exagero nem fraqueza.\n\nNão substitui atendimento de urgência. Em crise, ligue 188 (CVV) ou 192 (SAMU).\n\nÉrika Dias | Psicóloga | CRP 01/31768\n\n#gestacao #ansiedade #saudementalmaterna #psicologiaperinatal #brasilia",
    observacao: `${"Post de sintoma: porta de entrada para quem se reconhece nos sinais."}\n\n${ASSINATURA}`,
    arquivos: ["02-instagram-posts/05-ansiedade-na-gravidez.png"],
  },
  {
    id: 'plano90-ig8',
    atividade: 'plano90-post8',
    data: '2026-12-22',
    ordem: 8,
    titulo: "Post 8 — Luto perinatal",
    formato: 'FEED',
    legenda: "Existe uma perda que muita gente ao redor não reconhece como perda.\n\nO luto perinatal acontece antes, durante ou logo depois do nascimento. E quem passa por ele costuma ouvir que é melhor não falar, que vai passar, que ainda dá tempo de ter outro filho.\n\nNada disso acolhe.\n\nO luto precisa de lugar, de tempo e de escuta. Não tem prazo certo, não segue etapas e não se resolve com uma frase de consolo.\n\nSe você viveu uma perda gestacional, um aborto ou a morte de um bebê, e sente que não pode falar sobre isso com ninguém, esse cuidado existe para você também.\n\nAtendo em Brasília — consultório, online e domiciliar.\n\nÉrika Dias | Psicóloga | CRP 01/31768\n\n#lutoperinatal #saudementalmaterna #psicologiaperinatal #brasilia",
    observacao: `${"Post delicado: não usar imagem de bebê nem tom de superação, e responder os comentários com cuidado."}\n\n${ASSINATURA}`,
    arquivos: ["02-instagram-posts/07-luto-perinatal.png"],
  },
  {
    id: 'plano90-ig9',
    atividade: 'plano90-post9',
    data: '2026-12-23',
    ordem: 9,
    titulo: "Post 9 — Como agendar",
    formato: 'FEED',
    legenda: "O primeiro contato é uma conversa, sem compromisso.\n\nVocê conta o que está vivendo e eu explico como o acompanhamento funciona. Depois combinamos horário, formato e frequência — no seu tempo.\n\nAtendo em três formatos, com a mesma profissional:\n• consultório em Brasília/DF\n• online, por videochamada, com o mesmo sigilo\n• atendimento domiciliar, na sua casa, quando sair ainda é difícil\n\nO link para agendar está na bio. Se preferir, me chama no direct — respondo pessoalmente.\n\nÉrika Dias | Psicóloga | CRP 01/31768\n\n#psicologiaperinatal #psicologa #brasilia #puerperio #gestacao",
    observacao: `${"Fecha o lançamento: todo o conteúdo anterior aponta para cá. Conferir se o link da bio leva ao site."}\n\n${ASSINATURA}`,
    arquivos: ["02-instagram-posts/09-como-agendar.png"],
  },
  {
    id: 'plano90-ig-destaque1',
    atividade: 'plano90-a07',
    data: '2026-12-09',
    ordem: 1,
    titulo: "Destaque 1 — Método",
    formato: 'STORIES',
    legenda: null,
    observacao: "Como ela trabalha. Vem primeiro porque responde à dúvida que trava o primeiro contato: “como é, na prática?”." + '\n\n' + "Destaque “Método” (o 1º de 5 — criar na ordem Método → Domiciliar → Dúvidas → Sobre → Rede).\n1. Postar os slides 1 a 4 como stories, nessa ordem (a imagem 1 é a capa: não postar).\n2. Perfil → “+ Novo” destaque → escolher os 4 stories → nome “Método”.\n3. Editar capa → escolher a capa (imagem 1). O texto já fica dentro do círculo.",
    arquivos: ["05-instagram-destaques/01-metodo/capa.png", "05-instagram-destaques/01-metodo/slide-1.png", "05-instagram-destaques/01-metodo/slide-2.png", "05-instagram-destaques/01-metodo/slide-3.png", "05-instagram-destaques/01-metodo/slide-4.png"],
  },
  {
    id: 'plano90-ig-destaque2',
    atividade: 'plano90-a08',
    data: '2026-12-10',
    ordem: 2,
    titulo: "Destaque 2 — Domiciliar",
    formato: 'STORIES',
    legenda: null,
    observacao: "O destaque estratégico: o diferencial do consultório." + '\n\n' + "Destaque “Domiciliar” (o 2º de 5 — criar na ordem Método → Domiciliar → Dúvidas → Sobre → Rede).\n1. Postar os slides 1 a 4 como stories, nessa ordem (a imagem 1 é a capa: não postar).\n2. Perfil → “+ Novo” destaque → escolher os 4 stories → nome “Domiciliar”.\n3. Editar capa → escolher a capa (imagem 1). O texto já fica dentro do círculo.",
    arquivos: ["05-instagram-destaques/02-domiciliar/capa.png", "05-instagram-destaques/02-domiciliar/slide-1.png", "05-instagram-destaques/02-domiciliar/slide-2.png", "05-instagram-destaques/02-domiciliar/slide-3.png", "05-instagram-destaques/02-domiciliar/slide-4.png"],
  },
  {
    id: 'plano90-ig-destaque3',
    atividade: 'plano90-a09',
    data: '2026-12-10',
    ordem: 3,
    titulo: "Destaque 3 — Dúvidas",
    formato: 'STORIES',
    legenda: null,
    observacao: "Responde às perguntas que viram desistência antes do primeiro contato." + '\n\n' + "Destaque “Dúvidas” (o 3º de 5 — criar na ordem Método → Domiciliar → Dúvidas → Sobre → Rede).\n1. Postar os slides 1 a 4 como stories, nessa ordem (a imagem 1 é a capa: não postar).\n2. Perfil → “+ Novo” destaque → escolher os 4 stories → nome “Dúvidas”.\n3. Editar capa → escolher a capa (imagem 1). O texto já fica dentro do círculo.",
    arquivos: ["05-instagram-destaques/03-duvidas/capa.png", "05-instagram-destaques/03-duvidas/slide-1.png", "05-instagram-destaques/03-duvidas/slide-2.png", "05-instagram-destaques/03-duvidas/slide-3.png", "05-instagram-destaques/03-duvidas/slide-4.png"],
  },
  {
    id: 'plano90-ig-destaque4',
    atividade: 'plano90-a10',
    data: '2026-12-11',
    ordem: 4,
    titulo: "Destaque 4 — Sobre",
    formato: 'STORIES',
    legenda: null,
    observacao: "Quem cuida: rosto e credencial do perfil." + '\n\n' + "Destaque “Sobre” (o 4º de 5 — criar na ordem Método → Domiciliar → Dúvidas → Sobre → Rede).\n1. Postar os slides 1 a 4 como stories, nessa ordem (a imagem 1 é a capa: não postar).\n2. Perfil → “+ Novo” destaque → escolher os 4 stories → nome “Sobre”.\n3. Editar capa → escolher a capa (imagem 1). O texto já fica dentro do círculo.",
    arquivos: ["05-instagram-destaques/04-sobre/capa.png", "05-instagram-destaques/04-sobre/slide-1.png", "05-instagram-destaques/04-sobre/slide-2.png", "05-instagram-destaques/04-sobre/slide-3.png", "05-instagram-destaques/04-sobre/slide-4.png"],
  },
  {
    id: 'plano90-ig-destaque5',
    atividade: 'plano90-a11',
    data: '2026-12-11',
    ordem: 5,
    titulo: "Destaque 5 — Rede",
    formato: 'STORIES',
    legenda: null,
    observacao: "Fala com pai, avós e amigos — quem costuma indicar." + '\n\n' + "Destaque “Rede” (o 5º de 5 — criar na ordem Método → Domiciliar → Dúvidas → Sobre → Rede).\n1. Postar os slides 1 a 4 como stories, nessa ordem (a imagem 1 é a capa: não postar).\n2. Perfil → “+ Novo” destaque → escolher os 4 stories → nome “Rede”.\n3. Editar capa → escolher a capa (imagem 1). O texto já fica dentro do círculo.",
    arquivos: ["05-instagram-destaques/05-rede/capa.png", "05-instagram-destaques/05-rede/slide-1.png", "05-instagram-destaques/05-rede/slide-2.png", "05-instagram-destaques/05-rede/slide-3.png", "05-instagram-destaques/05-rede/slide-4.png"],
  },
]
