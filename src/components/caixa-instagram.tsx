'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { upload } from '@vercel/blob/client'
import { unzipSync, strFromU8 } from 'fflate'
import { criarDoPacote, registrarArquivo } from '@/app/sistema/(restrito)/caixa-instagram/actions'
import { FORMATOS_CAIXA, TIPOS_CAIXA, erroDoArquivoCaixa, esquemaPacote, problemaNaLegenda, type FormatoCaixa, type Pacote } from '@/lib/caixa-instagram'

const TIPO_POR_EXTENSAO: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp4: 'video/mp4', mov: 'video/quicktime' }
const tipoDe = (nome: string, tipo = '') => tipo || TIPO_POR_EXTENSAO[nome.split('.').pop()?.toLowerCase() ?? ''] || ''

type Andamento = (texto: string) => void

async function enviarUm(postId: string, ordem: number, f: File): Promise<string | null> {
  const erro = erroDoArquivoCaixa(f.type, f.size)
  if (erro) return `${f.name}: ${erro}`
  try {
    const limpo = f.name.normalize('NFD').replace(/[^\w.-]+/g, '-').slice(-80)
    const r = await upload(`caixa-instagram/${postId}/${ordem}-${limpo}`, f, {
      access: 'private',
      handleUploadUrl: '/api/caixa-instagram/upload',
      clientPayload: postId,
      contentType: f.type,
      multipart: f.size > 20 * 1024 * 1024,
      abortSignal: AbortSignal.timeout(f.size > 20 * 1024 * 1024 ? 15 * 60_000 : 3 * 60_000),
    })
    return (await registrarArquivo(postId, { pathname: r.pathname, nome: f.name, ordem })).erro ?? null
  } catch (e) {
    if (e instanceof Error && (e.name === 'TimeoutError' || e.name === 'AbortError')) return 'o envio demorou demais; confira a internet e tente de novo'
    return e instanceof Error ? e.message : 'falhou o envio'
  }
}

/** Cria os posts na fila (sem aprovação) e envia os arquivos, um por vez, na ordem do carrossel. */
async function porNaFila(pacote: Pacote, arquivo: (caminho: string) => File | null, andamento: Andamento): Promise<{ ok: boolean; texto: string }> {
  const r = await criarDoPacote(pacote)
  if (r.erro || !r.enviar) return { ok: false, texto: r.erro ?? 'Não consegui criar os posts.' }
  const problemas: string[] = []
  for (const [n, item] of r.enviar.entries()) {
    const post = pacote.posts.find((p) => p.id === item.id)!
    for (const ordem of item.ordens) {
      andamento(`${n + 1} de ${r.enviar.length}: ${post.titulo} (arquivo ${ordem} de ${post.arquivos.length})`)
      const f = arquivo(post.arquivos[ordem - 1])
      const erro = f ? await enviarUm(item.id, ordem, f) : `faltou o arquivo ${post.arquivos[ordem - 1]}`
      if (erro) {
        problemas.push(`${post.titulo}: ${erro}`)
        break
      }
    }
  }
  if (problemas.length) return { ok: false, texto: `Alguns arquivos não chegaram. Envie o mesmo pacote de novo para completar. ${problemas.slice(0, 3).join('; ')}` }
  const repetidos = pacote.posts.length - r.enviar.length
  return { ok: true, texto: `${r.enviar.length} post(s) na fila, esperando a sua aprovação.${repetidos ? ` ${repetidos} já estavam lá e não mudaram.` : ''}` }
}

function Resultado({ r }: { r: { ok: boolean; texto: string } | null }) {
  if (!r) return null
  return (
    <p role="status" className={`mt-3 rounded-lg border px-4 py-3 text-sm ${r.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-800'}`}>
      {r.texto}
    </p>
  )
}

