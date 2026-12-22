import { PEQUENOS_SENTIRES } from './pequenos-sentires'
import type { Baralho, GuiaPais, TipoCarta } from './tipos'

// "Pequenos Sentires em família": versão do baralho infantil para os pais
// usarem em casa. RASCUNHO para a Érika revisar (nada vai para a gráfica).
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
  'Este baralho ajuda a conversar sobre emoções em casa. Não é teste nem diagnóstico e não substitui acompanhamento psicológico.'

const GUIAS_PAIS: Omit<GuiaPais, 'id'>[] = [
  {
    titulo: 'Depois da escola',
    situacao: '"Como foi?" quase sempre vira "foi bem".',
    perguntas: ['Qual foi a melhor parte do dia? E a mais chata?', 'Com quem você brincou no recreio?', 'Se o seu dia fosse uma emoção do baralho, qual seria?'],
    dica: 'Pergunte no carro ou no lanche, não assim que ele chega. Conte primeiro uma coisa do seu dia.',
  },
  {
    titulo: 'Na hora de dormir',
    situacao: 'A conversa costuma sair quando a luz apaga.',
    perguntas: ['O que você quer guardar de hoje?', 'Teve alguma hora que o coração apertou?', 'O que deixaria o amanhã mais gostoso?'],
    dica: 'Deixe a criança escolher uma carta. Nada de sermão nessa hora.',
  },
  {
    titulo: 'Depois de uma birra',
    situacao: 'Primeiro acalmar, depois conversar.',
    perguntas: ['Que emoção ficou grande demais?', 'Onde ela apareceu no seu corpo?', 'Da próxima vez, o que pode ajudar antes de explodir?'],
    dica: 'Espere todo mundo se acalmar, inclusive você. Fale do que aconteceu, não de quem a criança é.',
  },
  {
    titulo: 'Briga com irmão ou amigo',
    situacao: 'Cada um tem a sua versão.',
    perguntas: ['O que aconteceu, do seu jeito?', 'O que você acha que o outro sentiu?', 'Como vocês podem fazer as pazes?'],
    dica: 'Escute os dois lados sem decidir na hora quem tem razão.',
  },
  {
    titulo: 'Medo',
    situacao: 'Do escuro, de ir à escola, de ficar sozinho.',
    perguntas: ['Se o medo tivesse um tamanho, ele seria grande ou pequeno?', 'O que deixa você mais seguro?', 'O que podemos fazer juntos para o medo diminuir?'],
    dica: 'Não diga "isso é bobagem". Diga "eu entendo, estou aqui".',
  },
  {
    titulo: 'Ciúme ou inveja',
    situacao: 'Do irmão, de um amigo, de um brinquedo.',
    perguntas: ['O que você queria ter ou fazer também?', 'Teve uma hora que você se sentiu deixado de lado?', 'Do que você gosta em você?'],
    dica: 'Separe um tempinho só com essa criança nos dias seguintes.',
  },
  {
    titulo: 'Errou ou passou vergonha',
    situacao: 'Nota ruim, tropeço, erro na frente dos outros.',
    perguntas: ['O que aconteceu?', 'Você já viu um adulto errar assim?', 'O que você aprendeu com isso?'],
    dica: 'Conte de um erro seu e de como você saiu dele.',
  },
  {
    titulo: 'Mudanças na família',
    situacao: 'Casa nova, escola nova, irmão que chega, pais que se separam.',
    perguntas: ['O que mudou para você?', 'Do que você sente falta?', 'Tem alguma coisa que te preocupa e ninguém perguntou?'],
    dica: 'Explique o que vai acontecer com palavras simples e repita quantas vezes ela perguntar.',
  },
  {
    titulo: 'Quando alguém ou um bichinho morre',
    situacao: 'A criança também sente o luto, do jeito dela.',
    perguntas: ['O que você lembra de bom dele?', 'O que você sente quando pensa nele?', 'Como a gente pode guardar essa lembrança?'],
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
    perguntas: ['Quer me mostrar com a carta em vez de falar?', 'Prefere desenhar como foi o dia?', 'De 0 a 10, quanto essa emoção está grande agora?'],
    dica: 'Tudo bem não falar. Diga que você está disponível depois e cumpra.',
  },
  {
    titulo: 'Quando procurar uma psicóloga',
    situacao: 'Alguns sinais pedem ajuda de fora.',
    perguntas: [
      'O sono, a comida ou o humor mudaram e não voltaram ao normal depois de algumas semanas?',
      'Ela passou a evitar a escola, os amigos ou coisas de que gostava?',
      'Ela fala em se machucar ou em não querer viver?',
    ],
    dica: 'Se algum desses sinais aparecer, procure uma psicóloga ou o pediatra. Se ela falar em se machucar, busque ajuda no mesmo dia (CVV 188 ou SAMU 192).',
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
    'Deixe a criança escolher o personagem que mais combina com o dia dela.',
    'Leia a carta junto com quem ainda não lê. Não existe resposta certa.',
    'Antes de perguntar mais, mostre que entendeu: "faz sentido sentir isso".',
    'As cartas para os pais trazem perguntas para situações do dia a dia (escola, hora de dormir, birra, briga, luto).',
    AVISO_FAMILIA,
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
