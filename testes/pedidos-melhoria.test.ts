import { test } from 'node:test'
import assert from 'node:assert/strict'
import { OUTRA_PAGINA, concluidoAoMudar, lerPedido, textoParaClaude } from '../src/lib/pedidos-melhoria'
import { pedeMelhorias, trataMelhorias } from '../src/lib/permissoes'

const base = { titulo: ' Botão maior ', pagina: 'Site — WhatsApp', hoje: 'Pequeno', desejado: 'Grande e verde', prioridade: 'URGENTE' }

test('lerPedido: confere os campos obrigatórios', () => {
  const r = lerPedido(base)
  assert.ok('dados' in r)
  assert.equal(r.dados.titulo, 'Botão maior')
  assert.ok('erro' in lerPedido({ ...base, titulo: '' }))
  assert.ok('erro' in lerPedido({ ...base, pagina: '' }))
  assert.ok('erro' in lerPedido({ ...base, desejado: '  ' }))
  assert.ok('erro' in lerPedido({ ...base, prioridade: 'JA' }))
  // "Como está hoje" é opcional
  assert.ok('dados' in lerPedido({ ...base, hoje: '' }))
})

test('lerPedido: "Outro lugar" exige o texto livre', () => {
  assert.ok('erro' in lerPedido({ ...base, pagina: OUTRA_PAGINA }))
  const r = lerPedido({ ...base, pagina: OUTRA_PAGINA, paginaOutra: 'E-mail de lembrete' })
  assert.ok('dados' in r && r.dados.pagina === 'E-mail de lembrete')
})

test('concluidoEm: só em Feito/Descartado, mantendo a primeira data', () => {
  const agora = new Date('2026-12-06T12:00:00Z')
  const antes = new Date('2026-12-01T12:00:00Z')
  assert.equal(concluidoAoMudar('FEITO', null, agora), agora)
  assert.equal(concluidoAoMudar('DESCARTADO', antes, agora), antes)
  assert.equal(concluidoAoMudar('EM_ANALISE', antes, agora), null)
})

test('texto para o Claude leva o pedido inteiro e o repositório', () => {
  const r = lerPedido(base)
  assert.ok('dados' in r)
  const t = textoParaClaude({ ...r.dados, numero: 7, status: 'NOVO', criadoPorNome: 'Érika', criadoEm: new Date('2026-12-06T02:00:00Z'), prints: 2, resposta: null })
  assert.match(t, /nº 7/)
  assert.match(t, /rodrigopinheirobarbosa1-ctrl\/Erika/)
  assert.match(t, /Grande e verde/)
  assert.match(t, /Urgente/)
  assert.match(t, /05\/12\/2026/) // 02h UTC = 23h do dia anterior em Brasília
  assert.match(t, /2 imagem/)
})

test('permissões: suporte não vê pedidos; secretária pede mas não trata', () => {
  assert.equal(pedeMelhorias('SUPORTE'), false)
  assert.equal(pedeMelhorias('ASSISTENTE'), true)
  assert.equal(trataMelhorias('ASSISTENTE'), false)
  assert.equal(trataMelhorias('ADMIN'), true)
  assert.equal(trataMelhorias('TOTAL'), true)
})
