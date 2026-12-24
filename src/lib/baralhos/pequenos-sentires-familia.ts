import { PEQUENOS_SENTIRES } from './pequenos-sentires'
import type { Baralho, GuiaPais, TipoCarta } from './tipos'

// "Pequenos Sentires em família": versão do baralho infantil para os pais
// usarem em casa. Textos aprovados pela Érika em 24/12/2026; a caixa segue
// como rascunho (nada vai para a gráfica ainda).
// 48 cartas: 36 da criança (4 por emoção, tiradas do Pequenos Sentires) +
// 12 cartas-guia para os pais. Não tem coringas nem as cartas-guia da
// psicóloga, que ficam só na versão profissional.

/** Quais cartas de cada naipe entram (a Érika pode trocar aqui). */
const ESCOLHA: { tipo: TipoCarta; ordem: number }[] = [
  { tipo: 'CONHECER', ordem: 1 },
  { tipo: 'CONVERSA', ordem: 1 }, // a 1ª das duas cartas "Vamos conversar"
  { tipo: 'AJUDA', ordem: 1 },
  { tipo: 'BRINCAR', ordem: 1 },
]

export const AVISO_FAMILIA =
  'Estas cartas ajudam a conversar sobre emoções em casa. Não é teste nem diagnóstico e não substitui acompanhamento psicológico.'

const GUIAS_PAIS: Omit<GuiaPais, 'id'>[] = [
  {
    titulo: 'Depois da escola',
    situacao: '"Como foi?" quase sempre vira "foi bem".',
    perguntas: ['Qual foi a melhor parte do dia? E a mais chata?', 'O que você fez no recreio?', 'Qual personagem combina com o seu dia?'],
    dica: 'Espere a criança comer e descansar um pouco. Conte primeiro uma coisa do seu dia.',
  },
  {
    titulo: 'Na hora de dormir',
    situacao: 'A conversa costuma sair quando a luz apaga.',
    perguntas: ['Teve alguma hora em que você ficou triste ou com medo?', 'O que aconteceu hoje que você quer lembrar?', 'O que ia deixar o dia de amanhã mais legal?'],
    dica: 'Deixe a criança escolher a carta antes de apagar a luz. Nada de sermão, e termine com uma coisa boa do dia.',
  },
  {
    titulo: 'Depois de uma birra',
    situacao: 'Primeiro acalmar, depois conversar.',
    perguntas: ['Qual personagem apareceu bem grande naquela hora?', 'Em que parte do corpo você sentiu?', 'Da próxima vez, o que pode ajudar antes de explodir?'],
    dica: 'Espere todo mundo se acalmar, inclusive você. Fale do que aconteceu ("você jogou o brinquedo"), não de como ela é ("você é terrível").',
  },
  {
    titulo: 'Briga com irmão ou amigo',
    situacao: 'Cada um tem a sua versão.',
    perguntas: ['Conte para mim: o que aconteceu?', 'O que você acha que o outro sentiu?', 'O que pode ajudar a resolver isso?'],
    dica: 'Cuide primeiro de quem se machucou. Depois, escute um de cada vez, sem decidir na hora quem tem razão. Se é sempre a mesma criança que sai machucada ou com medo, peça ajuda.',
  },
  {
    titulo: 'Medo',
    situacao: 'Do escuro, de ir à escola, de ficar sozinho.',
    perguntas: ['Esse medo é pequeno, médio ou grande?', 'O que deixa você mais seguro?', 'O que podemos fazer juntos para o medo diminuir?'],
    dica: 'Diga "eu entendo, estou aqui", e não "isso é bobagem". Não force, mas vá tentando aos poucos, junto com ela. Se o medo é da escola, descubra se aconteceu algo lá.',
  },
  {
    titulo: 'Ciúme ou inveja',
    situacao: 'Inveja é querer o que o outro tem. Ciúme é medo de perder o carinho de alguém.',
    perguntas: ['O que você queria ter ou fazer também?', 'Teve uma hora em que você se sentiu deixado de lado?', 'Do que você gosta em você?'],
    dica: 'No ciúme, separe um tempinho só com essa criança. Na inveja, acolha a vontade sem dar bronca.',
  },
  {
    titulo: 'Errou ou passou vergonha',
    situacao: 'Nota ruim, tropeço, erro na frente dos outros.',
    perguntas: ['O que aconteceu?', 'Você já viu um adulto errar assim?', 'O que ia te ajudar na próxima vez?'],
    dica: 'Conte de um erro seu e de como você saiu dele.',
  },
  {
    titulo: 'Mudanças na família',
    situacao: 'Casa nova, escola nova, irmão que chega, pais que se separam.',
    perguntas: ['O que mudou para você?', 'Do que você sente falta?', 'Tem alguma coisa que te preocupa e ninguém perguntou?'],
    dica: 'Explique com palavras simples o que muda e o que continua igual, quantas vezes ela perguntar. Numa separação, diga que a culpa não é dela.',
  },
  {
    titulo: 'Quando alguém ou um bichinho morre',
    situacao: 'A criança também sente o luto, do jeito dela.',
    perguntas: ['Qual é a lembrança mais gostosa de vocês juntos?', 'O que você sente quando lembra?', 'Como a gente pode guardar essa lembrança?'],
    dica: 'Use palavras verdadeiras, como "morreu", e não "dormiu". Pode chorar junto.',
  },
  {
    titulo: 'Fim da tela e tédio',
    situacao: 'Desligar a tela costuma virar briga.',
    perguntas: ['Como você se sente quando a tela desliga?', 'Do que você brincaria se não tivesse tela hoje?', 'Vamos montar a nossa lista do "quando der tédio"?'],
    dica: 'Avise antes que o tempo vai acabar e combine o que vem depois.',
  },
  {
    titulo: 'Quando a criança não quer falar',
    situacao: 'Às vezes a resposta é só silêncio.',
    perguntas: ['Quer me mostrar com a carta em vez de falar?', 'Prefere desenhar como foi o dia?', 'Essa emoção está pequena, média ou grande agora?'],
    dica: 'Tudo bem não falar. Diga "quando quiser, eu escuto" e, quando ela vier, pare o que está fazendo.',
  },
  {
    titulo: 'Quando procurar uma psicóloga',
    situacao: 'Alguns sinais pedem ajuda de fora.',
    perguntas: [
      'O sono, a comida ou o humor mudaram e não voltaram ao normal depois de algumas semanas?',
      'Ela passou a evitar a escola, os amigos ou coisas de que gostava?',
      'Ela fala em se machucar ou em não querer viver?',
    ],
    dica: 'Se algum desses sinais aparecer, procure uma psicóloga ou o pediatra. Se ela falar em se machucar ou em não querer viver, não a deixe sozinha. Tire do alcance remédios, armas e produtos perigosos e vá no mesmo dia a uma UPA ou pronto-socorro (SAMU 192). O CVV (188) é para conversar.',
  },
]

