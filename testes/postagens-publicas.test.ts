import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dataPublica, tituloPublico, urlArquivoPublico } from '../src/lib/postagens-publicas'
import { POSTS_PACOTE } from '../src/lib/pacote-lancamento'

test('título público tira o controle interno', () => {
  assert.equal(tituloPublico('Post 4 — Carrossel: o que é psicologia perinatal'), 'o que é psicologia perinatal')
  assert.equal(tituloPublico('Destaque 2 — Domiciliar'), 'Domiciliar')
  assert.equal(tituloPublico('Post 1 - Apresentação'), 'Apresentação')
  assert.equal(tituloPublico('Dica da semana'), 'Dica da semana')
  for (const p of POSTS_PACOTE) assert.doesNotMatch(tituloPublico(p.titulo), /^(post|destaque|carrossel)\b/i)
})

test('data no horário de Brasília', () => {
  const agora = new Date('2026-12-06T12:00:00Z')
  assert.equal(dataPublica('2026-12-05T02:00:00Z', agora), '4 de dezembro') // 23h do dia 4 em Brasília
  assert.equal(dataPublica('2026-12-05T15:00:00Z', agora), '5 de dezembro')
  assert.equal(dataPublica('2025-03-10T15:00:00Z', agora), '10 de março de 2025')
})

test('imagem pública passa pela rota que confere se o post foi postado', () => {
  assert.equal(urlArquivoPublico('abc'), '/api/publico/postagens/abc')
})
