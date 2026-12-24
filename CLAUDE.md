# Site/sistema da Érika Dias (psicóloga) — instruções para o Claude

Estrutura dos apps do usuário (Next.js 16 App Router + server actions + Prisma 6 +
PostgreSQL/Neon na Vercel, região gru1). **Referência preferida: Mathima**
(`rodrigopinheirobarbosa1-ctrl/Mathima`) — o usuário confia menos no Trip. Login segue o
Mathima: id da sessão = HMAC(SESSION_SECRET), tentativas no banco (`TentativaLogin`).
Diferença consciente: aqui o primeiro acesso é pela web (nada roda no computador do
usuário), protegido pela SESSION_SECRET. O usuário não é
dev: explicar passos em português, bem detalhados. Nada roda no computador dele.

**Publicação:** o usuário autorizou publicar direto no ramo de produção
(`ccr-ce876e47-f8l0zn`, a Vercel publica sozinha) depois de testar — "pode publicar
sempre" (dez/2026). Trabalhar numa branch, testar (`npm test`, typecheck, build e
navegador), juntar ao ramo de produção e AVISAR o que foi ao ar. NÃO perguntar
"posso publicar?" — reforçado em 06/12/2026: "Não pergunte se pode publicar, apenas
publique" (vale por cima do "não publique sem eu confirmar" das instruções de SEO).

- Dados de saúde (LGPD art. 11): campos `*Cripto` no schema SEMPRE passam por
  `criptografar`/`descriptografar` (`src/lib/cripto.ts`). Nunca gravar texto clínico puro.
- Nunca apagar paciente/prontuário (Resolução CFP 001/2009, guarda mínima de 5 anos): usar status.
  Única exceção: cadastro de TESTE/não real (`apagar-actions.ts`, cartão no fim da ficha):
  só ADMIN/TOTAL (`apagaCadastro`), digitando APAGAR; paciente com qualquer
  `RegistroProntuario` nunca é apagado (`bloqueioParaApagar`, e o banco também recusa).
  Apaga junto sessões, pagamentos, fichas e o pedido de contato; fica no Histórico.
- Abrir ficha de paciente → `auditar({ acao: 'VISUALIZAR' })`.
- Perfis (`src/lib/permissoes.ts`): ADMIN = a psicóloga; TOTAL = administrador do sistema
  (o usuário dono do app; vê tudo; só 1 ativo; a psicóloga vê aviso e pode desativar);
  ASSISTENTE = secretária, sem textos clínicos; SUPORTE = só usuários, não dá/edita
  perfis de acesso total. Sempre conferir permissão pelas funções de `permissoes.ts`.
- Prontuário (`RegistroProntuario`): NUNCA update/delete; correção = novo registro
  RETIFICACAO com `retificaId`. Só ADMIN (a psicóloga) escreve (`escreveProntuario`);
  TOTAL lê. Agenda (`Atendimento`) guarda instante UTC; telas usam `src/lib/horario.ts`
  (Brasília = UTC-3 fixo). `Atendimento.valorCentavos` é a base da Etapa 3 (financeiro).
- Financeiro: o que o paciente deve NÃO é gravado — sai das sessões (`cobravel` em
  `src/lib/financeiro.ts`: REALIZADO, ou FALTOU com `cobrarFalta`). `Pagamento` nunca é
  apagado (estorno com motivo). Recibo oficial é no app Receita Saúde: o sistema só
  marca `reciboEmitido`. Secretária registra pagamentos; resumo/despesas/relatório só
  ADMIN e TOTAL (`veFinanceiro`).
- Ficha de anamnese (`FichaAnamnese`, página pública `/ficha/[token]`): modelo em
  `src/lib/anamnese/modelo.ts`, VERSIONADO — para mudar perguntas, criar nova versão,
  nunca editar uma já usada. Token aleatório, uso único, 15 dias; respostas em JSON
  criptografado, nunca alteradas depois de enviadas. Secretária gera/envia o link, mas só
  ADMIN/TOTAL leem as respostas.
- Mensagens ao paciente (`ModeloMensagem`/`EnvioMensagem`): envio COM UM TOQUE (link
  wa.me), não automático — decisão do usuário; automático exigiria API oficial do
  WhatsApp Business + cron frequente. Modelos padrão com ids fixos (`garantirModelos`).
  `lembretesPendentes` mostra só o lembrete mais próximo de cada sessão.
- Videochamada: sala FIXA por paciente (`Paciente.salaVideo`), criada sozinha (Jitsi,
  `src/lib/video.ts`, nome aleatório sem dados do paciente) na 1ª sessão online.
  `Atendimento.linkOnline` só quando a sessão tem link próprio; exibir sempre via
  `linkDaSessao(linkOnline, salaVideo)`.
