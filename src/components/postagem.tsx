'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { upload } from '@vercel/blob/client'
import { caminhoNoBlob, erroDoArquivo, TIPOS_PERMITIDOS } from '@/lib/postagens'
import { unzipSync } from 'fflate'
import { aplicarPacoteLancamento, registrarArquivo } from '@/app/sistema/(restrito)/instagram/actions'
import { POSTS_PACOTE } from '@/lib/pacote-lancamento'

// Alguns celulares não informam o tipo de foto HEIC/vídeo MOV: deduz pela extensão.
function tipoDoArquivo(f: File): string {
  if (f.type) return f.type
  const ext = f.name.split('.').pop()?.toLowerCase()
  return { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif', mp4: 'video/mp4', mov: 'video/quicktime' }[ext ?? ''] ?? ''
}

type Andamento = { nome: string; pct: number; erro?: string; pronto?: boolean }

/** Envia um arquivo direto ao Blob (privado) e registra no post. Devolve o erro, se houver. */
async function enviarArquivo(postagemId: string, f: File, tipo: string, progresso: (pct: number) => void): Promise<string | null> {
  try {
    const r = await upload(caminhoNoBlob(postagemId, f.name, tipo), f, {
      access: 'private',
      handleUploadUrl: '/api/postagens/upload',
      clientPayload: postagemId,
      contentType: tipo,
      multipart: f.size > 20 * 1024 * 1024,
      onUploadProgress: (p) => progresso(Math.round(p.percentage)),
      // Sem resposta em 3 min (ou 15 min para vídeo grande), desiste e avisa.
      abortSignal: AbortSignal.timeout(f.size > 20 * 1024 * 1024 ? 15 * 60_000 : 3 * 60_000),
    })
    const salvo = await registrarArquivo(postagemId, { pathname: r.pathname, nome: f.name })
    return salvo.erro ?? null
  } catch (e) {
    if (e instanceof Error && (e.name === 'TimeoutError' || e.name === 'AbortError')) return 'o envio demorou demais; confira a internet e tente de novo'
    return e instanceof Error ? e.message : 'Falhou o envio.'
  }
}

/** Escolher imagens/vídeos do computador ou do celular e enviar para o post. */
export function EnviarArquivos({ postagemId }: { postagemId: string }) {
  const router = useRouter()
  const campo = useRef<HTMLInputElement>(null)
  const [lista, setLista] = useState<Andamento[]>([])
  const [enviando, setEnviando] = useState(false)

  async function enviar(arquivos: FileList | null) {
    if (!arquivos?.length) return
    const fila = Array.from(arquivos)
    setLista(fila.map((f) => ({ nome: f.name, pct: 0 })))
    setEnviando(true)
    const muda = (i: number, m: Partial<Andamento>) => setLista((l) => l.map((x, k) => (k === i ? { ...x, ...m } : x)))
    // Um por vez, na ordem escolhida: é a ordem do carrossel.
    for (let i = 0; i < fila.length; i++) {
      const f = fila[i]
      const tipo = tipoDoArquivo(f)
      const erro = erroDoArquivo(tipo, f.size)
      if (erro) {
        muda(i, { erro })
        continue
      }
      const erroEnvio = await enviarArquivo(postagemId, f, tipo, (pct) => muda(i, { pct }))
      muda(i, erroEnvio ? { erro: erroEnvio } : { pct: 100, pronto: true })
    }
    setEnviando(false)
    if (campo.current) campo.current.value = ''
    router.refresh()
  }

  return (
    <div>
      <label className={`btn-primario cursor-pointer ${enviando ? 'pointer-events-none opacity-60' : ''}`}>
        {enviando ? 'Enviando...' : '+ Anexar imagens ou vídeo'}
        <input
          ref={campo}
          type="file"
          multiple
          accept={[...TIPOS_PERMITIDOS, '.heic', '.mov'].join(',')}
          className="sr-only"
          disabled={enviando}
          onChange={(e) => enviar(e.target.files)}
        />
      </label>
      <p className="mt-2 text-xs text-stone-500">Selecione na ordem do carrossel (a 1ª é a capa). Dá para reordenar depois. Até 20 arquivos, 200 MB cada.</p>
      {lista.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm">
          {lista.map((x, i) => (
            <li key={i} className={x.erro ? 'text-red-700' : x.pronto ? 'text-emerald-700' : 'text-stone-600'}>
              {x.pronto ? '✓' : x.erro ? '✗' : `${x.pct}%`} {x.nome}
              {x.erro && ` — ${x.erro}`}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Copia a legenda para colar no Instagram. */
export function CopiarTexto({
  texto,
  rotulo = 'Copiar legenda',
  aviso = '✓ Copiada! Agora é só colar no Instagram',
}: {
  texto: string
  rotulo?: string
  aviso?: string
}) {
  const [copiado, setCopiado] = useState(false)
  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto)
    } catch {
      // Navegadores antigos: seleciona um campo escondido e copia.
      const t = document.createElement('textarea')
      t.value = texto
      document.body.appendChild(t)
      t.select()
      document.execCommand('copy')
      t.remove()
    }
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2500)
  }
  return (
    <button type="button" onClick={copiar} className="btn-primario">
      {copiado ? aviso : rotulo}
    </button>
  )
}

/**
 * Celular: prepara os arquivos e abre a janela de compartilhar do sistema
 * ("Salvar imagens", ou direto no Instagram). Em dois toques porque o iPhone
 * só abre essa janela logo depois de um toque.
 * Computador (sem essa janela): baixa um arquivo de cada vez.
 */
export function SalvarArquivos({ arquivos }: { arquivos: { id: string; nome: string; tipo: string }[] }) {
  const [prontos, setProntos] = useState<File[] | null>(null)
  const [estado, setEstado] = useState<'parado' | 'preparando' | 'erro'>('parado')

  async function preparar() {
    const podeCompartilhar = typeof navigator !== 'undefined' && typeof navigator.canShare === 'function'
    if (!podeCompartilhar) return baixarTodos()
    setEstado('preparando')
    try {
      const files = await Promise.all(
        arquivos.map(async (a, i) => {
          const r = await fetch(`/api/postagens/arquivo/${a.id}`)
          if (!r.ok) throw new Error()
          const ext = a.nome.split('.').pop() ?? 'jpg'
          return new File([await r.blob()], `${i + 1}.${ext}`, { type: a.tipo })
        }),
      )
      if (!navigator.canShare({ files })) return baixarTodos()
      setProntos(files)
      setEstado('parado')
    } catch {
      setEstado('erro')
    }
  }

  function baixarTodos() {
    setEstado('parado')
    arquivos.forEach((a, i) =>
      setTimeout(() => {
        const link = document.createElement('a')
        link.href = `/api/postagens/arquivo/${a.id}?baixar=1`
        link.download = ''
        document.body.appendChild(link)
        link.click()
        link.remove()
      }, i * 700),
    )
  }

  if (arquivos.length === 0) return null
  return (
    <div className="flex flex-wrap items-center gap-2">
      {prontos ? (
        <button
          type="button"
          className="btn-primario"
          onClick={() => navigator.share({ files: prontos }).catch(() => {}).finally(() => setProntos(null))}
        >
          Abrir opções: salvar ou enviar ao Instagram
        </button>
      ) : (
        <button type="button" className="btn-primario" onClick={preparar} disabled={estado === 'preparando'}>
          {estado === 'preparando' ? 'Preparando...' : arquivos.length > 1 ? `Salvar as ${arquivos.length} no celular` : 'Salvar no celular'}
        </button>
      )}
      {estado === 'erro' && <span className="text-sm text-red-700">Não consegui preparar. Use os botões “baixar” de cada imagem.</span>}
    </div>
  )
}

type LinhaPacote = { id: string; titulo: string; estado: 'aguardando' | 'enviando' | 'pronto' | 'pulado' | 'erro'; detalhe?: string }

/** Lê o .zip do pacote no navegador e põe cada imagem no post certo, na ordem. */
export function ImportarPacote() {
  const router = useRouter()
  const [linhas, setLinhas] = useState<LinhaPacote[]>([])
  const [rodando, setRodando] = useState(false)
  const [aviso, setAviso] = useState<{ tom: 'erro' | 'ok'; texto: string } | null>(null)

  async function importar(arquivo: File | undefined) {
    if (!arquivo) return
    setAviso(null)
    setRodando(true)
    try {
      // 1. Abre o .zip aqui mesmo (nada sai do aparelho até o envio de cada imagem).
      const conteudo = unzipSync(new Uint8Array(await arquivo.arrayBuffer()), { filter: (f) => /\.(png|jpe?g)$/i.test(f.name) && !f.name.includes('__MACOSX') })
      const nomes = Object.keys(conteudo)
      const achar = (caminho: string) => nomes.find((n) => n === caminho || n.endsWith('/' + caminho))
      const faltando = POSTS_PACOTE.flatMap((p) => p.arquivos).filter((c) => !achar(c))
      if (faltando.length === POSTS_PACOTE.flatMap((p) => p.arquivos).length) {
        setAviso({ tom: 'erro', texto: 'Este .zip não parece ser o pacote de imagens da entrega (pastas 02 a 05). Nada foi alterado.' })
        return
      }
      // 2. Textos, datas e formatos de cada post (no servidor).
      const r = await aplicarPacoteLancamento()
      if (r.erro || !r.posts) {
        setAviso({ tom: 'erro', texto: r.erro ?? 'Não consegui aplicar os textos.' })
        return
      }
      const enviar = new Map(r.posts.map((p) => [p.id, p.enviar]))
      const lista: LinhaPacote[] = POSTS_PACOTE.map((p) => ({ id: p.id, titulo: p.titulo, estado: enviar.get(p.id) ? 'aguardando' : 'pulado', detalhe: enviar.get(p.id) ? undefined : 'já tinha imagens ou já foi postado — deixei como estava' }))
      setLinhas(lista)
      const muda = (id: string, m: Partial<LinhaPacote>) => setLinhas((l) => l.map((x) => (x.id === id ? { ...x, ...m } : x)))
      // 3. Imagens, uma por vez, na ordem do carrossel.
      let erros = 0
      for (const p of POSTS_PACOTE) {
        if (!enviar.get(p.id)) continue
        muda(p.id, { estado: 'enviando' })
        let problema: string | null = null
        for (const [i, caminho] of p.arquivos.entries()) {
          const nome = achar(caminho)
          if (!nome) {
            problema = `faltou no .zip: ${caminho}`
            continue
          }
          const f = new File([conteudo[nome]], caminho.split('/').slice(-2).join('-'), { type: 'image/png' })
          muda(p.id, { detalhe: `imagem ${i + 1} de ${p.arquivos.length}` })
          const erro = await enviarArquivo(p.id, f, 'image/png', () => {})
          if (erro) {
            problema = erro
            break
          }
        }
        if (problema) erros++
        muda(p.id, problema ? { estado: 'erro', detalhe: problema } : { estado: 'pronto', detalhe: `${p.arquivos.length} imagem(ns)` })
      }
      setAviso(
        erros
          ? { tom: 'erro', texto: `Terminei com ${erros} problema(s) (veja abaixo). Os posts que deram certo já estão prontos; para refazer um post com erro, remova as imagens dele e importe de novo.` }
          : { tom: 'ok', texto: 'Pronto! Textos, datas e imagens no lugar. Confira os posts na lista.' },
      )
      router.refresh()
    } catch {
      setAviso({ tom: 'erro', texto: 'Não consegui abrir o arquivo. Confira se é o .zip do pacote de imagens.' })
    } finally {
      setRodando(false)
    }
  }

  return (
    <div>
      <label className={`btn-primario cursor-pointer ${rodando ? 'pointer-events-none opacity-60' : ''}`}>
        {rodando ? 'Importando... não feche esta tela' : 'Escolher o .zip das imagens'}
        <input type="file" accept=".zip,application/zip" className="sr-only" disabled={rodando} onChange={(e) => importar(e.target.files?.[0])} />
      </label>
      {aviso && (
        <p className={`mt-3 rounded-lg px-4 py-3 text-sm ${aviso.tom === 'erro' ? 'border border-red-200 bg-red-50 text-red-800' : 'border border-emerald-200 bg-emerald-50 text-emerald-800'}`}>{aviso.texto}</p>
      )}
      {linhas.length > 0 && (
        <ul className="mt-4 divide-y divide-stone-100 text-sm">
          {linhas.map((l) => (
            <li key={l.id} className="flex items-center justify-between gap-2 py-2">
              <span className="text-stone-700">{l.titulo}</span>
              <span className={l.estado === 'erro' ? 'text-red-700' : l.estado === 'pronto' ? 'text-emerald-700' : 'text-stone-500'}>
                {{ aguardando: 'na fila', enviando: 'enviando', pronto: '✓', pulado: '—', erro: '✗' }[l.estado]} {l.detalhe}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
