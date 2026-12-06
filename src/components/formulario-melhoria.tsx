'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { MAXIMO_PRINTS, OUTRA_PAGINA, PAGINAS, PRIORIDADES } from '@/lib/pedidos-melhoria'

type Print = { arquivo: Blob; nome: string; previa: string }

/** Reduz o print no navegador (no máximo 1600 px, JPG) para o envio ficar leve. */
async function reduzir(arquivo: File): Promise<Blob> {
  const imagem = await createImageBitmap(arquivo)
  const escala = Math.min(1, 1600 / Math.max(imagem.width, imagem.height))
  const tela = document.createElement('canvas')
  tela.width = Math.round(imagem.width * escala)
  tela.height = Math.round(imagem.height * escala)
  const ctx = tela.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, tela.width, tela.height)
  ctx.drawImage(imagem, 0, 0, tela.width, tela.height)
  return new Promise((ok, falha) => tela.toBlob((b) => (b ? ok(b) : falha(new Error('falhou'))), 'image/jpeg', 0.82))
}

export function FormularioMelhoria() {
  const router = useRouter()
  const formulario = useRef<HTMLFormElement>(null)
  const [pagina, setPagina] = useState('')
  const [prints, setPrints] = useState<Print[]>([])
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)

  async function adicionar(arquivos: File[]) {
    setErro(null)
    const imagens = arquivos.filter((a) => a.type.startsWith('image/'))
    if (!imagens.length) return
    const livres = MAXIMO_PRINTS - prints.length
    if (livres <= 0) return setErro(`No máximo ${MAXIMO_PRINTS} prints por pedido.`)
    const novos: Print[] = []
    for (const a of imagens.slice(0, livres)) {
      try {
        const arquivo = await reduzir(a)
        novos.push({ arquivo, nome: (a.name || 'print').replace(/\.[a-z0-9]{2,5}$/i, '') + '.jpg', previa: URL.createObjectURL(arquivo) })
      } catch {
        setErro(`Não consegui abrir "${a.name}". Tente outra imagem (PNG ou JPG).`)
      }
    }
    if (imagens.length > livres) setErro(`Só cabem ${MAXIMO_PRINTS} prints: usei os primeiros.`)
    setPrints((p) => [...p, ...novos])
  }

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErro(null)
    setOk(null)
    const dados = new FormData(e.currentTarget)
    dados.delete('arquivos')
    for (const p of prints) dados.append('prints', p.arquivo, p.nome)
    setEnviando(true)
    try {
      const r = await fetch('/api/melhorias', { method: 'POST', body: dados })
      const corpo = (await r.json().catch(() => ({}))) as { erro?: string; numero?: number }
      if (!r.ok) return setErro(corpo.erro ?? 'Não consegui enviar. Tente de novo.')
      formulario.current?.reset()
      setPagina('')
      prints.forEach((p) => URL.revokeObjectURL(p.previa))
      setPrints([])
      setOk(`Pedido nº ${corpo.numero} enviado. Ele aparece na lista abaixo e o Rodrigo é avisado no menu.`)
      router.refresh()
    } catch {
      setErro('Sem conexão. Confira a internet e tente de novo.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form
      ref={formulario}
      onSubmit={enviar}
      onPaste={(e) => {
        const arquivos = [...e.clipboardData.files]
        if (arquivos.some((a) => a.type.startsWith('image/'))) {
          e.preventDefault()
          adicionar(arquivos)
        }
      }}
      className="space-y-4"
    >
      {erro && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{erro}</div>}
      {ok && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{ok}</div>}

      <label className="block">
        <span className="text-sm font-medium text-stone-700">1. Dê um nome curto ao pedido</span>
        <input name="titulo" maxLength={150} required placeholder='Ex.: "Botão do WhatsApp maior no celular"' className="campo mt-1" />
      </label>

      <label className="block">
        <span className="text-sm font-medium text-stone-700">2. Onde fica o que você quer mudar?</span>
        <select name="pagina" required value={pagina} onChange={(e) => setPagina(e.target.value)} className="campo mt-1">
          <option value="">Escolha…</option>
          {PAGINAS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
          <option value={OUTRA_PAGINA}>{OUTRA_PAGINA}…</option>
        </select>
      </label>
      {pagina === OUTRA_PAGINA && (
        <label className="block">
          <span className="text-sm font-medium text-stone-700">Qual lugar?</span>
          <input name="paginaOutra" maxLength={200} required placeholder="Ex.: e-mail de lembrete, página de privacidade…" className="campo mt-1" />
        </label>
      )}

      <label className="block">
        <span className="text-sm font-medium text-stone-700">3. Como está hoje? (o que acontece, o que incomoda)</span>
        <textarea name="hoje" rows={3} maxLength={5000} placeholder="Ex.: no celular o botão fica pequeno e escondido no canto." className="campo mt-1" />
      </label>

      <label className="block">
        <span className="text-sm font-medium text-stone-700">4. Como você gostaria que ficasse?</span>
        <textarea name="desejado" rows={4} maxLength={5000} required placeholder="Ex.: um botão verde grande, fixo embaixo da tela, escrito “Agende pelo WhatsApp”." className="campo mt-1" />
      </label>

      <fieldset>
        <legend className="text-sm font-medium text-stone-700">5. É urgente?</legend>
        <div className="mt-1 flex flex-wrap gap-4">
          {Object.entries(PRIORIDADES).map(([valor, p]) => (
            <label key={valor} className="flex items-center gap-2 text-sm text-stone-700">
              <input type="radio" name="prioridade" value={valor} defaultChecked={valor === 'IMPORTANTE'} required />
              {p.nome}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <p className="text-sm font-medium text-stone-700">6. Prints da tela (opcional, até {MAXIMO_PRINTS})</p>
        <p className="text-xs text-stone-500">
          Escolha as imagens ou, no computador, tire o print e cole aqui com Ctrl+V. Antes, confira que não aparece nome nem dado de paciente.
        </p>
        <input
          name="arquivos"
          type="file"
          accept="image/*"
          multiple
          disabled={prints.length >= MAXIMO_PRINTS}
          onChange={(e) => {
            adicionar([...(e.target.files ?? [])])
            e.target.value = ''
          }}
          className="mt-2 block text-sm"
        />
        {prints.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-3">
            {prints.map((p, i) => (
              <li key={p.previa} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element -- prévia local */}
                <img src={p.previa} alt={`Print ${i + 1}`} className="h-24 w-auto rounded border border-stone-200" />
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(p.previa)
                    setPrints((lista) => lista.filter((x) => x !== p))
                  }}
                  className="absolute -right-2 -top-2 rounded-full bg-white px-1.5 text-xs text-red-700 shadow ring-1 ring-stone-200"
                  aria-label={`Tirar o print ${i + 1}`}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button type="submit" disabled={enviando} className="btn-primario">
        {enviando ? 'Enviando…' : 'Enviar pedido'}
      </button>
    </form>
  )
}