- Receita Saúde: NÃO há API oficial. Emissão em lote por arquivo CSV importado no
  Carnê-Leão (e-CAC → Escrituração → Importar Escrituração), leiaute do Manual do Receita
  Saúde v2.1, pergunta 24 (`src/lib/receita-saude.ts`, 16 campos, sem cabeçalho, ≤1000
  linhas, mesmo ano, ocupação 255). CPF da profissional fica na tabela `Configuracao`
  (nunca no código — repositório público).
- Atividades internas (`Frente`/`Atividade`, mesmo modelo das tarefas do CEG): situação
  por data em `src/lib/atividades.ts`; repetição cria a próxima ao concluir; "próximo
  passo" = `desdobradaDeId`. Plano de 90 dias em `src/lib/plano-90-dias.ts`, importado
  pelo botão (ids fixos `plano90-*`, não duplica). Psicóloga, TOTAL e secretária veem.
- Posts do Instagram (`Postagem`/`ArquivoPostagem`, tela `/sistema/instagram`): imagens e
  legenda prontas para a psicóloga postar, na data prevista. Arquivos no Vercel Blob
  PRIVADO (`erika-posts-instagram`, gru1): envio direto do navegador (`/api/postagens/upload`
  só autoriza) e leitura só logado (`/api/postagens/arquivo/[id]`). Excluir post apaga os
  arquivos do Blob. "Postado" fecha a atividade quando todos os posts dela foram postados.
  Posts do plano de 90 dias com ids fixos `plano90-ig*` (`POSTS_PLANO`). Pacote de lançamento
  (documento de entrega dez/2026: 9 posts + 5 destaques, legendas, datas e caminhos das
  imagens) em `src/lib/pacote-lancamento.ts`; as IMAGENS não vão para o repositório: a tela
  `/sistema/instagram/importar` abre o .zip no navegador e envia cada uma ao post certo.
  Nunca escrever "atendimento em casa" (ambíguo): "atendimento domiciliar".
  Galeria pública na home (`src/components/site/instagram-site.tsx`, `src/lib/postagens-publicas.ts`):
  só posts ATIVOS e marcados como POSTADO; imagens pela rota pública
  `/api/publico/postagens/[id]` (confere postado; o Blob segue privado). Home tem
  `revalidate` e as ações de post chamam `revalidatePath('/')`. Destaque: imagem 1 = capa.
  Galeria do site na MESMA ordem do perfil do Instagram (o último do plano primeiro,
  `ordemDoInstagram`), por causa do mosaico.
  Mosaico da logo (`src/lib/mosaico.ts`, tela `/sistema/instagram/mosaico`): o monograma
  (vetor traçado com potrace, `mosaico-desenho.ts`) dividido em 9, um pedaço na 1ª imagem
  de cada post `plano90-ig1..9`, na faixa 3:4 visível na grade; Post 9 em cima à esquerda.
  O botão lê o original no Blob, aplica com `sharp` no servidor, grava a nova
  (`mosaico-*`) e apaga a antiga; pode repetir (pula quem já tem). Depois dos 9, pode postar
  um por vez: o desenho fica torto até completar cada linha de 3 novos e volta a encaixar.
  Blocos de 9 (`BLOCOS_MOSAICO`): posts 1-9 e 10-18 (`posts-semanas-4-6.ts`) montam uma logo
  inteira cada; o pedaço é a posição do post dentro do bloco. Novo bloco = nova entrada ali.
- Ponte chat ↔ Code (`MensagemPonte`/`ArquivoPonte`, tela `/sistema/ponte`, só ADMIN/TOTAL
  via `vePonte`): o chat do claude.ai entra por um conector MCP próprio
  (`/api/mcp/<PONTE_CHAVE>`, JSON-RPC por HTTP sem estado, `src/lib/ponte-mcp.ts`) com as
  ferramentas enviar_mensagem, link_para_imagem, enviar_imagem_base64, ler_mensagens,
  ver_posts, criar_post e anexar_ao_post (põe imagens/legenda num post que JÁ existe, ex.: plano90-*, só se
  ainda sem arquivos e não postado). Imagens: o chat faz `curl --data-binary` num link assinado de
  1 hora (`/api/ponte/enviar/[id]`, HMAC com a PONTE_CHAVE, sem expor a chave), Blob
  privado em `ponte/<id>/`. criar_post copia as imagens para um post novo (a psicóloga
  revisa). Posts 10 a 18 (semanas 4-6, vindos do chat): textos em `src/lib/posts-semanas-4-6.ts`,
  botão em `/sistema/instagram/importar` acha a imagem na ponte pelo nome do arquivo. NUNCA dado de paciente pela ponte. **Como o Code lê:** texto pelo banco (Neon,
  tabela MensagemPonte, origem CHAT); imagem por `mcp__Vercel__web_fetch_vercel_url` em
  `<deployment>.vercel.app/api/mcp/<chave>/arquivo/<id>` (devolve `tipo;nome;base64`; a
  sessão não alcança o Blob nem o domínio). Resposta do Code = linha nova com origem CODE.
  Chave: variável PONTE_CHAVE na Vercel (produção); apagar desliga a ponte.
