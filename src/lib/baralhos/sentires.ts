import { montarNaipe } from './montar'
import type { Baralho } from './tipos'

// Baralho para adultos "Sentires": os mesmos 9 naipes do infantil, sem
// personagens (só o símbolo e a cor de cada emoção). Perguntas reflexivas,
// sinais no corpo, necessidades por trás da emoção e práticas de regulação.

const P = 'sa'

export const SENTIRES: Baralho = {
  id: 'sentires',
  nome: 'Sentires',
  subtitulo: 'Baralho das emoções para adultos',
  publico: 'ADULTOS',
  idade: 'adolescentes e adultos',
  comoUsar: [
    'Abra a sessão pedindo que a pessoa escolha o naipe que mais combina com a semana dela.',
    'As cartas "Pergunta" funcionam bem sorteadas; as de "Situação" ajudam quando é difícil falar de si.',
    'Cartas "No corpo" ajudam a nomear sinais físicos antes de nomear a emoção.',
    'Cartas "O que ajuda" e "Praticar" podem virar combinado para a semana.',
    'Toda emoção tem uma função: a ideia é entender o recado, não eliminar o sentimento.',
    'O baralho é um apoio para a conversa: não é instrumento de avaliação nem diagnóstico.',
  ],
  naipes: [
    montarNaipe(P, 'alegria', {
      conhecer: 'Alegria sinaliza o que nos nutre: vínculos, conquistas, prazer, sentido. Ela convida a repetir e a compartilhar.',
      conversas: [
        { texto: 'Qual foi o momento mais leve da sua última semana?', extras: ['O que tornou esse momento possível?', 'Você conseguiu aproveitar ou passou rápido?'] },
        { texto: 'Você se permite sentir alegria sem culpa?', extras: ['O que costuma interromper seus momentos bons?'] },
      ],
      situacao: { texto: 'Uma boa notícia chega num dia cheio de tarefas. Você para para comemorar ou segue no automático?', extras: ['Com quem você gostaria de dividir?'] },
      corpo: { texto: 'Peito aberto, respiração solta, rosto relaxado, energia para se mover.', extras: ['Quando foi a última vez que você sentiu isso no corpo?'] },
      ajuda: { texto: 'Notar e nomear os bons momentos, registrá-los e dividi-los com alguém aumenta a duração da alegria.', extras: ['O que você pode incluir na rotina que te faz bem?'] },
      brincar: { texto: 'Três coisas boas: por 7 dias, anote à noite três coisas boas do dia e o que você fez para que acontecessem.' },
    }),
    montarNaipe(P, 'tristeza', {
      conhecer: 'Tristeza surge diante de perdas, frustrações e saudade. Desacelera o corpo e pede acolhimento e tempo para elaborar.',
      conversas: [
        { texto: 'O que você tem perdido ou deixado para trás nos últimos tempos?', extras: ['Houve espaço para sentir essa perda?'] },
        { texto: 'Como você costuma lidar com a própria tristeza: mostra, esconde ou se ocupa?', extras: ['De onde vem esse jeito?'] },
      ],
      situacao: { texto: 'Todos esperam que você esteja feliz (um aniversário, um bebê que chegou, uma promoção), mas você se sente triste.', extras: ['O que você diria a alguém nessa situação?'] },
      corpo: { texto: 'Peso no peito, olhos marejados, cansaço, vontade de recolher-se, pouca energia.', extras: ['Esses sinais têm durado mais de duas semanas?'] },
      ajuda: { texto: 'Permitir o choro, falar com alguém de confiança, descansar e manter pequenas rotinas de cuidado. Tristeza que não passa merece atenção profissional.' },
      brincar: { texto: 'Carta para o que foi perdido: escreva sem censura uma carta para o que você perdeu (pessoa, fase, plano, versão de si). Não precisa enviar.' },
    }),
    montarNaipe(P, 'raiva', {
      conhecer: 'Raiva aparece quando um limite é ultrapassado ou algo parece injusto. Ela mobiliza energia para se proteger e reivindicar.',
      conversas: [
        { texto: 'Que situações costumam acender a sua raiva?', extras: ['Qual limite seu estava sendo cruzado?'] },
        { texto: 'Você expressa a raiva, engole ou explode depois?', extras: ['O que aprendeu sobre raiva na sua família?'] },
      ],
      situacao: { texto: 'Você divide as tarefas da casa e percebe, de novo, que ficou com a maior parte.', extras: ['O que você sente? O que gostaria de dizer?'] },
      corpo: { texto: 'Calor no rosto, mandíbula travada, punhos fechados, voz mais alta, respiração curta.', extras: ['Qual é o seu primeiro sinal, antes de explodir?'] },
      ajuda: { texto: 'Pausar antes de responder, descarregar no corpo (caminhar, apertar algo) e, depois, falar do limite em primeira pessoa: "eu me sinto... quando...".' },
      brincar: { texto: 'Mapa do limite: complete "Eu me irrito quando ___, porque para mim é importante ___. Eu preciso ___". Ensaie a frase em voz alta.' },
    }),
    montarNaipe(P, 'medo', {
      conhecer: 'Medo prepara o corpo para lidar com ameaças. É protetor, mas pode crescer diante de perigos imaginados ou antigos.',
      conversas: [
        { texto: 'Do que você tem medo hoje que não tinha alguns anos atrás?', extras: ['O que mudou na sua vida?'] },
        { texto: 'Que decisão você tem adiado por medo?', extras: ['Qual é o pior cenário? E o mais provável?'] },
      ],
      situacao: { texto: 'Você precisa fazer algo novo e importante (uma conversa difícil, um exame, voltar ao trabalho) amanhã cedo.', extras: ['O que te deixaria mais segura(o)?'] },
      corpo: { texto: 'Coração acelerado, frio na barriga, músculos tensos, vontade de fugir ou de travar.', extras: ['Seu corpo luta, foge ou congela?'] },
      ajuda: { texto: 'Separar perigo real de perigo imaginado, buscar informação confiável, pedir companhia e se aproximar aos poucos do que assusta.' },
      brincar: { texto: 'Escada do medo: liste 5 passos, do mais fácil ao mais difícil, para encarar um medo. Escolha o primeiro degrau para esta semana.' },
    }),
    montarNaipe(P, 'nojo', {
      conhecer: 'Nojo protege do que pode contaminar ou fazer mal, seja comida, ambientes ou atitudes. Ajuda a afastar e a dizer "não".',
      conversas: [
        { texto: 'Que atitudes de outras pessoas provocam em você uma sensação de repulsa?', extras: ['Que valor seu elas ferem?'] },
        { texto: 'Existe algo em você mesma(o) de que você sente aversão?', extras: ['De onde vem esse olhar tão duro?'] },
      ],
      situacao: { texto: 'Alguém conta uma piada que você acha ofensiva e todos riem.', extras: ['Você se afasta, fala algo ou finge rir?'] },
      corpo: { texto: 'Náusea, nariz franzido, boca contraída, vontade de virar o rosto ou de se afastar.', extras: ['Isso já aconteceu sem uma razão física?'] },
      ajuda: { texto: 'Reconhecer o valor que foi ferido, colocar distância quando necessário e diferenciar o que é perigoso do que é só diferente.' },
      brincar: { texto: 'Valores por trás do "eca": liste 3 coisas que te causam repulsa e, ao lado de cada uma, o valor que ela fere.' },
    }),
    montarNaipe(P, 'ansiedade', {
      conhecer: 'Ansiedade antecipa o futuro para nos preparar. Em excesso, transforma possibilidades em ameaças e acelera corpo e pensamento.',
      conversas: [
        { texto: 'Qual preocupação mais tem ocupado sua cabeça?', extras: ['Quanto dela depende de você?', 'O que você faria se ela se confirmasse?'] },
        { texto: 'Em que momentos do dia a ansiedade aparece mais?', extras: ['O que vem antes dela?'] },
      ],
      situacao: { texto: 'Você manda uma mensagem importante e a pessoa visualiza e não responde.', extras: ['Que histórias sua mente cria? Quais são fatos?'] },
      corpo: { texto: 'Aperto no peito, respiração curta, coração acelerado, tensão nos ombros, insônia, inquietação.', extras: ['Onde a ansiedade mora no seu corpo?'] },
      ajuda: { texto: 'Respiração com expiração mais longa que a inspiração, voltar ao presente pelos sentidos e separar "o que controlo" de "o que não controlo".' },
      brincar: { texto: '5-4-3-2-1: nomeie 5 coisas que vê, 4 que toca, 3 que ouve, 2 cheiros e 1 sabor. Repare como fica o corpo depois.' },
    }),
    montarNaipe(P, 'inveja', {
      conhecer: 'Inveja surge ao comparar e desejar o que o outro tem. Desconfortável, ela aponta para desejos e necessidades nossos.',
      conversas: [
        { texto: 'De quem você sente inveja, mesmo que um pouco?', extras: ['O que exatamente essa pessoa tem que você deseja?'] },
        { texto: 'As redes sociais aumentam suas comparações?', extras: ['Como você se sente depois de rolar o feed?'] },
      ],
      situacao: { texto: 'Uma amiga conta, feliz, que conseguiu exatamente aquilo que você vem tentando há tempos.', extras: ['O que você sente primeiro? E depois?'] },
      corpo: { texto: 'Aperto no estômago, peito fechado, inquietação, vontade de desmerecer ou de se afastar.', extras: ['O que você faz quando sente isso?'] },
      ajuda: { texto: 'Trocar "por que ela e não eu?" por "o que isso me mostra que eu quero?". Reduzir comparações e reconhecer o próprio caminho.' },
      brincar: { texto: 'Da inveja ao desejo: escreva o que você invejou recentemente e transforme em um pequeno passo concreto em direção ao que deseja.' },
    }),
    montarNaipe(P, 'tedio', {
      conhecer: 'Tédio aparece quando nada parece interessante ou com sentido. Pode sinalizar falta de estímulo, de propósito ou cansaço.',
      conversas: [
        { texto: 'O que perdeu a graça para você ultimamente?', extras: ['Você sente falta de algo que te animava?'] },
        { texto: 'O tédio, para você, é falta do que fazer ou falta de sentido no que faz?', extras: ['O que te traria mais sentido?'] },
      ],
      situacao: { texto: 'Num domingo livre, você passa horas no celular e termina o dia com a sensação de que não viveu nada.', extras: ['O que você gostaria de ter feito?'] },
      corpo: { texto: 'Corpo mole, sonolência, inquietação sem rumo, busca de estímulos rápidos (telas, comida).', extras: ['O tédio pode estar disfarçando cansaço ou tristeza?'] },
      ajuda: { texto: 'Fazer algo com as mãos, aprender algo novo, mudar de ambiente e ligar as tarefas a um propósito maior.' },
      brincar: { texto: 'Lista do interesse: escreva 10 coisas que você já gostou de fazer ou sempre teve curiosidade. Escolha uma para fazer em até 7 dias.' },
    }),
    montarNaipe(P, 'vergonha', {
      conhecer: 'Vergonha surge ao sentir-se exposta(o) ou avaliada(o). Regula a convivência, mas pode virar a sensação de "eu sou inadequada(o)".',
      conversas: [
        { texto: 'Do que você tem vergonha de falar, mesmo aqui?', extras: ['O que você imagina que eu pensaria?'] },
        { texto: 'Que voz interna aparece quando você erra?', extras: ['De quem essa voz lembra?'] },
      ],
      situacao: { texto: 'Você percebe que cometeu um erro numa reunião (ou numa conversa em família) e todos perceberam.', extras: ['O que você diria a uma amiga que passou por isso?'] },
      corpo: { texto: 'Rosto quente, olhar para baixo, ombros encolhidos, vontade de sumir ou de se esconder.', extras: ['O que seu corpo faz para se proteger do olhar dos outros?'] },
      ajuda: { texto: 'Falar sobre o que envergonha com alguém de confiança, lembrar que errar é humano e tratar-se com a gentileza que daria a outra pessoa.' },
      brincar: { texto: 'Carta de autocompaixão: escreva para você mesma(o), como escreveria para uma pessoa querida, sobre algo de que sente vergonha.' },
    }),
  ],
  coringas: [
    { id: 'sa-coringa-1', tipo: 'CONVERSA', texto: 'Emoções misturadas: que duas emoções você tem sentido ao mesmo tempo ultimamente?', extras: ['Qual delas costuma ganhar espaço?'] },
    { id: 'sa-coringa-2', tipo: 'CONVERSA', texto: 'Qual emoção foi mais proibida ou desvalorizada na sua família?', extras: ['Como isso aparece hoje na sua vida?'] },
    { id: 'sa-coringa-3', tipo: 'BRINCAR', texto: 'Escolha uma emoção do baralho e escreva o recado que ela está tentando te dar nesta fase da vida.' },
  ],
}
