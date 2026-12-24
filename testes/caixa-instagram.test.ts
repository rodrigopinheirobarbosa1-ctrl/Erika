import test from 'node:test'
import assert from 'node:assert/strict'
import { acharCaixa, esquemaPacote, lerRitmo, mensagemDeErro, pertenceAoPostCaixa, problemaDoPost, problemaNaLegenda, proximasVagas, situacaoDoConteiner, urlAutorizacao, vagaDoDisparo } from '../src/lib/caixa-instagram'
import { VALIDADE_ENDERECO_MS, caminhoAssinado, conferirCaminho } from '../src/lib/caixa-instagram-endereco'

const ASSINATURA = '\n\nÉrika Dias, Psicóloga, CRP 01/31768'
const img = { tipo: 'image/png' }
const vid = { tipo: 'video/mp4' }

test('legenda: exige a assinatura do CFP e respeita os limites do Instagram', () => {
  assert.equal(problemaNaLegenda('Oi' + ASSINATURA), null)
  assert.match(problemaNaLegenda('Oi, sem assinatura')!, /CRP/)
  assert.match(problemaNaLegenda('  ')!, /Escreva/)
  assert.match(problemaNaLegenda('a'.repeat(2200) + ASSINATURA)!, /2200/)
  assert.match(problemaNaLegenda(Array.from({ length: 31 }, (_, i) => `#t${i}`).join(' ') + ASSINATURA)!, /31 hashtags/)
})

test('post: cada formato com os arquivos certos, e nunca pela metade', () => {
  const p = (formato: string, arquivos: { tipo: string }[], esperados = arquivos.length) => problemaDoPost({ formato, arquivos, esperados, legenda: 'x' + ASSINATURA })
  assert.equal(p('FEED', [img]), null)
  assert.ok(p('FEED', [img, img]) && p('FEED', [vid]) && p('FEED', []))
  assert.equal(p('CARROSSEL', [img, img, img, img, img]), null)
  assert.ok(p('CARROSSEL', [img]) && p('CARROSSEL', [img, vid]) && p('CARROSSEL', Array(11).fill(img)))
  assert.match(p('CARROSSEL', [img, img, img], 5)!, /3 de 5/)
  assert.equal(p('REELS', [vid]), null)
  assert.ok(p('REELS', [img]) && p('STORIES', [img]))
})

test('horários: desligado por padrão; vaga só no dia e na hora marcados', () => {
  assert.deepEqual(lerRitmo(null), { horarios: [], dias: [] })
  assert.deepEqual(lerRitmo('{"horarios":["19","3"],"dias":[9,1]}'), { horarios: ['19'], dias: [1] })
  const r = lerRitmo('{"horarios":["7","19"],"dias":[1,3,5]}')
  const quinta19h = new Date('2026-12-24T22:10:00Z')
  const sexta19h40 = new Date('2026-12-25T22:40:00Z')
  assert.equal(vagaDoDisparo(r, '19', quinta19h), null)
  assert.equal(vagaDoDisparo(r, '19', sexta19h40), '2026-12-25#19')
  assert.equal(vagaDoDisparo(r, '12', sexta19h40), null)
  assert.equal(vagaDoDisparo(lerRitmo(null), '19', sexta19h40), null)
})

test('previsão: pula dias desligados e vagas usadas, o horário de agora vale por 1 hora', () => {
  const r = lerRitmo('{"horarios":["7","19"],"dias":[1,3,5]}')
  const v = (agora: string, usadas: string[] = []) => proximasVagas(r, new Date(agora), new Set(usadas), 3).map((d) => d.toISOString())
  assert.deepEqual(v('2026-12-24T12:00:00Z'), ['2026-12-25T10:00:00.000Z', '2026-12-25T22:00:00.000Z', '2026-12-28T10:00:00.000Z'])
  assert.equal(v('2026-12-25T22:30:00Z')[0], '2026-12-25T22:00:00.000Z')
  assert.equal(v('2026-12-25T22:30:00Z', ['2026-12-25#19'])[0], '2026-12-28T10:00:00.000Z')
  assert.deepEqual(proximasVagas(lerRitmo(null), new Date(), new Set(), 3), [])
})

test('endereço assinado: vale 2 horas e só para aquele arquivo', () => {
  const agora = new Date('2026-12-24T12:00:00Z')
  const id = 'cmxzhnkps0000gz07lnumot8q'
  const nome = caminhoAssinado({ id, tipo: 'image/png' }, agora, 'chave').replace('/midia-caixa/', '')
  assert.match(nome, /\.jpg$/)
  assert.equal(conferirCaminho(nome, agora, 'chave'), id)
  assert.equal(conferirCaminho(nome, new Date(agora.getTime() + VALIDADE_ENDERECO_MS + 1000), 'chave'), null)
  assert.equal(conferirCaminho(nome, agora, 'outra'), null)
  assert.equal(conferirCaminho(nome.replace('cmxz', 'cmxa'), agora, 'chave'), null)
  assert.equal(conferirCaminho('qualquer.jpg', agora, 'chave'), null)
})

test('conexão: só aceita a @caixadeconversas, mesmo se vier outra sozinha', () => {
  const caixa = { id: '1', username: 'CaixaDeConversas' }
  const outra = { id: '2', username: 'antesdaplaca' }
  assert.equal(acharCaixa([{ data: [outra, caixa] }]).conta?.id, '1')
  assert.equal(acharCaixa([{ data: [{ instagram_business_account: caixa }] }]).conta?.id, '1')
  assert.deepEqual(acharCaixa([{ data: [outra] }]), { conta: null, achadas: ['@antesdaplaca'] })
  const u = new URL(urlAutorizacao('123', '456', 'https://www.erikadiaspsi.com.br', 'abc'))
  assert.equal(u.searchParams.get('redirect_uri'), 'https://www.erikadiaspsi.com.br/api/caixa-instagram/retorno')
  assert.equal(u.searchParams.get('config_id'), '456')
})

test('respostas do Instagram: situação e erro sem vazar a autorização', () => {
  assert.deepEqual(['FINISHED', 'PUBLISHED', 'EXPIRED', 'ERROR', 'IN_PROGRESS', undefined].map(situacaoDoConteiner), ['pronto', 'publicado', 'vencido', 'falhou', 'processando', 'processando'])
  const m = mensagemDeErro(400, { error: { code: 9, message: 'falhou em ?access_token=SEGREDO&x=1' } })
  assert.ok(m.includes('código 9') && !m.includes('SEGREDO'))
})

test('pacote: recusa caminho para fora e id estranho', () => {
  const post = { id: 'caixa-post-1', titulo: 'Post 1', formato: 'FEED', legenda: 'x', arquivos: ['a/1.png'] }
  assert.ok(esquemaPacote.safeParse({ versao: 1, posts: [post] }).success)
  for (const ruim of [{ arquivos: ['../x'] }, { arquivos: [] }, { id: 'A B' }, { formato: 'STORIES' }]) assert.ok(!esquemaPacote.safeParse({ versao: 1, posts: [{ ...post, ...ruim }] }).success)
  assert.ok(pertenceAoPostCaixa('caixa-instagram/caixa-post-1/1-a.png', 'caixa-post-1'))
  assert.ok(!pertenceAoPostCaixa('caixa-instagram/outro/1-a.png', 'caixa-post-1') && !pertenceAoPostCaixa('postagens/x/1.png', 'x'))
})
