'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { upload } from '@vercel/blob/client'
import { caminhoNoBlob, erroDoArquivo, TIPOS_PERMITIDOS } from '@/lib/postagens'
import { registrarArquivo } from '@/app/sistema/(restrito)/instagram/actions'

// Alguns celulares não informam o tipo de foto HEIC/vídeo MOV: deduz pela extensão.
function tipoDoArquivo(f: File): string {
  if (f.type) return f.type
  const ext = f.name.split('.').pop()?.toLowerCase()
  return { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif', mp4: 'video/mp4', mov: 'video/quicktime' }[ext ?? ''] ?? ''
}

type Andamento = { nome: string; pct: number; erro?: string; pronto?: boolean }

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
      try {
        const r = await upload(caminhoNoBlob(postagemId, f.name, tipo), f, {
          access: 'private',
          handleUploadUrl: '/api/postagens/upload',
          clientPayload: postagemId,
          contentType: tipo,
          multipart: f.size > 20 * 1024 * 1024,
          onUploadProgress: (p) => muda(i, { pct: Math.round(p.percentage) }),
        })
        const salvo = await registrarArquivo(postagemId, { pathname: r.pathname, nome: f.name })
        muda(i, salvo.erro ? { erro: salvo.erro } : { pct: 100, pronto: true })
      } catch (e) {
        muda(i, { erro: e instanceof Error ? e.message : 'Falhou o envio.' })
      }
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
export function CopiarTexto({ texto, rotulo = 'Copiar legenda' }: { texto: string; rotulo?: string }) {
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
      {copiado ? '✓ Copiada! Agora é só colar no Instagram' : rotulo}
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