- Pedidos de melhoria (`PedidoMelhoria`/`ArquivoPedido`, tela `/sistema/melhorias`): a psicóloga
  (ou a secretária, `pedeMelhorias`) descreve em campos guiados (onde, como está, como quer,
  urgência, até 3 prints reduzidos no navegador, Ctrl+V cola print). Status e resposta só
  ADMIN/TOTAL (`trataMelhorias`); contador no menu só para o TOTAL (pedidos NOVO). Botão
  "Copiar para o Claude" (`textoParaClaude`, `src/lib/pedidos-melhoria.ts`). Pelo conector da
  ponte: `ver_pedidos_melhoria`, `ver_print_pedido` (devolve a imagem) e
  `atualizar_pedido_melhoria`. Code lê na tabela `PedidoMelhoria`; prints pela mesma rota
  `/api/mcp/<chave>/arquivo/<id>`. Ao terminar um pedido, marcar FEITO com resposta simples.
- Evolução das pacientes (`QueixaEvolucao`/`EntrevistaEvolucao`/`MaterialQueixa`, telas
  `/sistema/evolucao`, `/sistema/evolucao/tipos` e `/sistema/pacientes/[id]/evolucao`): só ADMIN/TOTAL
  (`veEvolucao`; secretária NÃO vê), só ADMIN registra (`registraEvolucao`). Queixas (tipo do catálogo
  `src/lib/evolucao/catalogo.ts`, ids fixos, + texto criptografado nas palavras da paciente) nunca são
  editadas: encerrar. Entrevista = notas 0-10 (queixas + áreas gerais) + percepção 1-7 + abertas +
  instrumentos, JSON criptografado, perguntas VERSIONADAS em `src/lib/evolucao/modelo.ts`; nunca alterada
  (só "desconsiderar" com motivo). Feita na sessão ou pela paciente no link público `/evolucao/[token]`
  (uso único, 7 dias; ela vê só o texto das queixas). Pontuação e mapa de calor em
  `src/lib/evolucao/respostas.ts` (índice = média das queixas; melhora = queda ≥2 pts e ≥30%).
  Apagar cadastro de teste apaga junto entrevistas e queixas.
- Baralhos terapêuticos (linha de baralhos, telas `/sistema/baralhos` e `/sistema/baralhos/[id]`, só
  ADMIN/TOTAL via `veBaralhos`): conteúdo fixo em `src/lib/baralhos/` (baralho novo = arquivo novo +
  entrada em `BARALHOS`). Um naipe por emoção (9), 7 cartas por naipe na ordem `ORDEM_TIPOS` + coringas.
  "Pequenos Sentires" (crianças, personagens ORIGINAIS desenhados em SVG em
  `src/components/baralho/desenhos.tsx`) e "Sentires" (adultos, só símbolos). Referência pedida: as
  emoções da animação Divertidamente, mas só os nomes das emoções; NUNCA personagens, nomes, falas,
  visual ou nome do filme (teste confere). Tela do baralho em abas (`?aba=`): Todas as cartas (padrão, agrupadas por naipe; `?naipe=` filtra, inclui
  coringas, cartas-guia e verso), Sortear, Guia de condução, Como usar. Imprimir 6,3 x 8,8 cm.
  Guia de condução para quem tem dificuldade de se expressar (`guias.ts`, `GUIAS` por baralho): como
  começar, quando trava, e por naipe perguntas fáceis / sem palavras / aprofundar; aparece ao lado da
  carta sorteada e em "Guia para imprimir". Logo da linha = flor de 9 pétalas (uma cor por emoção,
  `src/components/baralho/logo.tsx`); verso igual em todas as cartas (chip "Verso das cartas"). Cartas-guia da profissional
  (`carta-guia.tsx`, chip "Cartas-guia"): 1 por emoção + "Como começar" e "Quando trava", mesmo tamanho.
  Arquivo para GRÁFICA: os 3 componentes aceitam `sangria` (px; sem borda/canto, texto ≥3 mm do corte). PDFs
  gerados fora do app (página temporária + Playwright `page.pdf` 69x94 mm, zoom 63/63,5, depois Ghostscript
  para CMYK e tamanho exato); 78 cartas por baralho (63 + 3 coringas + 12 guias).
  "Pequenos Sentires em família" (`pequenos-sentires-familia.ts`, `familia`/`rascunho` no Baralho): versão para
  os pais usarem em casa, textos APROVADOS pela psicóloga em 24/12/2026, caixa ainda RASCUNHO (aviso na tela; nada de gráfica). 48 cartas: 4 por emoção
  copiadas do Pequenos Sentires (`ESCOLHA`, ids `psf-*`) + 12 cartas para os pais (`guiasPais`, `carta-pais.tsx`:
  situação, 3 perguntas, dica). Sem coringas nem guia da profissional. Cor própria verde-azulada (`COR_FAMILIA`),
  verso e prévia da caixa com "em família" e `AVISO_FAMILIA` (não é teste nem diagnóstico, não substitui
  acompanhamento psicológico). `seContarAlgoSerio` (o que fazer se a criança contar uma violência) sai na aba "Como usar".
  Os textos do Pequenos Sentires foram revistos em 24/12/2026: os PDFs da gráfica de 22/12 têm os textos ANTIGOS. Não mexer nos baralhos profissionais para ajustar esta versão.
