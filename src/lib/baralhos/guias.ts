import type { IdEmocao } from './tipos'

// Guia de condução da conversa, para a PROFISSIONAL (não vai nas cartas).
// Pensado para quem tem dificuldade de se expressar: perguntas fáceis
// (sim/não, escolher entre opções), jeitos de responder sem palavras e
// perguntas para aprofundar quando a conversa engrenar.

export type GuiaNaipe = {
  /** Perguntas de resposta curta: sim/não, escolher entre duas opções. */
  faceis: string[]
  /** Responder sem falar: apontar, desenhar, escala, mostrar com o corpo. */
  semPalavras: string[]
  /** Quando a pessoa já está falando: perguntas para ir mais fundo. */
  aprofundar: string[]
}

export type GuiaBaralho = {
  /** Como começar com quem fala pouco. */
  comecar: string[]
  /** O que fazer quando a pessoa trava, chora ou diz "não sei". */
  quandoTrava: string[]
  porNaipe: Record<IdEmocao, GuiaNaipe>
}

export const GUIA_CRIANCAS: GuiaBaralho = {
  comecar: [
    'Comece brincando, sem perguntas: espalhe os personagens e deixe a criança mexer neles.',
    'Fale do personagem, não da criança: "O que será que deixa o Brasa bravo?" é mais fácil que "o que te deixa bravo?".',
    'Ofereça escolhas em vez de perguntas abertas: "foi mais assim ou mais assim?".',
    'Sente ao lado, não de frente; desenhar ou montar algo enquanto conversa diminui a pressão.',
    'Valide qualquer resposta, até "não sei": "tudo bem não saber, a gente descobre junto".',
  ],
  quandoTrava: [
    'Diga em voz alta o que observa, sem cobrar: "parece que essa pergunta ficou difícil".',
    'Troque a fala por ação: apontar o personagem, pintar, mostrar com o corpo ou com a massinha.',
    'Use o "faz de conta": "se o Bolota estivesse no seu lugar, o que ele sentiria?".',
    'Responda você primeiro, com um exemplo simples seu ou inventado, para dar o modelo.',
    'Ofereça a carta-coringa "Como estou hoje" ou volte para um naipe mais leve (Alegria, Tédio).',
    'Se chorar: pare as perguntas, acolha ("pode chorar, eu fico aqui") e só retome se ela quiser.',
    'Combine uma "carta de passe": a criança pode pular a carta sem explicar. Saber que pode sair dá segurança para ficar.',
    'Termine sempre com algo leve ou com o que ajuda, nunca no auge de um sentimento difícil.',
  ],
  porNaipe: {
    alegria: {
      faceis: ['Hoje foi um dia mais feliz ou mais chato?', 'Você gosta mais de brincar sozinho ou com alguém?', 'Tem alguém em casa que te faz rir? Sim ou não?'],
      semPalavras: ['Aponte no Faísca o tamanho da luz da sua alegria hoje: apagada, média ou bem acesa.', 'Desenhe o lugar onde você mais fica feliz.'],
      aprofundar: ['O que acontece com a sua alegria quando alguém briga em casa?', 'Tem alguma coisa boa que você queria que acontecesse mais?', 'Quando você está feliz, alguém percebe?'],
    },
    tristeza: {
      faceis: ['Você ficou triste esta semana? Sim ou não?', 'Foi uma tristeza pequena ou grande?', 'Foi em casa ou na escola?'],
      semPalavras: ['Mostre com as mãos o tamanho da tristeza (pequena, média, enorme).', 'Quantas gotinhas a Garoa está chovendo hoje? Desenhe.'],
      aprofundar: ['Quando você fica triste, o que você queria que os adultos fizessem?', 'Tem alguma tristeza que você guarda e não conta para ninguém?', 'O que você acha que deixa a tristeza ir embora?'],
    },
    raiva: {
      faceis: ['Você ficou bravo hoje? Sim ou não?', 'Foi com um adulto ou com outra criança?', 'Depois da raiva, você ficou melhor ou pior?'],
      semPalavras: ['Pinte no termômetro de 0 a 10 o tamanho da raiva.', 'Mostre com o corpo como o Brasa fica quando explode.'],
      aprofundar: ['O que acontece com você em casa quando fica com raiva?', 'Alguém já ficou com muita raiva de você? Como foi?', 'O que você gostaria de dizer quando fica bravo e não consegue?'],
    },
    medo: {
      faceis: ['Tem alguma coisa que te dá medo? Sim ou não?', 'O medo aparece mais de dia ou de noite?', 'Você conta para alguém quando tem medo?'],
      semPalavras: ['Aponte o quanto o Bolota está enrolado: só um pouquinho ou bem fechado.', 'Desenhe o medo do tamanho que ele é para você.'],
      aprofundar: ['O que você imagina que vai acontecer quando sente esse medo?', 'Quem te ajuda quando o medo aparece?', 'Tem algum medo que você acha que os adultos não entendem?'],
    },
    nojo: {
      faceis: ['Tem comida que você não gosta nem um pouco?', 'Você prefere cheiro de bolo ou de flor?', 'Alguém já fez uma brincadeira que você achou nojenta?'],
      semPalavras: ['Faça a careta do Azedinho para coisas que eu vou falar (brócolis, lama, banho, chiclete no chão).', 'Separe figuras em "gosto" e "eca".'],
      aprofundar: ['Já fizeram você comer ou tocar algo que você não queria?', 'Tem alguma coisa que as pessoas fazem que você acha errada?', 'Como você diz "não" quando algo te incomoda?'],
    },
    ansiedade: {
      faceis: ['Tem alguma coisa te preocupando? Sim ou não?', 'É coisa da escola ou de casa?', 'Você dorme bem ou demora para dormir?'],
      semPalavras: ['Mostre com as mãos a velocidade das asas do Zunzum hoje: devagar ou rapidinho.', 'Desenhe as preocupações dentro de uma caixinha.'],
      aprofundar: ['O que você acha que pode dar errado?', 'Quando você fica preocupado, o que passa na sua cabeça na hora de dormir?', 'Alguém em casa também fica muito preocupado?'],
    },
    inveja: {
      faceis: ['Você já quis algo que um amigo tinha? Sim ou não?', 'Era um brinquedo ou outra coisa?', 'Você tem irmãos? Às vezes parece que eles ganham mais?'],
      semPalavras: ['Aponte de que cor a Cami fica quando quer ser igual a alguém.', 'Desenhe você com algo que você queria muito ter.'],
      aprofundar: ['Você sente que alguém em casa recebe mais atenção que você?', 'O que aquela pessoa tem que você gostaria de ter?', 'O que você tem de especial que ninguém mais tem?'],
    },
    tedio: {
      faceis: ['Você fica entediado em casa? Sim ou não?', 'Prefere tela ou brincar com as mãos?', 'Na escola, o tempo passa rápido ou devagar?'],
      semPalavras: ['Mostre com o corpo como o Vagar anda quando nada tem graça.', 'Escolha entre figuras o que você faria agora se pudesse.'],
      aprofundar: ['Tem coisas que você gostava e agora não gosta mais?', 'Quando você fica entediado, fica sozinho ou alguém brinca com você?', 'O que você acha que deixaria seus dias mais legais?'],
    },
    vergonha: {
      faceis: ['Você fica com vergonha de falar na sala? Sim ou não?', 'Vergonha de gente nova ou de gente que já conhece?', 'Você prefere falar ou desenhar?'],
      semPalavras: ['Mostre o quanto a Casquinha está escondida no casco hoje: toda fora, metade ou toda dentro.', 'Desenhe um momento em que você quis se esconder.'],
      aprofundar: ['Alguém já riu de você? Como você se sentiu?', 'Tem alguma coisa sobre você que você não gosta que os outros saibam?', 'O que te faria sentir mais corajoso?'],
    },
  },
}

