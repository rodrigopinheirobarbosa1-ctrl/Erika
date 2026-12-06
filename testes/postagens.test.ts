import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MARCA_ROTEIRO, caminhoNoBlob, separarRoteiro, erroDoArquivo, faltaParaPostar, nomeParaBaixar, pertenceAoPost, situacaoPostagem, slug } from '../src/lib/postagens'
import { ATIVIDADES, POSTS_PLANO } from '../src/lib/plano-90-dias'

const d = (s: string) => new Date(`${s}T00:00:00Z`)

test('situação do post pela data prevista', () => {
  const hoje = '2026-12-12'
  assert.equal(situacaoPostagem({ data: d('2026-12-11'), postadaEm: null }, hoje), 'ATRASADA')
  assert.equal(situacaoPostagem({ data: d('2026-12-12'), postadaEm: null }, hoje), 'HOJE')
  assert.equal(situacaoPostagem({ data: d('2026-12-19'), postadaEm: null }, hoje), 'PROXIMA')
  assert.equal(situacaoPostagem({ data: d('2026-12-20'), postadaEm: null }, hoje), 'FUTURA')
  assert.equal(situacaoPostagem({ data: d('2026-12-01'), postadaEm: new Date() }, hoje), 'POSTADA')
})

test('o que falta para postar', () => {
  assert.deepEqual(faltaParaPostar({ formato: 'FEED', legenda: null, arquivos: 0 }), ['imagem', 'legenda'])
  assert.deepEqual(faltaParaPostar({ formato: 'REELS', legenda: 'oi', arquivos: 0 }), ['vídeo'])
  assert.deepEqual(faltaParaPostar({ formato: 'STORIES', legenda: '  ', arquivos: 1 }), [])
  assert.deepEqual(faltaParaPostar({ formato: 'CARROSSEL', legenda: 'texto', arquivos: 3 }), [])
})

test('tipos e tamanhos de arquivo', () => {
  assert.equal(erroDoArquivo('image/jpeg', 1000), null)
  assert.equal(erroDoArquivo('video/quicktime', 50 * 1024 * 1024), null)
  assert.match(erroDoArquivo('application/pdf', 1000)!, /imagem/)
  assert.match(erroDoArquivo('image/png', 201 * 1024 * 1024)!, /200 MB/)
  assert.ok(erroDoArquivo('image/png', 0))
})

test('caminho no armazenamento fica na pasta do post e sem acentos', () => {
  const c = caminhoNoBlob('abc123', 'Capa Apresentação Érika.JPG', 'image/jpeg')
  assert.equal(c, 'postagens/abc123/capa-apresentacao-erika.jpg')
  assert.ok(pertenceAoPost(c, 'abc123'))
  assert.ok(!pertenceAoPost(c, 'outro'))
  assert.ok(!pertenceAoPost('postagens/abc123/../x/y.jpg', 'abc123'))
  assert.equal(caminhoNoBlob('p', 'sem-extensao', 'video/mp4'), 'postagens/p/sem-extensao.mp4')
  assert.equal(slug('!!!'), 'arquivo')
})

test('nome ao baixar segue data, post e posição', () => {
  const nome = nomeParaBaixar({ data: d('2026-12-12'), titulo: 'Post 1 — Apresentação' }, { ordem: 3, nome: 'x.png', tipo: 'image/png' }, 2)
  assert.equal(nome, '2026-12-12-post-1-apresentacao-2.png')
})

test('posts do plano: 9 de lançamento + 27 semanais, ids únicos, ligados a atividades existentes', () => {
  assert.equal(POSTS_PLANO.length, 36)
  assert.equal(new Set(POSTS_PLANO.map((p) => p.id)).size, 36)
  const atividades = new Set(ATIVIDADES.map((a) => a.id))
  for (const p of POSTS_PLANO) assert.ok(atividades.has(p.atividade), p.atividade)
  // semana 4: segunda, quarta e sexta
  assert.deepEqual(
    POSTS_PLANO.filter((p) => p.atividade === 'plano90-sem4').map((p) => p.data),
    ['2026-12-28', '2026-12-30', '2027-01-01'],
  )
  // ordem de postagem = ordem de data
  const datas = POSTS_PLANO.map((p) => p.data)
  assert.deepEqual(datas, [...datas].sort())
})

import { POSTS_PACOTE } from '../src/lib/pacote-lancamento'

test('pacote de lançamento: 9 posts + 5 destaques, regras do CFP nas legendas', () => {
  assert.equal(POSTS_PACOTE.length, 14)
  assert.equal(new Set(POSTS_PACOTE.map((p) => p.id)).size, 14)
  const atividades = new Set(ATIVIDADES.map((a) => a.id))
  for (const p of POSTS_PACOTE) {
    assert.ok(atividades.has(p.atividade), p.atividade)
    assert.ok(p.arquivos.length >= 1)
    if (p.formato === 'CARROSSEL') assert.equal(p.arquivos.length, 4)
    if (p.legenda) {
      assert.ok(p.legenda.length <= 2200, `${p.titulo}: legenda longa demais`)
      assert.match(p.legenda, /Psicóloga,? (\| )?CRP 01\/31768/, `${p.titulo}: legenda sem assinatura`)
      assert.doesNotMatch(p.legenda, /atendimento em casa|R\$|desconto|promoção/i, p.titulo)
    }
  }
  // Os 9 posts do feed seguem a ordem e as datas do plano.
  const feed = POSTS_PACOTE.filter((p) => p.formato !== 'STORIES')
  assert.deepEqual(feed.map((p) => p.id), [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `plano90-ig${n}`))
  assert.deepEqual(feed.map((p) => p.data), [...feed.map((p) => p.data)].sort())
  // Nada de "atendimento em casa" em lugar nenhum do plano.
  for (const a of ATIVIDADES) assert.doesNotMatch(`${a.titulo} ${a.detalhe ?? ''}`, /em casa/i, a.id)
})

test('roteiro do teleprompter sai separado das orientações', () => {
  const r = separarRoteiro(`AO PUBLICAR: só na aba Reels.\n\n${MARCA_ROTEIRO}\nOlá, eu sou a Érika.\n\nTchau.`)
  assert.equal(r.orientacoes, 'AO PUBLICAR: só na aba Reels.')
  assert.equal(r.roteiro, 'Olá, eu sou a Érika.\n\nTchau.')
  assert.deepEqual(separarRoteiro('Postar às 19h'), { orientacoes: 'Postar às 19h', roteiro: '' })
  assert.deepEqual(separarRoteiro(null), { orientacoes: '', roteiro: '' })
})
