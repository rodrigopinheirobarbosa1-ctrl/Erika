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
    'O baralho é um apoio para a conversa: não é teste nem diagnóstico.',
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
        ajuda: { texto: 'Alegria fica maior quando a gente divide. Contar, desenhar ou dar um abraço ajuda a guardar o momento.', extras: ['Com quem você gosta de dividir uma alegria?'] },
        brincar: { texto: 'Pote da alegria: desenhe 3 coisas que te deixam feliz. Em casa, vá colocando num pote papeizinhos com coisas boas do dia.' },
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
          { texto: 'Conte de uma vez em que você ficou triste.', extras: ['O que aconteceu?', 'Alguém percebeu que você estava triste?'] },
          { texto: 'Do que ou de quem você sente saudade?', extras: ['O que você mais lembra?', 'O que você faz quando a saudade aperta?'] },
        ],
        situacao: { texto: 'E se o seu melhor amigo mudasse para outra cidade? Como você ia se sentir?', extras: ['O que poderia ajudar?'] },
        corpo: { texto: 'Quando estou triste, o corpo fica pesado, dá vontade de chorar e de ficar quietinho.', extras: ['Onde a tristeza pesa em você?', 'Chorar é proibido? (Não é!)'] },
        ajuda: { texto: 'Chorar, ganhar um abraço, contar para alguém de confiança e ficar perto de quem gosta da gente ajudam a tristeza a passar.', extras: ['Quem é a pessoa que te consola?'] },
        brincar: { texto: 'Faça uma nuvem de papel e escreva ou desenhe nas gotinhas o que te deixa triste. Depois, desenhe o que pode fazer o sol aparecer.' },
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
        conhecer: 'Eu esquento quando algo parece injusto ou quando alguém passa do limite. Eu sou a Raiva e dou força para dizer "não!".',
        conversas: [
          { texto: 'O que te deixa com muita raiva?', extras: ['O que você faz quando fica bravo?', 'E depois, como você fica?'] },
          { texto: 'Lembra de uma vez em que você achou algo muito injusto?', extras: ['O que você queria que tivesse acontecido?'] },
        ],
        situacao: { texto: 'E se alguém pegasse o seu brinquedo sem pedir e quebrasse? O que você ia sentir e fazer?', extras: ['Tem um jeito de mostrar a raiva sem machucar ninguém?'] },
        corpo: { texto: 'Quando estou com raiva, o rosto esquenta, as mãos apertam, o coração bate forte e a voz fica alta.', extras: ['Qual parte do seu corpo esquenta primeiro?'] },
        ajuda: { texto: 'Parar, respirar fundo, apertar uma almofada, pisar forte no chão e depois falar o que aconteceu ajudam a raiva a esfriar.', extras: ['Qual destes você quer treinar?'] },
        brincar: { texto: 'Termômetro da raiva: pinte de 0 a 10 o tamanho da sua raiva em 3 situações. Depois combinem o que fazer quando passar do 5.' },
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
          { texto: 'Do que você tem medo?', extras: ['Desde quando?', 'O que você faz quando sente esse medo?'] },
          { texto: 'Quem faz você se sentir seguro?', extras: ['Onde você se sente protegido?', 'O que essa pessoa faz que ajuda?'] },
        ],
        situacao: { texto: 'E se acabasse a luz de noite e a casa ficasse escura? O que você ia sentir?', extras: ['O que poderia te ajudar a ficar mais tranquilo?'] },
        corpo: { texto: 'Quando tenho medo, o coração dispara, a barriga gela, as pernas tremem ou dá vontade de sair correndo.', extras: ['Como o medo aparece no seu corpo?'] },
        ajuda: { texto: 'Respirar devagar, segurar a mão de alguém, acender uma luz e falar do medo em voz alta deixam ele menor.', extras: ['Qual é a sua "coragem" preferida?'] },
        brincar: { texto: 'Desenhe o seu medo bem pequenininho e depois dê a ele um chapéu engraçado. O que muda quando ele fica engraçado?' },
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
          { texto: 'Já fizeram algo com você que te deu um "nojo por dentro", tipo uma brincadeira chata?', extras: ['Como você reagiu?'] },
        ],
        situacao: { texto: 'E se no lanche viesse uma comida que você nunca provou e com cheiro estranho? O que você faria?', extras: ['Dá para provar só um pedacinho?'] },
        corpo: { texto: 'Quando sinto nojo, torço o nariz, faço careta, a barriga embrulha e dá vontade de me afastar.', extras: ['Mostre a sua careta de nojo!'] },
        ajuda: { texto: 'Dá para dizer "não, obrigado" com educação, se afastar do que incomoda e, quando quiser, experimentar devagar.', extras: ['Como dizer "não gosto" sem ofender ninguém?'] },
        brincar: { texto: 'Caixa dos sentidos: de olhos fechados, toque e cheire coisas (algodão, folha, massinha). Conte o que é gostoso e o que é "eca".' },
      },
      {
        nome: 'Azedinho',
        quem: 'um limãozinho que faz careta para o que não gosta',
        fala: 'Eu sou o Azedinho! Quando algo é "eca", eu torço o nariz.',
      },
    ),
    montarNaipe(
      P,
      'ansiedade',
      {
        conhecer: 'Eu fico pensando no que vai acontecer e tento deixar tudo pronto. Eu sou a Ansiedade. Quando eu cresço demais, tudo acelera!',
        conversas: [
          { texto: 'Tem alguma coisa que vai acontecer e fica na sua cabeça o tempo todo?', extras: ['O que você imagina que vai acontecer?', 'E o que pode acontecer de bom?'] },
          { texto: 'Você fica preocupado antes de prova, apresentação ou de ir a um lugar novo?', extras: ['O que passa na sua cabeça?'] },
        ],
        situacao: { texto: 'E se amanhã fosse o primeiro dia numa escola nova? Como você ia dormir hoje?', extras: ['O que poderia te ajudar a se preparar?'] },
        corpo: { texto: 'Quando fico ansioso, o coração acelera, a barriga dá frio, as mãos suam e fica difícil dormir.', extras: ['Seu corpo já ficou assim? Quando?'] },
        ajuda: { texto: 'Respirar como quem cheira uma flor e assopra uma vela, pensar no agora e conversar sobre o que preocupa ajudam a desacelerar.', extras: ['Vamos fazer 5 respirações de flor e vela?'] },
        brincar: { texto: 'Caixinha das preocupações: escreva ou desenhe cada preocupação num papel e guarde na caixa. Combinem uma hora do dia para abrir e conversar.' },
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
          { texto: 'O que você admira em alguém que você conhece?', extras: ['Dá para aprender isso também?'] },
        ],
        situacao: { texto: 'E se o seu irmão ou colega ganhasse o presente que você queria? O que você ia sentir?', extras: ['O que você poderia fazer com esse sentimento?'] },
        corpo: { texto: 'Quando sinto inveja, o peito aperta, a cara fecha e dá vontade de ficar olhando para o que o outro tem.', extras: ['Onde você sente isso?'] },
        ajuda: { texto: 'Dizer "eu também queria", lembrar das coisas boas que você tem e pensar num jeito de conseguir o que quer ajudam.', extras: ['Fale 3 coisas boas que você tem ou sabe fazer.'] },
        brincar: { texto: 'Espelho das qualidades: em frente ao espelho (ou num desenho de você), diga 3 coisas que você faz bem. Depois, 1 coisa que quer aprender.' },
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
          { texto: 'Quando você fica entediado?', extras: ['O que você faz quando nada tem graça?'] },
          { texto: 'Se você pudesse inventar uma brincadeira nova agora, como ela seria?', extras: ['Do que você ia precisar?'] },
        ],
        situacao: { texto: 'E se chovesse o fim de semana inteiro e não desse para sair de casa? O que você ia fazer?', extras: ['Dá para brincar sem tela?'] },
        corpo: { texto: 'Quando estou entediado, o corpo fica mole, eu bocejo, me espreguiço e fico olhando para o nada.', extras: ['Mostre como você fica quando está entediado!'] },
        ajuda: { texto: 'Inventar, desenhar, mexer o corpo, ajudar alguém em casa ou olhar as coisas de um jeito diferente espantam o tédio.', extras: ['Qual é a sua ideia anti-tédio?'] },
        brincar: { texto: 'Lista do "quando der tédio": juntos, façam uma lista de 5 brincadeiras sem tela para usar no próximo dia de tédio.' },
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
        conhecer: 'Eu apareço quando parece que todo mundo está olhando ou quando a gente erra na frente dos outros. Eu sou a Vergonha.',
        conversas: [
          { texto: 'Lembra de uma vez em que você ficou com vergonha?', extras: ['O que aconteceu?', 'O que você fez?'] },
          { texto: 'Tem alguma coisa que você deixa de fazer por vergonha?', extras: ['O que poderia te ajudar a tentar?'] },
        ],
        situacao: { texto: 'E se você tropeçasse no pátio da escola na frente de todo mundo? O que ia sentir e fazer?', extras: ['Isso já aconteceu com algum adulto que você conhece?'] },
        corpo: { texto: 'Quando sinto vergonha, a bochecha esquenta e fica vermelha, eu olho para baixo e dá vontade de me esconder.', extras: ['Como a vergonha aparece em você?'] },
        ajuda: { texto: 'Lembrar que todo mundo erra, rir junto, respirar e falar com alguém de confiança ajudam a vergonha a diminuir.', extras: ['Quem você conhece que já errou e ficou tudo bem?'] },
        brincar: { texto: 'Desafio da coragem pequena: escolha uma coisa bem pequena que dá vergonha (como falar alto o seu nome) e treine aqui, em segurança.' },
      },
      {
        nome: 'Casquinha',
        quem: 'uma tartaruguinha que se esconde no casco quando fica com vergonha',
        fala: 'Eu sou a Casquinha. Quando fico com vergonha, eu me escondo no casco.',
      },
    ),
  ],
  coringas: [
    { id: 'ps-coringa-1', tipo: 'CONVERSA', texto: 'Mistura de sentimentos: já sentiu duas emoções ao mesmo tempo? Escolha os dois personagens e conte.', extras: ['Qual era maior?'] },
    { id: 'ps-coringa-2', tipo: 'BRINCAR', texto: 'Como estou hoje: escolha o personagem que mais combina com você agora e mostre com o corpo como ele está.' },
    { id: 'ps-coringa-3', tipo: 'BRINCAR', texto: 'Invente um personagem novo para um sentimento que não está no baralho. Qual o nome dele e como ele é?' },
  ],
}
