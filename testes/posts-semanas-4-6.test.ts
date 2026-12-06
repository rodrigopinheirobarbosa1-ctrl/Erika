import { test } from 'node:test'
import assert from 'node:assert/strict'
import { POSTS_SEMANAS_4_6, observacaoCompleta } from '../src/lib/posts-semanas-4-6'
import { POSTS_PLANO } from '../src/lib/plano-90-dias'

test('posts 10 a 18: ids do plano, um por imagem', () => {
  assert.equal(POSTS_SEMANAS_4_6.length, 9)
  const ids = new Set(POSTS_PLANO.map((p) => p.id))
  for (const p of POSTS_SEMANAS_4_6) assert.ok(ids.has(p.id), p.id)
  assert.equal(new Set(POSTS_SEMANAS_4_6.map((p) => p.id)).size, 9)
  assert.equal(new Set(POSTS_SEMANAS_4_6.map((p) => p.imagem)).size, 9)
})

test('posts 10 a 18: regras do CFP e limites do Instagram', () => {
  for (const p of POSTS_SEMANAS_4_6) {
    assert.ok(p.legenda.includes('Érika Dias | Psicóloga | CRP 01/31768'), p.id)
    assert.ok(p.legenda.length <= 2200, p.id)
    assert.ok(observacaoCompleta(p).length <= 2000, p.id)
    assert.ok(!/atendimento em casa|e região|especialista|R\$/i.test(p.legenda), p.id)
  }
})

test('posts do plano numerados em sequência, sem reiniciar depois do 9', () => {
  const numeros = POSTS_PLANO.map((p) => /^Post (\d+) — /.exec(p.titulo)?.[1]).filter(Boolean).map(Number)
  assert.deepEqual(numeros, Array.from({ length: numeros.length }, (_, i) => i + 1))
  assert.equal(numeros.length, 36)
  assert.ok(POSTS_PLANO.find((p) => p.id === 'plano90-ig-s7-1')?.titulo.startsWith('Post 19 — '))
})
