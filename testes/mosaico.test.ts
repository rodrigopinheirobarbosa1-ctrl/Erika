import { test } from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { BLOCOS_MOSAICO, POSTS_MOSAICO, aplicarMosaico, faixaVisivel, posicaoNoMosaico, svgDoPedaco } from '../src/lib/mosaico'

test('posição no perfil: Post 9 em cima à esquerda, Post 1 embaixo à direita', () => {
  assert.deepEqual(posicaoNoMosaico(9), { linha: 0, coluna: 0 })
  assert.deepEqual(posicaoNoMosaico(7), { linha: 0, coluna: 2 })
  assert.deepEqual(posicaoNoMosaico(5), { linha: 1, coluna: 1 })
  assert.deepEqual(posicaoNoMosaico(1), { linha: 2, coluna: 2 })
  assert.throws(() => posicaoNoMosaico(0))
  assert.throws(() => posicaoNoMosaico(10))
  assert.equal(POSTS_MOSAICO.length, 9)
  assert.equal(POSTS_MOSAICO[0], 'plano90-ig1')
})

test('faixa visível na grade do Instagram: recorte 3:4 no centro', () => {
  assert.deepEqual(faixaVisivel(1080, 1350), { esquerda: 33, largura: 1013, altura: 1350 })
  assert.deepEqual(faixaVisivel(1080, 1080), { esquerda: 135, largura: 810, altura: 1080 })
})

test('cada post recebe o seu pedaço do desenho', () => {
  assert.match(svgDoPedaco(9, 1013, 1350), /viewBox="0 0 1013 1350"/)
  assert.match(svgDoPedaco(1, 1013, 1350), /viewBox="2026 2700 1013 1350"/)
})

test('aplica a marca d’água só na faixa visível e mantém o tamanho', async () => {
  const branca = await sharp({ create: { width: 1080, height: 1350, channels: 3, background: '#ffffff' } }).png().toBuffer()
  // Post 5 = centro do mosaico: o traço do "E" passa por ele.
  const saida = await aplicarMosaico(branca, 5)
  const { data, info } = await sharp(saida).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  assert.equal(info.width, 1080)
  assert.equal(info.height, 1350)
  let mudados = 0
  let foraDaFaixa = 0
  for (let y = 0; y < 1350; y += 5)
    for (let x = 0; x < 1080; x += 5) {
      const i = (y * 1080 + x) * 3
      if (data[i] !== 255 || data[i + 1] !== 255 || data[i + 2] !== 255) {
        mudados++
        if (x < 33 || x >= 33 + 1013) foraDaFaixa++
      }
    }
  assert.ok(mudados > 500, `esperava traço no post 5, achei ${mudados} pontos`)
  assert.equal(foraDaFaixa, 0)
  // Bem clarinho: nenhum ponto fica escuro.
  let menor = 255
  for (const v of data) if (v < menor) menor = v
  assert.ok(menor > 200, `ponto escuro demais: ${menor}`)
})

test('blocos do mosaico: 9 posts cada, sem repetir', () => {
  const todos = BLOCOS_MOSAICO.flatMap((b) => b.posts)
  for (const b of BLOCOS_MOSAICO) assert.equal(b.posts.length, 9)
  assert.equal(new Set(todos).size, todos.length)
  assert.deepEqual(BLOCOS_MOSAICO.map((b) => b.primeiro), [1, 10, 19])
  assert.equal(BLOCOS_MOSAICO[1].posts[0], 'plano90-ig-s4-1')
  assert.equal(BLOCOS_MOSAICO[2].posts[0], 'plano90-ig-s7-1')
  assert.equal(BLOCOS_MOSAICO[2].posts[8], 'plano90-ig-s9-3')
})
