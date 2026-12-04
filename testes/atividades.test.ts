import { test } from 'node:test'
import assert from 'node:assert/strict'
import { diasDeAtraso, proximaRepeticao, situacao } from '../src/lib/atividades'

const d = (s: string) => new Date(`${s}T00:00:00Z`)
const at = (data: string | null, dataInicio: string | null = null, feita = false) => ({ data: data ? d(data) : null, dataInicio: dataInicio ? d(dataInicio) : null, feitaEm: feita ? new Date() : null })

test('situação de cada atividade', () => {
  const hoje = '2026-12-04'
  assert.equal(situacao(at('2026-12-03'), hoje), 'ATRASADA')
  assert.equal(situacao(at('2026-12-04'), hoje), 'HOJE')
  assert.equal(situacao(at('2026-12-11'), hoje), 'PROXIMA')
  assert.equal(situacao(at('2026-12-12'), hoje), 'FUTURA')
  assert.equal(situacao(at(null), hoje), 'SEM_DATA')
  assert.equal(situacao(at('2026-12-01', null, true), hoje), 'FEITA')
  // em andamento: começou e ainda não chegou ao limite
  assert.equal(situacao(at('2026-12-10', '2026-12-01'), hoje), 'ANDAMENTO')
  assert.equal(situacao(at('2026-12-10', '2026-12-08'), hoje), 'PROXIMA')
  assert.equal(situacao(at('2026-12-03', '2026-12-01'), hoje), 'ATRASADA')
})

test('repetição e atraso', () => {
  assert.equal(proximaRepeticao('2026-12-28', 7), '2027-01-04')
  assert.equal(diasDeAtraso(d('2026-12-01'), '2026-12-04'), 3)
  assert.equal(diasDeAtraso(d('2026-12-05'), '2026-12-04'), 0)
})

test('plano de 90 dias: ids únicos, frentes existentes, datas válidas', async () => {
  const { ATIVIDADES, FRENTES } = await import('../src/lib/plano-90-dias')
  const ids = new Set(ATIVIDADES.map((a) => a.id))
  assert.equal(ids.size, ATIVIDADES.length)
  const frentes = new Set(FRENTES.map((f) => f.id))
  for (const a of ATIVIDADES) {
    assert.ok(frentes.has(a.frente), a.id)
    assert.match(a.data, /^\d{4}-\d{2}-\d{2}$/)
    assert.ok(!Number.isNaN(Date.parse(a.data)), a.id)
    if (a.dataInicio) assert.ok(a.dataInicio <= a.data, a.id)
  }
  assert.ok(ATIVIDADES.length > 40)
})
