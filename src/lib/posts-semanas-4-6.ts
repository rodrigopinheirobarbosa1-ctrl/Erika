// Posts 10 a 18 do plano de 90 dias (semanas 4, 5 e 6), elaborados no chat do
// Claude e entregues pela ponte em 06/12/2026 (mensagem "Posts 10 a 18").
// Só TEXTO: as imagens ficam no Blob privado, anexadas à mensagem da ponte. O
// botão em /sistema/instagram/importar acha cada imagem pelo nome do arquivo e a
// coloca no post certo (ids fixos do plano: não cria post novo nem duplica).

export type PostDaPonte = {
  id: string
  semana: number
  pilar: string
  /** Nome do arquivo enviado pelo chat na mensagem da ponte. */
  imagem: string
  legenda: string
  observacao: string
}

const RODAPE = 'Toda arte já sai assinada no rodapé (Érika Dias | Psicóloga | CRP 01/31768): não recortar nem editar a imagem.'
const ORIGEM = 'Arte e legenda feitas no chat do Claude: vale comparar lado a lado com os 9 primeiros antes de postar.'

/** Observação final gravada no post: semana/pilar, a nota do chat e os lembretes. */
export const observacaoCompleta = (p: PostDaPonte) => `Semana ${p.semana} · ${p.pilar}.\n\n${p.observacao}\n\n${ORIGEM}\n\n${RODAPE}`