export const PEQUENOS_SENTIRES_FAMILIA: Baralho = {
  id: 'pequenos-sentires-familia',
  nome: 'Pequenos Sentires em família',
  nomeCurto: 'Em família',
  subtitulo: 'Para conversar sobre emoções em casa',
  publico: 'CRIANCAS',
  idade: '4 a 10 anos',
  familia: true,
  rascunho: true,
  comoUsar: [
    'Espalhe os 9 personagens e deixe a criança escolher um.',
    'Pergunte do personagem ("o que deixou a Garoa triste?") antes de perguntar da criança.',
    'Não existe resposta certa. Ela pode pular qualquer carta.',
    'Leia a carta junto com quem ainda não lê.',
    'Antes de perguntar mais, mostre que entendeu: "faz sentido sentir isso".',
    'As cartas para os pais trazem perguntas para situações do dia a dia (escola, hora de dormir, birra, briga, luto).',
    AVISO_FAMILIA,
  ],
  seContarAlgoSerio: [
    'Se ela contar que alguém a machucou ou tocou nela de um jeito ruim, escute sem interromper e sem pedir detalhes. Não prometa segredo.',
    'Diga: "Eu acredito em você. A culpa não é sua."',
    'Deixe a criança longe de quem a machucou e não vá tirar satisfação.',
    'Procure o Conselho Tutelar ou ligue para o Disque 100. Em perigo agora, ligue 190.',
    'Se houve violência sexual, leve a um hospital o quanto antes, em até 72 horas.',
  ],
  naipes: PEQUENOS_SENTIRES.naipes.map((n) => ({
    ...n,
    cartas: ESCOLHA.map(({ tipo, ordem }, i) => {
      const c = n.cartas.filter((x) => x.tipo === tipo)[ordem - 1]
      return { ...c, id: `psf-${n.emocao}-${i + 1}` }
    }),
  })),
  coringas: [],
  guiasPais: GUIAS_PAIS.map((g, i) => ({ ...g, id: `psf-pais-${i + 1}` })),
}
