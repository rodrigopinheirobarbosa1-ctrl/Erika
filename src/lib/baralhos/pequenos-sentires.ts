import { montarNaipe } from './montar'
import type { Baralho } from './tipos'

// Baralho infantil "Pequenos Sentires": 9 naipes (um por emoção), cada um
// com um personagem ORIGINAL (bichinho ou coisa da natureza), 7 cartas por
// naipe + coringas. Linguagem para crianças de 4 a 10 anos (a psicóloga lê
// junto com as menores).

const P = 'ps'

export const PEQUENOS_SENTIRES: Baralho = {
  id: 'pequenos-sentires',
  nome: 'Pequenos Sentires',
  subtitulo: 'Baralho das emoções para crianças',
  publico: 'CRIANCAS',
  idade: '4 a 10 anos',
  comoUsar: [
    'Comece pelas cartas "Quem sou eu": a criança escolhe o personagem que mais combina com o dia dela.',
    'Deixe a criança sortear ou escolher a carta. Leia junto com quem ainda não lê.',
    'Não existe resposta certa. Valide o que ela disser ("faz sentido sentir isso") antes de perguntar mais.',
    'Use as perguntinhas de baixo só se a conversa precisar de um empurrão.',
    'As cartas "Vamos brincar" podem virar tarefa para fazer em casa com a família.',
    'Esta caixa é um apoio para a conversa: não é teste nem diagnóstico.',
  ],
  naipes: [
    montarNaipe(
      P,
      'alegria',
      {
        conhecer: 'Eu acendo quando algo bom acontece: um abraço, uma brincadeira, um dia de sol. Eu sou a Alegria!',
        conversas: [
          { texto: 'O que deixou você feliz hoje ou nesta semana?', extras: ['Quem estava com você?', 'O que você fez quando ficou feliz?'] },
          { texto: 'Qual é a brincadeira que mais te deixa alegre?', extras: ['Com quem você gosta de brincar disso?', 'Dá para brincar disso aqui agora?'] },
        ],
        situacao: { texto: 'E se a sua turma ganhasse um passeio surpresa? O que você ia sentir?', extras: ['Para quem você ia contar primeiro?'] },
        corpo: { texto: 'Quando estou alegre, meu corpo fica leve, dá vontade de pular, rir e abraçar.', extras: ['Onde a alegria aparece no seu corpo?', 'Mostre a cara da alegria!'] },
        ajuda: { texto: 'A alegria cresce quando a gente conta para alguém. Quando acontecer uma coisa boa, conte, desenhe ou abrace alguém.', extras: ['Para quem você gosta de contar uma coisa boa?'] },
        brincar: { texto: 'Pote da alegria: desenhe 3 coisas que te deixam feliz e guarde num pote. Quando acontecer outra coisa boa, coloque mais um papel.' },
      },
      {
        nome: 'Faísca',
        quem: 'um vaga-lume que acende a luz quando algo bom acontece',
        fala: 'Oi! Eu sou o Faísca. Minha luz acende quando eu fico alegre!',
      },
    ),
    montarNaipe(
      P,
      'tristeza',
      {
        conhecer: 'Eu apareço quando a gente perde algo, sente saudade ou se magoa. Eu sou a Tristeza, e eu peço colo.',
        conversas: [
          { texto: 'Conte sobre um dia em que você ficou triste.', extras: ['O que aconteceu?', 'Alguém percebeu que você estava triste?'] },
          { texto: 'Você sente saudade de alguém ou de alguma coisa?', extras: ['Do que você mais lembra?', 'O que você faz quando a saudade fica grande?'] },
        ],
        situacao: { texto: 'E se o seu melhor amigo fosse morar em outra cidade? Como você ia se sentir?', extras: ['O que poderia ajudar?'] },
        corpo: { texto: 'Quando estou triste, o corpo fica pesado, dá vontade de chorar e de ficar quietinho.', extras: ['Em que parte do corpo você sente a tristeza?', 'Pode chorar? Pode, sim!'] },
        ajuda: { texto: 'Quando a tristeza vem, você pode chorar, pedir um abraço, contar para alguém de confiança ou ficar perto de quem você gosta.', extras: ['Com quem você gosta de ficar quando está triste?'] },
        brincar: { texto: 'Faça uma nuvem de papel com gotinhas. Em cada gotinha, desenhe ou escreva uma coisa que te deixa triste. Depois, desenhe um sol com o que te ajuda a melhorar.' },
      },
      {
        nome: 'Garoa',
        quem: 'uma nuvenzinha que chove de mansinho quando está triste',
        fala: 'Oi, eu sou a Garoa. Às vezes eu chovo um pouquinho, e tudo bem.',
      },
    ),
    montarNaipe(
      P,
      'raiva',
      {
        conhecer: 'Eu esquento quando acontece uma coisa injusta, quando alguém não para ou quando a gente quer muito uma coisa e não pode. Eu sou a Raiva e dou força para dizer "não!".',
        conversas: [
          { texto: 'O que te deixa com muita raiva?', extras: ['O que você faz quando fica bravo?', 'E depois, como você fica?'] },
          { texto: 'Lembra de um dia em que aconteceu uma coisa que não era justa?', extras: ['O que aconteceu?', 'Como você queria que fosse?'] },
        ],
        situacao: { texto: 'E se alguém pegasse o seu brinquedo sem pedir e quebrasse? O que você ia sentir?', extras: ['O que você ia fazer?', 'Como dá para mostrar a raiva sem machucar ninguém?'] },
        corpo: { texto: 'Quando estou com raiva, o rosto esquenta, as mãos apertam, o coração bate forte e a voz fica alta.', extras: ['Qual parte do seu corpo esquenta primeiro?'] },
        ajuda: { texto: 'Para a raiva esfriar, você pode parar, respirar fundo, beber água ou ir para um cantinho calmo. Depois, conte o que aconteceu.', extras: ['Qual dessas ideias você quer treinar agora?'] },
        brincar: { texto: 'Termômetro da raiva: desenhe um termômetro com 3 partes: pouca, média e muita raiva. Marque nele 3 coisas que te dão raiva. Depois, combine com um adulto o que fazer antes de chegar em muita.' },
      },
      {
        nome: 'Brasa',
        quem: 'um vulcãozinho que esquenta e solta fumaça quando fica bravo',
        fala: 'Eu sou o Brasa! Quando algo é injusto, eu esquento por dentro.',
      },
    ),
    montarNaipe(
      P,
      'medo',
      {
        conhecer: 'Eu deixo o corpo atento quando algo parece perigoso. Eu sou o Medo e quero te proteger.',
        conversas: [
          { texto: 'Do que você tem medo?', extras: ['Quando esse medo aparece?', 'O que você faz nessa hora?'] },
          { texto: 'Com quem você se sente seguro?', extras: ['O que essa pessoa faz que te ajuda?', 'Em que lugar você se sente seguro?'] },
        ],
        situacao: { texto: 'E se acabasse a luz de noite e a casa ficasse escura? O que você ia sentir?', extras: ['O que poderia te ajudar a ficar mais tranquilo?'] },
        corpo: { texto: 'Quando tenho medo, o coração dispara, a barriga gela, as pernas tremem ou dá vontade de sair correndo.', extras: ['Como o medo aparece no seu corpo?'] },
        ajuda: { texto: 'Para o medo ficar menor, você pode respirar devagar, segurar a mão de alguém, acender uma luz ou contar para alguém do que você tem medo.', extras: ['Qual dessas ideias te dá mais coragem?'] },
        brincar: { texto: 'Desenhe o seu medo. Se ele for de mentirinha, como um monstro, ponha nele um chapéu engraçado. Se for de verdade, desenhe do lado quem te ajuda.' },
      },
      {
        nome: 'Bolota',
        quem: 'um tatu-bola que se enrola quando fica com medo',
        fala: 'Eu sou o Bolota. Quando sinto medo, eu me enrolo bem quietinho.',
      },
    ),
    montarNaipe(
      P,
      'nojo',
      {
        conhecer: 'Eu torço o nariz para o que pode fazer mal: comida estragada, cheiro ruim, sujeira. Eu sou o Nojo e ajudo a dizer "isso não!".',
        conversas: [
          { texto: 'O que te dá nojo?', extras: ['Que cara você faz?', 'Tem alguma comida que você não suporta?'] },
          { texto: 'Alguém já fez uma coisa que te deu nojo e você queria que parasse?', extras: ['O que aconteceu?', 'Para quem você pode contar quando isso acontece?'] },
        ],
        situacao: { texto: 'E se no lanche viesse uma comida que você nunca provou? O que você ia fazer?', extras: ['Você ia cheirar, provar um pedacinho ou dizer "não quero"?'] },
        corpo: { texto: 'Quando sinto nojo, torço o nariz, faço careta, a barriga fica esquisita e dá vontade de sair de perto.', extras: ['Mostre a sua careta de nojo!'] },
        ajuda: { texto: 'Quando sentir nojo, você pode dizer "não quero" e sair de perto. Se for só uma comida nova, pode provar um pouquinho, se quiser.', extras: ['Vamos treinar um "não quero" bem firme?'] },
        brincar: { texto: 'Caixa dos sentidos: um adulto separa coisas como algodão, folha e massinha. De olhos fechados, toque e cheire, sem pôr na boca. Do que você gostou? O que é "eca"?' },
      },
      {
        nome: 'Azedinho',
        quem: 'um limãozinho que faz careta para o que acha ruim',
        fala: 'Eu sou o Azedinho! Quando algo é "eca", eu torço o nariz.',
      },
    ),
    montarNaipe(
      P,
      'ansiedade',
      {
        conhecer: 'Eu fico pensando no que vai acontecer e tento deixar tudo pronto. Eu sou a Ansiedade. Quando eu cresço demais, tudo acelera!',
        conversas: [
          { texto: 'Você fica pensando muito em alguma coisa que ainda vai acontecer?', extras: ['O que você acha que vai acontecer?', 'E o que pode acontecer de bom?'] },
          { texto: 'Você se preocupa antes de ir a um lugar novo, de se apresentar na escola ou de fazer uma prova?', extras: ['No que você fica pensando?'] },
        ],
        situacao: { texto: 'E se amanhã fosse o seu primeiro dia numa escola nova? O que você ia sentir hoje, na hora de dormir?', extras: ['O que ia te ajudar?'] },
        corpo: { texto: 'Quando sinto ansiedade, o coração acelera, dá um frio na barriga, as mãos suam e fica difícil dormir.', extras: ['Seu corpo já ficou assim? Quando?'] },
        ajuda: { texto: 'Para acalmar, puxe o ar como quem cheira uma flor e solte bem devagar, como quem apaga uma vela. Olhe em volta e diga 3 coisas que você vê. Depois, conte o que te preocupa.', extras: ['Vamos fazer 5 respirações de flor e vela?'] },
        brincar: { texto: 'Caixinha das preocupações: escreva ou desenhe cada preocupação num papel e guarde na caixa. Combine com um adulto uma hora do dia, longe da hora de dormir, para abrir e conversar.' },
      },
      {
        nome: 'Zunzum',
        quem: 'um beija-flor que bate as asas rapidinho quando fica preocupado',
        fala: 'Eu sou o Zunzum! Quando fico preocupado, minhas asas não param.',
      },
    ),
    montarNaipe(
      P,
      'inveja',
      {
        conhecer: 'Eu apareço quando a gente quer muito algo que outra pessoa tem. Eu sou a Inveja e mostro o que é importante para você.',
        conversas: [
          { texto: 'Já quis muito uma coisa que um amigo ou irmão tinha?', extras: ['O que era?', 'O que você sentiu por dentro?'] },
          { texto: 'Pense em alguém que você conhece. O que essa pessoa faz que você acha muito legal?', extras: ['Você quer aprender a fazer isso também?'] },
        ],
        situacao: { texto: 'E se um colega ou irmão ganhasse o presente que você queria? O que você ia sentir?', extras: ['O que ia te ajudar nessa hora?'] },
        corpo: { texto: 'Quando sinto inveja, o peito aperta, fico de cara fechada e não paro de olhar para o que o outro tem.', extras: ['Em que parte do corpo você sente isso?'] },
        ajuda: { texto: 'Quando a inveja vem, você pode dizer "eu também queria", contar para alguém como se sente e lembrar das coisas boas que você tem.', extras: ['Fale 3 coisas boas que você tem ou sabe fazer.'] },
        brincar: { texto: 'Espelho das qualidades: olhe no espelho ou desenhe você. Diga 3 coisas que você faz bem e 1 coisa que quer aprender.' },
      },
      {
        nome: 'Cami',
        quem: 'uma camaleoa que muda de cor querendo ser igual aos outros',
        fala: 'Eu sou a Cami. Às vezes eu mudo de cor querendo ser igual a você!',
      },
    ),
    montarNaipe(
      P,
      'tedio',
      {
        conhecer: 'Eu chego quando nada parece divertido e o tempo demora para passar. Eu sou o Tédio, mas posso virar ideia nova!',
        conversas: [
          { texto: 'Em que hora você costuma ficar com tédio?', extras: ['O que você faz nessa hora?'] },
          { texto: 'Se você pudesse inventar uma brincadeira nova agora, como ela seria?', extras: ['Do que você ia precisar?'] },
        ],
        situacao: { texto: 'E se chovesse o fim de semana inteiro e não desse para sair de casa? O que você ia fazer?', extras: ['Dá para brincar sem tela?'] },
        corpo: { texto: 'Quando estou com tédio, o corpo fica mole, eu bocejo, me espreguiço e fico olhando para o nada.', extras: ['Mostre como você fica quando está com tédio!'] },
        ajuda: { texto: 'Para o tédio virar uma ideia nova, você pode inventar uma brincadeira, desenhar, mexer o corpo ou ajudar alguém em casa.', extras: ['Qual é a sua ideia?'] },
        brincar: { texto: 'Lista do "quando der tédio": com um adulto, escreva ou desenhe 5 brincadeiras sem tela para usar no próximo dia de tédio.' },
      },
      {
        nome: 'Vagar',
        quem: 'um caracol que anda devagarinho quando nada tem graça',
        fala: 'Eu sou o Vagar... Quando nada tem graça, eu ando beeem devagar.',
      },
    ),
    montarNaipe(
      P,
      'vergonha',
      {
        conhecer: 'Eu apareço quando parece que todo mundo está olhando ou quando a gente erra na frente dos outros. Eu sou a Vergonha e fico menor quando alguém me entende.',
        conversas: [
          { texto: 'Lembra de um dia em que você ficou com vergonha?', extras: ['O que aconteceu?', 'O que você fez?'] },
          { texto: 'Tem alguma coisa que você queria fazer, mas não faz porque fica com vergonha?', extras: ['O que ia te ajudar a tentar?'] },
        ],
        situacao: { texto: 'E se você tropeçasse no pátio da escola, na frente de todo mundo? O que você ia sentir?', extras: ['O que você ia fazer?', 'Isso já aconteceu com algum adulto que você conhece?'] },
        corpo: { texto: 'Quando sinto vergonha, a bochecha esquenta, eu olho para baixo e dá vontade de me esconder.', extras: ['O que acontece no seu corpo quando você fica com vergonha?'] },
        ajuda: { texto: 'Para a vergonha diminuir, lembre que todo mundo sente vergonha às vezes, respire fundo e converse com alguém de confiança.', extras: ['Você conhece alguém que já ficou com vergonha e depois ficou tudo bem?'] },
        brincar: { texto: 'Desafio da coragem: escolha uma coisa pequena que te dá vergonha, como falar o seu nome bem alto, e treine com quem está do seu lado.' },
      },
      {
        nome: 'Casquinha',
        quem: 'uma tartaruguinha que se esconde no casco quando fica com vergonha',
        fala: 'Eu sou a Casquinha. Quando fico com vergonha, eu me escondo no casco.',
      },
    ),
  ],
  coringas: [
    { id: 'ps-coringa-1', tipo: 'CONVERSA', texto: 'Mistura de sentimentos: você já sentiu duas coisas ao mesmo tempo, como alegria e medo? Escolha os dois personagens e conte.', extras: ['Qual era maior?'] },
    { id: 'ps-coringa-2', tipo: 'BRINCAR', texto: 'Como estou hoje: escolha o personagem que mais combina com você agora e mostre com o corpo como ele está.' },
    { id: 'ps-coringa-3', tipo: 'BRINCAR', texto: 'Invente um personagem novo para um sentimento que não está nas cartas.', extras: ['Qual é o nome dele?', 'Como ele é?'] },
  ],
}
