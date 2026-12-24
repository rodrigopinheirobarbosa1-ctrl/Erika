import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BARALHOS, EMOCOES, IDS_EMOCOES, ORDEM_TIPOS, todasAsCartas } from '../src/lib/baralhos'
import { veBaralhos } from '../src/lib/permissoes'

// Baralhos completos (para profissionais). A versão "em família" tem testes próprios no fim.
const PROFISSIONAIS = BARALHOS.filter((b) => !b.familia)

test('cada baralho tem os 9 naipes, na ordem, com 7 cartas na ordem fixa', () => {
  for (const b of PROFISSIONAIS) {
    assert.deepEqual(b.naipes.map((n) => n.emocao), [...IDS_EMOCOES], b.id)
    for (const n of b.naipes) assert.deepEqual(n.cartas.map((c) => c.tipo), ORDEM_TIPOS, `${b.id}/${n.emocao}`)
    assert.ok(b.coringas.length >= 1)
  }
})

test('ids de carta únicos em toda a linha', () => {
  const ids = BARALHOS.flatMap((b) => todasAsCartas(b).map((c) => c.id))
  assert.equal(new Set(ids).size, ids.length)
})

test('infantil tem personagem em todo naipe, com nome próprio; adultos não tem personagem', () => {
  const infantil = BARALHOS.find((b) => b.publico === 'CRIANCAS')!
  const adultos = BARALHOS.find((b) => b.publico === 'ADULTOS')!
  const nomes = infantil.naipes.map((n) => n.personagem?.nome)
  for (const n of nomes) assert.ok(n, 'naipe sem personagem')
  assert.equal(new Set(nomes).size, nomes.length)
  // Personagem não pode se chamar como a emoção (era assim na animação de referência).
  const emocoes = Object.values(EMOCOES).map((e) => e.nome.toLowerCase())
  for (const n of nomes) assert.ok(!emocoes.includes(n!.toLowerCase()), n)
  for (const n of adultos.naipes) assert.equal(n.personagem, undefined)
})

test('nada da animação de referência no texto (direitos autorais)', () => {
  const texto = JSON.stringify(BARALHOS)
  assert.doesNotMatch(texto, /divertidamente|inside out|riley|pixar|disney|nojinho|sala de controle|ilhas? da personalidade/i)
})

test('cartas curtas o bastante para caber no tamanho de carta de jogo', () => {
  for (const b of BARALHOS)
    for (const c of todasAsCartas(b)) {
      const tam = c.texto.length + (c.extras ?? []).join('').length
      assert.ok(tam <= 260, `${c.id} tem ${tam} caracteres`)
      assert.ok((c.extras ?? []).length <= 3, c.id)
    }
})

test('cores dos naipes diferentes entre si', () => {
  const cores = Object.values(EMOCOES).map((e) => e.cor)
  assert.equal(new Set(cores).size, cores.length)
})

test('só psicóloga e administrador veem os baralhos', () => {
  assert.equal(veBaralhos('ADMIN'), true)
  assert.equal(veBaralhos('TOTAL'), true)
  assert.equal(veBaralhos('ASSISTENTE'), false)
  assert.equal(veBaralhos('SUPORTE'), false)
})

test('guia de condução: todo baralho tem guia completo para os 9 naipes', async () => {
  const { GUIAS } = await import('../src/lib/baralhos')
  for (const b of PROFISSIONAIS) {
    const g = GUIAS[b.id]
    assert.ok(g, `${b.id} sem guia`)
    assert.ok(g.comecar.length >= 3 && g.quandoTrava.length >= 5)
    for (const e of IDS_EMOCOES) {
      const n = g.porNaipe[e]
      assert.ok(n.faceis.length >= 2 && n.semPalavras.length >= 2 && n.aprofundar.length >= 2, `${b.id}/${e}`)
    }
    assert.doesNotMatch(JSON.stringify(g), /divertidamente|inside out|riley|pixar|disney/i)
  }
})

test('cartas-guia: 1 por emoção + como começar + quando trava, sem passar de 5 itens nas gerais', async () => {
  const { GUIAS } = await import('../src/lib/baralhos')
  const { montarCartasGuia } = await import('../src/components/baralho/carta-guia')
  for (const b of PROFISSIONAIS) {
    const cartas = montarCartasGuia(GUIAS[b.id])
    assert.equal(cartas.filter((c) => c.emocao).length, 9)
    for (const c of cartas.filter((c) => !c.emocao)) assert.ok(c.secoes[0].itens.length <= 5, c.id)
    const todosItens = cartas.filter((c) => !c.emocao).flatMap((c) => c.secoes[0].itens)
    assert.equal(todosItens.length, GUIAS[b.id].comecar.length + GUIAS[b.id].quandoTrava.length)
  }
})

test('em família: 48 cartas (4 por emoção, tiradas do Pequenos Sentires) + 12 para os pais', () => {
  const f = BARALHOS.find((b) => b.familia)!
  const ps = BARALHOS.find((b) => b.id === 'pequenos-sentires')!
  assert.ok(f.rascunho, 'a caixa segue rascunho (nada para a gráfica) até o pedido de impressão')
  assert.deepEqual(f.naipes.map((n) => n.emocao), [...IDS_EMOCOES])
  const textosPs = new Set(todasAsCartas(ps).map((c) => c.texto))
  for (const n of f.naipes) {
    assert.deepEqual(n.cartas.map((c) => c.tipo), ['CONHECER', 'CONVERSA', 'AJUDA', 'BRINCAR'], n.emocao)
    assert.ok(n.personagem, n.emocao)
    for (const c of n.cartas) assert.ok(textosPs.has(c.texto), c.id)
  }
  assert.equal(f.coringas.length, 0)
  const pais = f.guiasPais ?? []
  assert.equal(pais.length, 12)
  for (const g of pais) {
    assert.equal(g.perguntas.length, 3, g.id)
    assert.ok(g.dica && g.titulo && g.situacao, g.id)
    // Acima de 420 a carta usa letra menor (carta-pais.tsx); acima de 560 não cabe nem assim.
    const tam = g.titulo.length + g.situacao.length + g.perguntas.join('').length + g.dica.length
    const limite = g.titulo === 'Quando procurar uma psicóloga' ? 560 : 420
    assert.ok(tam <= limite, `${g.id} tem ${tam} caracteres`)
  }
  assert.equal(todasAsCartas(f).length + pais.length, 48)
})

test('em família: aviso de que não substitui acompanhamento e não é diagnóstico', async () => {
  const { AVISO_FAMILIA } = await import('../src/lib/baralhos')
  assert.match(AVISO_FAMILIA, /não substitui acompanhamento psicológico/)
  assert.match(AVISO_FAMILIA, /não é teste nem diagnóstico/i)
})