export const POSTS_SEMANAS_4_6: PostDaPonte[] = [
  {
    id: 'plano90-ig-s4-1',
    semana: 4,
    pilar: 'Educação',
    imagem: '10-planejamento-familiar.png',
    legenda: `O cuidado emocional com a maternidade pode começar antes do teste positivo.

Decidir ter um filho mexe com muita coisa ao mesmo tempo: a própria história, o corpo, a relação, o trabalho, os planos. E quase ninguém pergunta como você está se sentindo com essa decisão.

Algumas perguntas ajudam a olhar para isso com calma:
• De quem é esse desejo — e de quem é a pressa?
• O que eu espero da maternidade? E o que eu temo?
• Com quem eu posso contar?

Não existe resposta certa, nem momento perfeito. Existe a possibilidade de chegar a essa fase com mais clareza sobre o que é seu.

A psicologia perinatal também acompanha esse antes: o desejo, a dúvida e a decisão.

Atendo em Brasília — consultório, online e domiciliar.

Érika Dias | Psicóloga | CRP 01/31768

#planejamentofamiliar #tentantes #psicologiaperinatal #saudementalmaterna #brasilia`,
    observacao: 'Abre o ciclo pelo começo (antes da gestação) e amplia o público para quem ainda está decidindo.',
  },
  {
    id: 'plano90-ig-s4-2',
    semana: 4,
    pilar: 'Método',
    imagem: '11-qual-formato-escolher.png',
    legenda: `Uma dúvida comum de quem pensa em começar: qual formato de atendimento escolher?

Os três têm a mesma profissional e o mesmo sigilo. O que muda é o que cabe na sua vida agora.

• Consultório, em Brasília: um espaço reservado, fora da rotina de casa. Para muita gente, sair de casa já faz parte do cuidado.
• Online, por videochamada: para quem mora longe, viaja ou tem a agenda apertada. Pede só um lugar onde você possa falar com privacidade.
• Atendimento domiciliar: eu vou até a sua casa. Faz sentido quando sair ainda é difícil, como nas primeiras semanas com o bebê.

E o formato não precisa ser o mesmo para sempre. Dá para começar em um e mudar quando a fase mudar.

Na dúvida, a gente conversa no primeiro contato e decide junto. O link está na bio.

Érika Dias | Psicóloga | CRP 01/31768

#psicologiaperinatal #atendimentodomiciliar #terapiaonline #puerperio #brasilia`,
    observacao: 'Responde a uma objeção prática antes do primeiro contato e reforça o diferencial. REVISAR: confirmar se a troca de formato durante o acompanhamento é possível na prática.',
  },
  {
    id: 'plano90-ig-s4-3',
    semana: 4,
    pilar: 'Maternidade real',
    imagem: '12-puerperio-nao-e-so-alegria.png',
    legenda: `O puerpério não é só alegria — e isso é esperado.

Junto com o bebê chegam o cansaço, o corpo em recuperação, o sono picado e uma rotina que ainda não existe. É comum chorar sem saber bem por quê. É comum amar e, no mesmo dia, sentir saudade da vida de antes.

Nada disso mede o seu amor pelo seu filho.

Nos primeiros dias, a oscilação de humor é frequente e costuma passar. Quando a tristeza ou a angústia duram mais de duas semanas, ou atrapalham o dia a dia, vale procurar ajuda profissional.

Se você está vivendo esse começo e ele não se parece com o que te contaram, você não está sozinha.

Este conteúdo não substitui atendimento de urgência. Em crise, ligue 188 (CVV) ou 192 (SAMU).

Érika Dias | Psicóloga | CRP 01/31768

#puerperio #posparto #maternidadereal #saudementalmaterna #psicologiaperinatal`,
    observacao: 'Post de identificação. Cai no dia 1º de janeiro: se preferir, publicar no sábado, dia 2.',
  },
  {
    id: 'plano90-ig-s5-1',
    semana: 5,
    pilar: 'Educação',
    imagem: '13-reproducao-assistida.png',
    legenda: `O tratamento de reprodução assistida cansa o corpo — e a cabeça também.

Quem está de fora costuma ver só o objetivo. Quem está dentro vive o caminho: exames, medicações, datas, resultados. Cada ciclo carrega esperança e medo ao mesmo tempo.

Alguns pesos aparecem com frequência:
• a espera entre uma etapa e outra
• a cobrança sobre o próprio corpo
• o desgaste na relação e na vida social
• as perguntas de quem não sabe o que você está vivendo

Sentir tudo isso não significa falta de força nem falta de vontade. Significa que é muito.

O acompanhamento psicológico pode caminhar junto com o tratamento médico, como um espaço para falar do que não cabe na consulta.

Atendo em Brasília — consultório, online e domiciliar.

Érika Dias | Psicóloga | CRP 01/31768

#tentantes #reproducaoassistida #fiv #psicologiaperinatal #saudementalmaterna`,
    observacao: 'Tema sensível. Sem promessa sobre o resultado do tratamento e sem imagem de bebê.',
  },
  {
    id: 'plano90-ig-s5-2',
    semana: 5,
    pilar: 'Método',
    imagem: '14-como-e-cada-encontro.png',
    legenda: `Quem nunca fez terapia costuma imaginar que precisa chegar com o assunto pronto. Não precisa.

Cada encontro é um horário reservado para o que você está vivendo naquele momento. Pode ser o medo do parto, uma noite difícil com o bebê, uma conversa que ficou atravessada, ou simplesmente um cansaço que você ainda não sabe nomear.

Algumas coisas valem para todos os encontros:
• você traz o que pesa, no seu ritmo
• não existe pergunta boba nem assunto proibido
• o que é dito fica protegido pelo sigilo profissional

Com o tempo, os encontros vão se ligando uns aos outros. É aí que o acompanhamento deixa de ser uma conversa solta e passa a ser um processo.

Se quiser entender como seria no seu caso, o primeiro contato é pelo link da bio.

Érika Dias | Psicóloga | CRP 01/31768

#psicoterapia #psicologiaperinatal #gestacao #puerperio #brasilia`,
    observacao: 'Mostra que existe um processo, não sessões soltas. REVISAR (importante): o tema do plano é "como preparo cada encontro". O texto está geral porque descreve a rotina da Érika; ela pode acrescentar um parágrafo em primeira pessoa sobre o que faz antes e depois de cada sessão.',
  },
  {
    id: 'plano90-ig-s5-3',
    semana: 5,
    pilar: 'Maternidade real',
    imagem: '15-culpa-materna.png',
    legenda: `Sentir culpa não é prova de que você está errando.

A culpa materna aparece quando você trabalha e quando fica em casa. Quando amamenta e quando dá mamadeira. Quando perde a paciência e quando tira uma hora para você.

Muitas vezes ela não nasce do que você fez. Nasce da distância entre a mãe idealizada — a que dá conta de tudo, sempre disponível, sempre feliz — e a mãe possível, que é uma pessoa.

Essa mãe ideal não existe. Mas a comparação com ela pesa todos os dias.

Olhar para a culpa com curiosidade, e não como sentença, costuma abrir espaço. De quem é essa exigência? Ela é sua mesmo?

Se esse sentimento tem ocupado espaço demais, vale conversar sobre ele.

Érika Dias | Psicóloga | CRP 01/31768

Atendimento em Brasília — consultório, online e domiciliar.

#culpamaterna #maternidadereal #puerperio #parentalidade #psicologiaperinatal`,
    observacao: 'Post de identificação, com bom potencial de compartilhamento.',
  },
  {
    id: 'plano90-ig-s6-1',
    semana: 6,
    pilar: 'Educação',
    imagem: '16-depressao-pos-parto.png',
    legenda: `Nos primeiros dias depois do parto, é comum o humor oscilar: choro fácil, sensibilidade, irritação. Costuma passar em pouco tempo.

A depressão pós-parto é diferente. Ela dura mais, pesa mais e pode aparecer semanas ou meses depois do nascimento.

Alguns sinais pedem atenção:
• tristeza persistente
• ansiedade excessiva
• cansaço extremo, além do esperado para a fase
• dificuldade de se conectar com o bebê
• alterações no sono e no apetite

Se esses sinais duram mais de duas semanas ou atrapalham o dia a dia, procure um profissional de saúde.

Depressão pós-parto não é fraqueza, frescura nem falta de amor. É uma condição de saúde, e existe cuidado para ela.

Se você convive com alguém que acabou de ter um bebê, observe e pergunte como ela está. Às vezes quem está vivendo não consegue pedir ajuda.

Este conteúdo é informativo e não substitui avaliação profissional nem atendimento de urgência. Em crise, ligue 188 (CVV) ou 192 (SAMU).

Érika Dias | Psicóloga | CRP 01/31768

#depressaoposparto #posparto #puerperio #saudementalmaterna #psicologiaperinatal`,
    observacao: 'A lista de sinais é a mesma da seção "Informação que cuida" do site. Responder aos comentários com cuidado e sem orientar caso individual em público.',
  },
  {
    id: 'plano90-ig-s6-2',
    semana: 6,
    pilar: 'Método',
    imagem: '17-parentalidade-por-adocao.png',
    legenda: `A parentalidade por adoção começa muito antes do encontro com a criança.

Começa na decisão, no processo de habilitação e em uma espera que não tem data marcada. Nesse tempo cabem dúvidas, fantasias sobre quem vai chegar e medo de não dar conta.

Depois vem a chegada. E o vínculo, que não aparece pronto: é construído no dia a dia, no tempo da criança e no tempo de quem a recebe.

No caminho, aparecem também as perguntas dos outros. Nem todas são delicadas.

Quem adota vive uma transição tão intensa quanto qualquer outra forma de se tornar mãe ou pai — e merece o mesmo cuidado.

O acompanhamento psicológico pode estar presente na espera, na chegada e na adaptação da família.

Atendo em Brasília — consultório, online e domiciliar.

Érika Dias | Psicóloga | CRP 01/31768

#adocao #parentalidade #familia #psicologiaperinatal #brasilia`,
    observacao: 'Amplia o público e mostra que parentalidade não é só gestação. REVISAR: confirmar que a Érika atende famílias em processo de adoção.',
  },
  {
    id: 'plano90-ig-s6-3',
    semana: 6,
    pilar: 'Maternidade real',
    imagem: '18-voltar-ao-trabalho.png',
    legenda: `Voltar ao trabalho não é abandonar. Ficar em casa não é desistir.

O fim da licença costuma chegar antes de a gente se sentir pronta. E traz tudo junto: a culpa por sair, o alívio por sair, o medo de não ser mais a mesma profissional, a logística de quem fica com o bebê.

Tem mulher que volta porque quer. Tem mulher que volta porque precisa. Tem mulher que decide não voltar. Nenhuma dessas escolhas vem sem custo, e nenhuma delas diz o quanto você ama o seu filho.

Algumas coisas costumam ajudar nessa transição: conversar sobre a divisão de tarefas antes da volta, combinar um período de adaptação e aceitar que as primeiras semanas vão ser bagunçadas.

Se essa fase está chegando e o peito aperta só de pensar, esse também é um assunto para a terapia.

Érika Dias | Psicóloga | CRP 01/31768

Atendimento em Brasília — consultório, online e domiciliar.

#voltaaotrabalho #licencamaternidade #maternidadereal #parentalidade #psicologiaperinatal`,
    observacao: 'Tema de alta identificação em janeiro, quando muitas licenças terminam.',
  },
]
