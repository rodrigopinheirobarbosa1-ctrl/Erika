import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dataPublica, entraNaGrade, ordemDoInstagram, ordemDoPlano, tituloPublico, urlArquivoPublico, versaoDoArquivo } from '../src/lib/postagens-publicas'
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
  assert.equal(urlArquivoPublico({ id: 'abc', tipo: 'image/png', v: 'x1' }), '/api/publico/postagens/abc?v=x1')
  // Imagem trocada (outro caminho no armazenamento) = outro endereço, sem cache velho.
  assert.notEqual(versaoDoArquivo('postagens/p1/a-123.png'), versaoDoArquivo('postagens/p1/mosaico-a-456.png'))
  assert.equal(versaoDoArquivo('postagens/p1/a.png'), versaoDoArquivo('postagens/p1/a.png'))
})

test('galeria na ordem do plano: o primeiro post aparece primeiro', () => {
  const d = (s: string) => new Date(s)
  const posts = [
    { id: 'c', data: d('2026-12-10'), ordem: 0 },
    { id: 'a', data: d('2026-12-01'), ordem: 0 },
    { id: 'b2', data: d('2026-12-05'), ordem: 1 },
    { id: 'b1', data: d('2026-12-05'), ordem: 0 },
  ]
  assert.deepEqual(ordemDoPlano(posts).map((p) => p.id), ['a', 'b1', 'b2', 'c'])
  assert.equal(posts[0].id, 'c') // não altera a lista original
})

test('galeria do site na ordem do Instagram: o último do plano primeiro', () => {
  const d = (s: string) => new Date(s)
  const posts = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ id: `plano90-ig${n}`, data: d(`2026-12-${10 + n}`), ordem: n }))
  assert.deepEqual(ordemDoInstagram([posts[4], posts[0], posts[8], posts[2], posts[6], posts[1], posts[7], posts[3], posts[5]]).map((p) => p.ordem), [9, 8, 7, 6, 5, 4, 3, 2, 1])
})

test('grade do site: só post e carrossel (Reels ficam fora, para não deslocar a logo)', () => {
  assert.ok(entraNaGrade('FEED'))
  assert.ok(entraNaGrade('CARROSSEL'))
  assert.ok(!entraNaGrade('REELS'))
  assert.ok(!entraNaGrade('STORIES'))
})