export const GUIA_ADULTOS: GuiaBaralho = {
  comecar: [
    'Explique que não há resposta certa e que a pessoa pode passar qualquer carta.',
    'Comece pelo corpo ("o que você percebe no corpo agora?") antes de pedir o nome da emoção.',
    'Ofereça opções: "parece mais cansaço, tristeza ou raiva?". Escolher é mais fácil que nomear.',
    'Use escalas de 0 a 10: números costumam ser mais fáceis que palavras.',
    'Deixe a pessoa escolher a carta: dar controle reduz a sensação de exposição.',
  ],
  quandoTrava: [
    'Nomeie com delicadeza: "percebo que ficou difícil; podemos ir devagar ou mudar de carta".',
    'Troque a pergunta aberta por opções ou escala: "de 0 a 10, quanto isso pesa hoje?".',
    'Afaste da primeira pessoa: "o que alguém na sua situação poderia sentir?".',
    'Proponha escrever ou desenhar em vez de falar; a pessoa lê se quiser, ou só mostra.',
    'Valide o silêncio: espere alguns segundos antes de reformular; silêncio também é elaboração.',
    'Se surgir emoção intensa: pause, oriente para a respiração e o aqui e agora (pés no chão, 5-4-3-2-1).',
    'Pergunte o que ajudaria: "prefere que eu pergunte de outro jeito, ou deixamos para outro dia?".',
    'Feche com recurso: termine com uma carta de "O que ajuda" ou com algo concreto para a semana.',
  ],
  porNaipe: {
    alegria: {
      faceis: ['Teve algum momento bom esta semana? Sim ou não?', 'Você se sente mais leve ou mais pesada(o) nestes dias?', 'O que te faz bem: estar com gente ou ficar só?'],
      semPalavras: ['De 0 a 10, quanto espaço a alegria tem tido na sua vida?', 'Escreva três palavras soltas que lembrem um momento bom.'],
      aprofundar: ['O que te impede de aproveitar os bons momentos?', 'Quando foi a última vez que você se sentiu realmente você?', 'Que alegria você deixou de lado nesta fase da vida?'],
    },
    tristeza: {
      faceis: ['Você tem se sentido triste? Sim ou não?', 'É algo de agora ou já vem de mais tempo?', 'Você tem com quem falar disso?'],
      semPalavras: ['De 0 a 10, quanto a tristeza pesa hoje?', 'Aponte no próprio corpo onde a tristeza aparece.'],
      aprofundar: ['O que essa tristeza diz sobre o que é importante para você?', 'O que você perdeu e ainda não pôde chorar?', 'Como era a tristeza permitida na sua família?'],
    },
    raiva: {
      faceis: ['Alguma coisa tem te irritado? Sim ou não?', 'É mais com alguém próximo ou com situações?', 'Você costuma falar ou guardar?'],
      semPalavras: ['De 0 a 10, quanta raiva você guarda hoje?', 'Escreva a frase que você gostaria de dizer e não disse (não precisa ler).'],
      aprofundar: ['Que limite seu está sendo ultrapassado?', 'Do que você tem medo que aconteça se mostrar a raiva?', 'Com quem você aprendeu a lidar com a raiva desse jeito?'],
    },
    medo: {
      faceis: ['Tem algo te assustando? Sim ou não?', 'O medo é de algo real e próximo ou de algo que pode acontecer?', 'Ele te paralisa ou te deixa em alerta?'],
      semPalavras: ['De 0 a 10, quanto esse medo atrapalha o seu dia a dia?', 'Desenhe o medo como uma forma: grande, pequeno, perto, longe.'],
      aprofundar: ['Qual é o pior cenário que sua mente imagina?', 'Quando você sentiu esse medo pela primeira vez?', 'O que você faria se o medo fosse menor?'],
    },
    nojo: {
      faceis: ['Tem algo que te causa aversão ultimamente? Sim ou não?', 'É algo físico (cheiro, comida, toque) ou uma atitude?', 'Você consegue se afastar disso?'],
      semPalavras: ['De 0 a 10, o quanto isso te incomoda?', 'Escreva a palavra que vem quando pensa nisso.'],
      aprofundar: ['Que valor seu foi ferido?', 'Existe algo em você que você rejeita do mesmo jeito?', 'Como você aprendeu o que é "aceitável" e o que não é?'],
    },
    ansiedade: {
      faceis: ['Sua cabeça tem estado acelerada? Sim ou não?', 'A preocupação é mais com trabalho, família ou saúde?', 'Você tem dormido bem?'],
      semPalavras: ['De 0 a 10, quanto a ansiedade está alta agora?', 'Aponte onde a ansiedade aparece no corpo.'],
      aprofundar: ['O que você acha que precisa controlar para ficar em paz?', 'O que acontece se você não der conta?', 'De quem é a voz que diz que tudo precisa dar certo?'],
    },
    inveja: {
      faceis: ['Você tem se comparado com outras pessoas? Sim ou não?', 'Mais com pessoas próximas ou das redes sociais?', 'Isso te motiva ou te desanima?'],
      semPalavras: ['De 0 a 10, quanto a comparação ocupa seus pensamentos?', 'Escreva o que a outra pessoa tem e que você deseja.'],
      aprofundar: ['O que esse desejo diz sobre o que falta na sua vida hoje?', 'O que te impede de ir atrás disso?', 'Você se sentia comparada(o) na infância? Com quem?'],
    },
    tedio: {
      faceis: ['Os dias têm parecido iguais? Sim ou não?', 'É falta do que fazer ou falta de vontade?', 'Você se sente cansada(o) também?'],
      semPalavras: ['De 0 a 10, quanto sentido você vê no seu dia a dia?', 'Liste em palavras soltas o que você fazia antes e gostava.'],
      aprofundar: ['O tédio pode estar escondendo outro sentimento, como tristeza ou cansaço?', 'O que deixou de ter graça e quando isso mudou?', 'O que você faria se ninguém fosse avaliar?'],
    },
    vergonha: {
      faceis: ['Tem algo difícil de contar aqui? Sim ou não?', 'É algo que você fez ou algo sobre quem você é?', 'Prefere falar, escrever ou deixar para depois?'],
      semPalavras: ['De 0 a 10, quanto é difícil falar disso agora?', 'Escreva num papel e dobre; você decide se eu leio.'],
      aprofundar: ['O que você imagina que eu pensaria se você contasse?', 'De quem é a voz que te critica?', 'O que você diria a uma amiga que estivesse sentindo essa vergonha?'],
    },
  },
}

export const GUIAS: Record<string, GuiaBaralho> = {
  'pequenos-sentires': GUIA_CRIANCAS,
  sentires: GUIA_ADULTOS,
}
