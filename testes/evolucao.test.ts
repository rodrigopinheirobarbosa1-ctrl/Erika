import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MODELO_V1 } from '../src/lib/evolucao/modelo'
import { TIPOS_QUEIXA, ehTipoQueixa, tipoQueixa } from '../src/lib/evolucao/catalogo'
import { classificar, corCalor, lerRespostasEvolucao, mediaQueixas, proximaEntrevista, resumirSerie } from '../src/lib/evolucao/respostas'
import { acessoTotal, registraEvolucao, veEvolucao } from '../src/lib/permissoes'

function form(pares: [string, string][]) {
  const f = new FormData()
  for (const [k, v] of pares) f.append(k, v)
  return f
}

test('lê notas, ignora vazias e fora da escala', () => {
  const r = lerRespostasEvolucao(
    MODELO_V1,
    form([
      ['q_a', '7'],
      ['q_b', ''],
      ['q_x', '5'], // queixa que não é da paciente: ignorada
      ['a_sono', '11'], // fora da escala
      ['a_tristeza', '0'],
      ['percepcao', '6'],
      ['t_mudou', '  Dormindo melhor  '],
      ['t_observacoes', 'nota da psicóloga'],
      ['inst_nome_1', 'EPDS'],
      ['inst_pont_1', '12'],
    ]),
    ['a', 'b'],
    true,
  )
  assert.ok('respostas' in r)
  assert.deepEqual(r.respostas.queixas, { a: 7 })
  assert.deepEqual(r.respostas.areas, { tristeza: 0 })
  assert.equal(r.respostas.percepcao, 6)
  assert.equal(r.respostas.abertas.mudou, 'Dormindo melhor')
  assert.equal(r.respostas.abertas.observacoes, 'nota da psicóloga')
  assert.deepEqual(r.respostas.instrumentos, [{ nome: 'EPDS', pontuacao: '12', obs: '' }])
})

test('pela paciente (link): sem observações nem instrumentos', () => {
  const r = lerRespostasEvolucao(MODELO_V1, form([['q_a', '3'], ['t_observacoes', 'x'], ['inst_nome_1', 'EPDS'], ['inst_pont_1', '9']]), ['a'], false)
  assert.ok('respostas' in r)
  assert.equal(r.respostas.abertas.observacoes, undefined)
  assert.deepEqual(r.respostas.instrumentos, [])
})

test('exige ao menos uma nota e nome do instrumento', () => {
  assert.ok('erro' in lerRespostasEvolucao(MODELO_V1, form([['t_mudou', 'algo'], ['percepcao', '4']]), ['a'], true))
  assert.ok('erro' in lerRespostasEvolucao(MODELO_V1, form([['q_a', '3'], ['inst_pont_1', '9']]), ['a'], true))
})

test('classificação da evolução', () => {
  assert.equal(classificar(8, 3, 3), 'melhora-importante') // −62%
  assert.equal(classificar(8, 5, 2), 'melhora') // −37%
  assert.equal(classificar(8, 7, 2), 'estavel') // só 1 ponto
  assert.equal(classificar(9, 7, 2), 'estavel') // 2 pontos mas 22%
  assert.equal(classificar(3, 5, 2), 'piora')
  assert.equal(classificar(6, 6, 1), 'so-base')
  assert.equal(classificar(null, null, 0), 'sem-dados')
  assert.equal(classificar(0, 0, 2), 'estavel')
})

test('resumo da série usa a 1ª e a última nota respondidas', () => {
  const r = resumirSerie([null, 8, 6, null, 4])
  assert.equal(r.base, 8)
  assert.equal(r.atual, 4)
  assert.equal(r.medidas, 3)
  assert.equal(r.queda, 4)
  assert.equal(r.percentual, 50)
  assert.equal(r.classe, 'melhora-importante')
})

test('índice de incômodo = média das queixas (1 casa)', () => {
  assert.equal(mediaQueixas({ queixas: { a: 7, b: 4, c: 4 } }), 5)
  assert.equal(mediaQueixas({ queixas: { a: 7, b: 4 } }), 5.5)
  assert.equal(mediaQueixas({ queixas: { a: 1, b: 2, c: 2 } }), 1.7)
  assert.equal(mediaQueixas({ queixas: {} }), null)
})

test('próxima entrevista', () => {
  assert.equal(proximaEntrevista(0, 4, false).hora, true)
  assert.equal(proximaEntrevista(3, 4, true).hora, false)
  assert.equal(proximaEntrevista(4, 4, true).hora, true)
})

test('cor do mapa de calor: 11 tons e texto legível', () => {
  assert.equal(corCalor(0).texto, '#44403c')
  assert.equal(corCalor(10).texto, '#ffffff')
  assert.equal(corCalor(5.5).fundo, corCalor(6).fundo)
  assert.equal(corCalor(-3).fundo, corCalor(0).fundo)
})

test('catálogo: ids únicos, "outra" existe e tipo desconhecido vira "outra"', () => {
  const ids = TIPOS_QUEIXA.map((t) => t.id)
  assert.equal(new Set(ids).size, ids.length)
  assert.ok(ehTipoQueixa('medo-parto'))
  assert.ok(!ehTipoQueixa('nao-existe'))
  assert.equal(tipoQueixa('nao-existe').id, 'outra')
  // Nunca "atendimento em casa" (ambíguo) nos textos.
  assert.ok(!JSON.stringify(TIPOS_QUEIXA).includes('atendimento em casa'))
})

test('permissões: secretária e suporte não veem a evolução; só a psicóloga registra', () => {
  assert.ok(veEvolucao('ADMIN') && veEvolucao('TOTAL'))
  assert.ok(!veEvolucao('ASSISTENTE') && !veEvolucao('SUPORTE'))
  assert.ok(registraEvolucao('ADMIN'))
  assert.ok(!registraEvolucao('TOTAL') && acessoTotal('TOTAL'))
})
