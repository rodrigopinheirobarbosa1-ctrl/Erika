import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  CALENDARIO_REELS,
  COMENTARIOS,
  MENSAGENS_PARCEIROS,
  PARCEIROS,
  PERFIS_PARA_INTERAGIR,
  linkInstagram,
} from '../src/lib/crescimento-instagram'
import * as tudo from '../src/lib/crescimento-instagram'

test('calendário de Reels: datas válidas, em ordem, sem repetir e dentro de 30 dias', () => {
  const datas = CALENDARIO_REELS.map((r) => r.data)
  for (const d of datas) assert.match(d, /^\d{4}-\d{2}-\d{2}$/)
  assert.deepEqual([...datas].sort(), datas)
  assert.equal(new Set(datas).size, datas.length)
  const dias = (Date.parse(datas.at(-1)!) - Date.parse(datas[0])) / 86_400_000
  assert.ok(dias < 30, `calendário passa de 30 dias (${dias})`)
  assert.ok(CALENDARIO_REELS.length >= 8)
})

test('@ dos perfis: só letras, números, ponto e sublinhado, sem o @', () => {
  const arrobas = [...PERFIS_PARA_INTERAGIR.flatMap((g) => g.perfis), ...PARCEIROS.flatMap((c) => c.parceiros)].map((p) => p.arroba)
  for (const a of arrobas) assert.match(a, /^[a-z0-9._]{1,30}$/, a)
  assert.equal(linkInstagram('maeforadacaixa'), 'https://www.instagram.com/maeforadacaixa/')
})

test('mensagens de abordagem trazem nome, Psicóloga e CRP', () => {
  for (const m of MENSAGENS_PARCEIROS) {
    assert.match(m.texto, /Érika Dias/, m.titulo)
    assert.match(m.texto, /psicóloga/i, m.titulo)
    assert.match(m.texto, /CRP 01\/31768/, m.titulo)
  }
})

test('comentários não fazem propaganda nem atendimento', () => {
  for (const c of COMENTARIOS.flatMap((g) => g.exemplos)) {
    assert.doesNotMatch(c, /direct|agend|link|whats|consulta|R\$/i, c)
  }
})

test('nunca "atendimento em casa"; nunca preço nem comissão oferecida', () => {
  const texto = JSON.stringify(tudo)
  assert.doesNotMatch(texto, /atendimento em casa/i)
  for (const m of MENSAGENS_PARCEIROS) assert.doesNotMatch(m.texto, /R\$|comiss|desconto/i, m.titulo)
})