- Instagram da Caixa de Conversas (`PostCaixa`/`ArquivoPostCaixa`, tela `/sistema/caixa-instagram`, só ADMIN/TOTAL via
  `veCaixaInstagram`; dez/2026): fila PRÓPRIA do perfil @caixadeconversas, separada de `Postagem` (perfil perinatal, que segue
  manual). Publica pela API oficial da Meta (login unificado, mesma receita do app Antes da Placa): `src/lib/caixa-instagram.ts`
  (puro), `caixa-instagram-endereco.ts` (endereço assinado) e `caixa-instagram-servidor.ts` (banco + Meta). Só aceita conectar a
  conta `CONTA_CAIXA`. ID do app, chave e ID da configuração são colados na tela; chave e token criptografados em `Configuracao`
  (`caixaIg*`). Rotina `/api/cron/caixa-instagram/<7|12|19>` (vercel.json, precisa da variável CRON_SECRET): em cada horário
  LIGADO na tela sai 1 post APROVADO, na ordem da fila (`vaga` única = um por horário, sem repetir). Nada sai sem aprovação;
  mudar legenda ou arquivo tira a aprovação. O `containerId` fica guardado para nunca publicar em dobro numa nova tentativa.
  O Instagram só aceita JPEG e baixa de endereço público: `/midia-caixa/<id>.<prazo>.<assinatura>.jpg` (2 horas, fora de /api por
  causa do robots.txt) converte o PNG do Blob privado na hora. Entrada: pacote .zip com `fila.json` (`esquemaPacote`), que pode
  ser enviado de novo sem repetir nada. Legenda exige nome + Psicóloga + CRP. Erro vira número no menu.
- Enums do Prisma: usar os nomes (`'PRESENCIAL'`), valores em CENTAVOS, datas de calendário à meia-noite UTC.
- O repositório é PÚBLICO: nunca commitar dados reais, documentos ou chaves.
- Divulgação de psicólogo (CFP): sempre mostrar nome + CRP; não usar depoimentos de
  pacientes nem prometer resultados.
- Mudança de tabela: alterar `prisma/schema.prisma` e `npx prisma migrate dev --name descricao`.
- Verificação: `npm test && npm run typecheck && npm run build`.

## Mapa dos apps do usuário (nada roda no computador dele)

Todos na **Vercel** (uma conta, região gru1), cada um com **seu próprio banco Neon**
(instalação Neon via Vercel, plano **Launch**, pago por uso). Não presumir PC, Windows,
SQLite ou Tailscale. Cada app tem os próprios usuários (não há login compartilhado).

| App | Repositório | Observação |
|---|---|---|
| CEG | `ceg-app` (ramo padrão `vercel-neon`) | FastAPI + React; finanças pessoais |
| Mathima | `Mathima` | Next.js + Prisma; **referência preferida** |
| Mogno | `mogno-painel` | |
| Trip | `Trip` | Next.js + Prisma; o usuário confia menos |
| Érika (este) | `Erika` | banco Neon `erika`, dados de saúde |