/** Lê no navegador o .zip que o Claude prepara (fila.json + imagens e vídeos). */
export function EnviarPacoteCaixa() {
  const router = useRouter()
  const [rodando, setRodando] = useState('')
  const [resultado, setResultado] = useState<{ ok: boolean; texto: string } | null>(null)

  async function importar(zip: File | undefined) {
    if (!zip) return
    setResultado(null)
    setRodando('Abrindo o pacote...')
    try {
      const conteudo = unzipSync(new Uint8Array(await zip.arrayBuffer()), { filter: (f) => !f.name.includes('__MACOSX') })
      const lido = conteudo['fila.json'] ? esquemaPacote.safeParse(JSON.parse(strFromU8(conteudo['fila.json']))) : null
      if (!lido?.success) return setResultado({ ok: false, texto: 'Este .zip não é um pacote da fila (falta o fila.json certo). Nada mudou.' })
      const arquivo = (caminho: string) => (conteudo[caminho] ? new File([new Uint8Array(conteudo[caminho])], caminho.split('/').pop()!, { type: tipoDe(caminho) }) : null)
      setResultado(await porNaFila(lido.data, arquivo, setRodando))
      router.refresh()
    } catch {
      setResultado({ ok: false, texto: 'Não consegui ler o pacote até o fim. Confira se é o .zip certo e envie de novo; o que já chegou não se repete.' })
    } finally {
      setRodando('')
    }
  }

  return (
    <div>
      <label className={`btn-primario cursor-pointer ${rodando ? 'pointer-events-none opacity-60' : ''}`}>
        {rodando ? 'Enviando... não feche esta tela' : 'Escolher o pacote (.zip)'}
        <input
          type="file"
          accept=".zip,application/zip"
          className="sr-only"
          disabled={!!rodando}
          onChange={(e) => {
            importar(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </label>
      {rodando && <p className="mt-2 text-sm text-stone-600">{rodando}</p>}
      <Resultado r={resultado} />
    </div>
  )
}

/** Um post avulso, sem pacote. */
export function NovoPostCaixa() {
  const router = useRouter()
  const [rodando, setRodando] = useState('')
  const [resultado, setResultado] = useState<{ ok: boolean; texto: string } | null>(null)

  async function criar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const d = new FormData(form)
    const arquivos = d.getAll('arquivos').filter((a): a is File => a instanceof File && a.size > 0)
    const legenda = String(d.get('legenda')).replace(/\r\n/g, '\n').trim()
    const formato = String(d.get('formato')) as FormatoCaixa
    const problema =
      problemaNaLegenda(legenda) ??
      (!arquivos.length ? 'Escolha a imagem ou o vídeo.' : null) ??
      (formato === 'CARROSSEL' ? (arquivos.length < 2 ? 'O carrossel precisa de pelo menos 2 imagens.' : null) : arquivos.length > 1 ? 'Para mais de um arquivo, escolha o formato Carrossel.' : null)
    if (problema) return setResultado({ ok: false, texto: problema })
    setResultado(null)
    setRodando('Enviando...')
    const nomes = arquivos.map((_, i) => `arquivo-${i + 1}`)
    const post = { id: `avulso-${Date.now()}`, titulo: String(d.get('titulo')).trim(), formato, legenda, rotuloIa: d.get('rotuloIa') === '1', arquivos: nomes }
    const r = await porNaFila({ versao: 1, posts: [post] }, (c) => {
      const f = arquivos[nomes.indexOf(c)]
      return f ? new File([f], f.name, { type: tipoDe(f.name, f.type) }) : null
    }, setRodando).catch(() => ({ ok: false, texto: 'Não consegui enviar. Confira a internet e tente de novo.' }))
    setResultado(r)
    setRodando('')
    if (r.ok) form.reset()
    router.refresh()
  }

  return (
    <form onSubmit={criar} className="grid gap-3 sm:grid-cols-2">
      <label className="block">
        <span className="rotulo">Nome do post</span>
        <input name="titulo" required minLength={3} maxLength={200} className="campo" />
      </label>
      <label className="block">
        <span className="rotulo">Formato</span>
        <select name="formato" className="campo">
          {Object.entries(FORMATOS_CAIXA).map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
      </label>
      <label className="block sm:col-span-2">
        <span className="rotulo">Imagens ou vídeo (na ordem do carrossel)</span>
        <input name="arquivos" type="file" multiple required accept={[...TIPOS_CAIXA, '.mov'].join(',')} className="campo" />
      </label>
      <label className="block sm:col-span-2">
        <span className="rotulo">Legenda</span>
        <textarea name="legenda" required rows={6} maxLength={2200} className="campo" defaultValue={'\n\nÉrika Dias, Psicóloga, CRP 01/31768'} />
      </label>
      <label className="flex items-center gap-2 text-sm text-stone-700 sm:col-span-2">
        <input type="checkbox" name="rotuloIa" value="1" className="h-5 w-5" /> Mostrar o rótulo &quot;informações de IA&quot; do Instagram
      </label>
      <div className="sm:col-span-2">
        <button type="submit" className="btn-primario" disabled={!!rodando}>
          {rodando || 'Pôr na fila'}
        </button>
        <Resultado r={resultado} />
      </div>
    </form>
  )
}
