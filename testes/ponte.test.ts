import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chaveConfere, chaveDaPonte, envioAutorizado, erroDaImagem, linkDeEnvio, tipoPelosBytes, VALIDADE_LINK_MS } from '../src/lib/ponte'

const env = { PONTE_CHAVE: 'k'.repeat(40) }

test('chave do conector: desligada sem chave ou com chave curta', () => {
  assert.equal(chaveDaPonte({}), null)
  assert.equal(chaveDaPonte({ PONTE_CHAVE: 'curta' }), null)
  assert.equal(chaveDaPonte(env), 'k'.repeat(40))
  assert.equal(chaveConfere('k'.repeat(40), env), true)
  assert.equal(chaveConfere('k'.repeat(39) + 'x', env), false)
  assert.equal(chaveConfere('', env), false)
  assert.equal(chaveConfere('qualquer', {}), false)
})

test('link de envio: vale 1 hora, só para a mensagem dele, e não leva a chave', () => {
  const agora = 1_800_000_000_000
  const link = linkDeEnvio('https://site', 'msg1', agora, env)!
  assert.ok(!link.includes('k'.repeat(40)))
  const u = new URL(link)
  const expira = u.searchParams.get('expira')
  const assinatura = u.searchParams.get('assinatura')
  assert.equal(u.pathname, '/api/ponte/enviar/msg1')
  assert.equal(envioAutorizado('msg1', expira, assinatura, agora + 1000, env), true)
  assert.equal(envioAutorizado('msg2', expira, assinatura, agora + 1000, env), false) // outra mensagem
  assert.equal(envioAutorizado('msg1', expira, assinatura, agora + VALIDADE_LINK_MS + 1, env), false) // vencido
  assert.equal(envioAutorizado('msg1', String(Number(expira) + 1), assinatura, agora, env), false) // validade adulterada
  assert.equal(envioAutorizado('msg1', expira, assinatura, agora, {}), false) // ponte desligada
  assert.equal(linkDeEnvio('https://site', 'msg1', agora, {}), null)
})

test('imagem: só PNG/JPG/WEBP até 4 MB, conferindo os bytes', () => {
  assert.equal(erroDaImagem('image/png', 1000), null)
  assert.match(erroDaImagem('image/gif', 1000)!, /PNG/)
  assert.match(erroDaImagem('image/png', 5 * 1024 * 1024)!, /4 MB/)
  assert.match(erroDaImagem('image/png', 0)!, /vazio/)
  assert.equal(tipoPelosBytes(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), 'image/png')
  assert.equal(tipoPelosBytes(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), 'image/jpeg')
  assert.equal(tipoPelosBytes(new TextEncoder().encode('RIFF____WEBPVP8 ')), 'image/webp')
  assert.equal(tipoPelosBytes(new TextEncoder().encode('<svg onload=alert(1)>')), null)
})
