'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { dataPublica, ehVideo, tituloPublico, urlArquivoPublico, type ArquivoPublico, type PostPublico } from '@/lib/postagens-publicas'

type Perfil = { nome: string; linha: string; bio: string; instagram: string }

/**
 * Réplica do perfil do Instagram na página inicial: cabeçalho, destaques
 * (bolinhas), grade de posts e janelas de post e de stories. Só recebe posts
 * já marcados como postados no sistema.
 */
export function InstagramSite({
  feed,
  videos = [],
  destaques,
  perfil,
}: {
  feed: PostPublico[]
  videos?: PostPublico[]
  destaques: PostPublico[]
  perfil: Perfil
}) {
  const [post, setPost] = useState<number | null>(null)
  // Abas como no perfil: "Posts" (a grade, com a logo em mosaico) e "Vídeos" (Reels).
  // Sem nenhum vídeo postado, as abas nem aparecem.
  const [aba, setAba] = useState<'posts' | 'videos'>('posts')
  const lista = aba === 'videos' && videos.length > 0 ? videos : feed
  const emVideos = lista === videos && videos.length > 0
  const [story, setStory] = useState<number | null>(null)
  const linkPerfil = perfil.instagram ? `https://www.instagram.com/${perfil.instagram}/` : null

  return (
    <div className="mx-auto max-w-2xl">
      {/* Cabeçalho do perfil (centralizado a partir do tablet) */}
      <div className="flex items-center gap-5 px-1 sm:justify-center sm:gap-8">
        <span className="shrink-0 rounded-full bg-gradient-to-tr from-terracota via-nude to-terracota-escuro p-[3px]">
          <span className="block rounded-full bg-creme p-[3px]">
            <Image src="/img/logo.png" alt="" width={96} height={96} className="h-20 w-20 rounded-full sm:h-24 sm:w-24" />
          </span>
        </span>
        <div className="min-w-0">
          <p className="font-semibold text-cacau">{perfil.instagram ? perfil.instagram : perfil.nome}</p>
          <p className="text-sm text-tinta/80">
            {/* CFP: nome + Psicóloga + CRP sempre juntos, mesmo quando o título é o @ */}
            {perfil.instagram ? `${perfil.nome} · ` : ''}
            {perfil.linha}
          </p>
          <p className="mt-1 text-sm text-tinta/70">{perfil.bio}</p>
          <p className="mt-2 text-sm text-tinta/70">
            <strong className="text-cacau">{feed.length + videos.length}</strong> {feed.length + videos.length === 1 ? 'publicação' : 'publicações'}
          </p>
          {linkPerfil && (
            <a href={linkPerfil} target="_blank" rel="noopener noreferrer" className="btn-site mt-3 !px-5 !py-2 text-sm">
              Seguir no Instagram
            </a>
          )}
        </div>
      </div>

      {/* Destaques */}
      {destaques.length > 0 && (
        <div className="mt-8 overflow-x-auto px-1 pb-2">
          {/* w-max + mx-auto: centraliza quando cabe; no celular, se não couber, rola de lado. */}
          <ul className="mx-auto flex w-max gap-4 sm:gap-6" aria-label="Destaques">
            {destaques.map((d, i) => (
              <li key={d.id} className="shrink-0">
                <button type="button" onClick={() => setStory(i)} className="group flex w-[5rem] flex-col sm:w-24 items-center gap-1.5 text-center">
                  <span className="rounded-full p-[2px] ring-1 ring-nude transition group-hover:ring-terracota">
                    {/* A capa é uma imagem alta (1080x1920) com o nome no meio: aproxima o centro para o nome encher a bolinha. */}
                    <span className="block h-[4.5rem] w-[4.5rem] overflow-hidden rounded-full sm:h-20 sm:w-20">
                      <Miniatura arquivo={d.arquivos[0]} sizes="160px" classe="h-full w-full scale-[1.45] object-cover" />
                    </span>
                  </span>
                  <span className="w-full truncate text-xs text-tinta/80">{tituloPublico(d.titulo)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Abas: Posts | Vídeos */}
      {videos.length > 0 && (
        <div className="mt-6 flex justify-center gap-10 border-t border-nude" role="tablist" aria-label="Escolher entre posts e vídeos">
          {(
            [
              ['posts', 'Posts', <IconeGrade key="g" />],
              ['videos', 'Vídeos', <IconeReels key="r" />],
            ] as const
          ).map(([valor, rotulo, icone]) => (
            <button
              key={valor}
              type="button"
              role="tab"
              aria-selected={aba === valor}
              onClick={() => {
                setAba(valor)
                setPost(null)
              }}
              className={`-mt-px flex items-center gap-2 border-t-2 px-2 py-3 text-xs font-semibold uppercase tracking-widest transition ${
                aba === valor ? 'border-cacau text-cacau' : 'border-transparent text-tinta/50 hover:text-tinta/80'
              }`}
            >
              {icone}
              {rotulo}
            </button>
          ))}
        </div>
      )}

      {/* Grade de posts ou de vídeos */}
      {lista.length > 0 && (
        <ul className={`grid grid-cols-3 gap-[3px] pt-[3px] ${videos.length > 0 ? '' : 'mt-6 border-t border-nude'}`}>
          {lista.map((p, i) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => setPost(i)}
                className={`group relative block w-full overflow-hidden bg-nude/40 ${emVideos ? 'aspect-[9/16]' : 'aspect-[4/5]'}`}
                aria-label={`Abrir post: ${tituloPublico(p.titulo)}`}
              >
                <Miniatura arquivo={p.arquivos[0]} sizes="(min-width: 768px) 256px, 34vw" classe="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
                <span className="absolute inset-0 bg-cacau/0 transition group-hover:bg-cacau/15" aria-hidden="true" />
                {p.arquivos.length > 1 && <IconeCarrossel />}
                {ehVideo(p.arquivos[0].tipo) && <IconeVideo />}
              </button>
            </li>
          ))}
        </ul>
      )}

      {post !== null && (
        <JanelaPost
          post={lista[post]}
          perfil={perfil}
          anterior={post > 0 ? () => setPost(post - 1) : undefined}
          proximo={post < lista.length - 1 ? () => setPost(post + 1) : undefined}
          fechar={() => setPost(null)}
        />
      )}
      {story !== null && (
        <JanelaStories
          destaque={destaques[story]}
          proximoDestaque={story < destaques.length - 1 ? () => setStory(story + 1) : undefined}
          fechar={() => setStory(null)}
        />
      )}
    </div>
  )
}

function IconeGrade() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" />
      <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
    </svg>
  )
}

function IconeReels() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M3 8h18M8 3l3 5M14 3l3 5" />
      <path d="M10 11.5v5l4.5-2.5z" fill="currentColor" stroke="none" />
    </svg>
  )
}

function Miniatura({ arquivo, classe, sizes }: { arquivo: ArquivoPublico; classe: string; sizes: string }) {
  if (ehVideo(arquivo.tipo)) return <video src={urlArquivoPublico(arquivo)} className={classe} muted playsInline preload="metadata" />
  // Passa pelo otimizador de imagens: o navegador recebe uma cópia já reduzida
  // (nítida e leve) em vez do PNG original de 1080 px espremido em poucos pixels.
  return <Image src={urlArquivoPublico(arquivo)} alt="" width={1080} height={1350} sizes={sizes} className={classe} />
}

/** Trava a rolagem da página e fecha com Esc enquanto uma janela está aberta. */
function useJanela(fechar: () => void, teclas?: (e: KeyboardEvent) => void) {
  useEffect(() => {
    const antes = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fechar()
      else teclas?.(e)
    }
    window.addEventListener('keydown', aoTeclar)
    return () => {
      document.body.style.overflow = antes
      window.removeEventListener('keydown', aoTeclar)
    }
  }, [fechar, teclas])
}

function JanelaPost({
  post,
  perfil,
  anterior,
  proximo,
  fechar,
}: {
  post: PostPublico
  perfil: Perfil
  anterior?: () => void
  proximo?: () => void
  fechar: () => void
}) {
  const trilho = useRef<HTMLDivElement>(null)
  const [atual, setAtual] = useState(0)
  const total = post.arquivos.length

  useEffect(() => {
    setAtual(0)
    trilho.current?.scrollTo({ left: 0 })
  }, [post.id])

  const irPara = useCallback((i: number) => {
    const t = trilho.current
    if (t) t.scrollTo({ left: i * t.clientWidth, behavior: 'smooth' })
  }, [])
  const teclas = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') atual < total - 1 ? irPara(atual + 1) : proximo?.()
      if (e.key === 'ArrowLeft') atual > 0 ? irPara(atual - 1) : anterior?.()
    },
    [atual, total, irPara, proximo, anterior],
  )
  useJanela(fechar, teclas)

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-0 sm:p-6" role="dialog" aria-modal="true" aria-label={tituloPublico(post.titulo)} onClick={fechar}>
      <button type="button" onClick={fechar} className="absolute right-3 top-3 z-10 rounded-full p-2 text-3xl leading-none text-white" aria-label="Fechar">
        ×
      </button>
      {anterior && <Seta lado="esquerda" onClick={anterior} rotulo="Post anterior" fora />}
      {proximo && <Seta lado="direita" onClick={proximo} rotulo="Próximo post" fora />}

      <div
        className="flex max-h-full w-full max-w-5xl flex-col overflow-y-auto bg-white sm:max-h-[92vh] sm:flex-row sm:overflow-hidden sm:rounded-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Imagens (carrossel) */}
        <div className="relative bg-black sm:w-[58%] sm:shrink-0">
          <div
            ref={trilho}
            className="flex aspect-[4/5] snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            onScroll={(e) => setAtual(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          >
            {post.arquivos.map((a, i) => (
              <div key={a.id} className="h-full w-full shrink-0 snap-center">
                {ehVideo(a.tipo) ? (
                  <video src={urlArquivoPublico(a)} className="h-full w-full object-contain" controls playsInline />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={urlArquivoPublico(a)}
                    alt={`${tituloPublico(post.titulo)}${total > 1 ? ` (imagem ${i + 1} de ${total})` : ''}`}
                    className="h-full w-full object-contain"
                  />
                )}
              </div>
            ))}
          </div>
          {total > 1 && (
            <>
              {atual > 0 && <Seta lado="esquerda" onClick={() => irPara(atual - 1)} rotulo="Imagem anterior" />}
              {atual < total - 1 && <Seta lado="direita" onClick={() => irPara(atual + 1)} rotulo="Próxima imagem" />}
              <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5" aria-hidden="true">
                {post.arquivos.map((a, i) => (
                  <span key={a.id} className={`h-1.5 w-1.5 rounded-full ${i === atual ? 'bg-white' : 'bg-white/45'}`} />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Legenda */}
        <div className="flex flex-1 flex-col sm:min-h-0">
          <div className="flex items-center gap-3 border-b border-stone-100 px-4 py-3">
            <Image src="/img/logo.png" alt="" width={32} height={32} className="h-8 w-8 rounded-full" />
            <span className="text-sm font-semibold text-cacau">{perfil.instagram || perfil.nome}</span>
          </div>
          <div className="flex-1 px-4 py-4 sm:overflow-y-auto">
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-stone-800">{post.legenda}</p>
          </div>
          <p className="border-t border-stone-100 px-4 py-3 text-xs uppercase tracking-wide text-stone-400">{dataPublica(post.postadaEm)}</p>
        </div>
      </div>
    </div>
  )
}

const DURACAO_STORY = 6000

/**
 * Destaque: a imagem 1 é a CAPA da bolinha (no Instagram ela não é postada como
 * story); os stories são as seguintes. Com uma imagem só, ela é capa e story.
 */
export const storiesDoDestaque = (arquivos: ArquivoPublico[]) => (arquivos.length > 1 ? arquivos.slice(1) : arquivos)

function JanelaStories({ destaque, proximoDestaque, fechar }: { destaque: PostPublico; proximoDestaque?: () => void; fechar: () => void }) {
  const [atual, setAtual] = useState(0)
  const [pausado, setPausado] = useState(false)
  const slides = storiesDoDestaque(destaque.arquivos)
  const total = slides.length
  const arquivo = slides[Math.min(atual, total - 1)]

  useEffect(() => setAtual(0), [destaque.id])

  const avancar = useCallback(() => {
    if (atual < total - 1) setAtual(atual + 1)
    else if (proximoDestaque) proximoDestaque()
    else fechar()
  }, [atual, total, proximoDestaque, fechar])
  const voltar = useCallback(() => setAtual((a) => Math.max(0, a - 1)), [])

  // Imagem passa sozinha (como no Instagram); vídeo passa quando termina.
  useEffect(() => {
    if (pausado || ehVideo(arquivo.tipo)) return
    const t = setTimeout(avancar, DURACAO_STORY)
    return () => clearTimeout(t)
  }, [atual, pausado, arquivo.tipo, avancar])

  const teclas = useCallback((e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') avancar()
    if (e.key === 'ArrowLeft') voltar()
  }, [avancar, voltar])
  useJanela(fechar, teclas)

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90" role="dialog" aria-modal="true" aria-label={`Destaque: ${tituloPublico(destaque.titulo)}`}>
      <div className="relative aspect-[9/16] h-full max-h-[100dvh] w-auto max-w-full overflow-hidden bg-black sm:h-[90vh] sm:rounded-xl">
        {ehVideo(arquivo.tipo) ? (
          <video key={arquivo.id} src={urlArquivoPublico(arquivo)} className="h-full w-full object-contain" autoPlay playsInline onEnded={avancar} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={arquivo.id} src={urlArquivoPublico(arquivo)} alt={`${tituloPublico(destaque.titulo)} (${atual + 1} de ${total})`} className="h-full w-full object-contain" />
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/55 to-transparent" aria-hidden="true" />
        {/* Barrinhas de progresso */}
        <div className="absolute left-0 right-0 top-0 flex gap-1 p-2" aria-hidden="true">
          {slides.map((a, i) => (
            <span key={a.id} className="h-0.5 flex-1 overflow-hidden rounded bg-white/35">
              <span
                key={`${a.id}-${atual}-${pausado}`}
                className={`block h-full bg-white ${i < atual ? 'w-full' : i > atual ? 'w-0' : pausado ? 'w-1/2' : 'animacao-story'}`}
                style={i === atual && !pausado ? { animationDuration: `${DURACAO_STORY}ms` } : undefined}
              />
            </span>
          ))}
        </div>
        <div className="absolute left-0 right-0 top-4 flex items-center gap-2 px-3 pt-1 text-sm font-semibold text-white drop-shadow">
          {tituloPublico(destaque.titulo)}
        </div>

        {/* Toque na esquerda volta, na direita avança; segurar pausa */}
        <button
          type="button"
          className="absolute inset-y-0 left-0 w-1/3"
          aria-label="Anterior"
          onClick={voltar}
          onPointerDown={() => setPausado(true)}
          onPointerUp={() => setPausado(false)}
          onPointerLeave={() => setPausado(false)}
        />
        <button
          type="button"
          className="absolute inset-y-0 right-0 w-2/3"
          aria-label="Próximo"
          onClick={avancar}
          onPointerDown={() => setPausado(true)}
          onPointerUp={() => setPausado(false)}
          onPointerLeave={() => setPausado(false)}
        />
        <button type="button" onClick={fechar} className="absolute right-2 top-6 z-10 p-2 text-3xl leading-none text-white drop-shadow" aria-label="Fechar">
          ×
        </button>
      </div>
    </div>
  )
}

function Seta({ lado, onClick, rotulo, fora = false }: { lado: 'esquerda' | 'direita'; onClick: () => void; rotulo: string; fora?: boolean }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      aria-label={rotulo}
      className={`absolute top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-lg text-stone-700 shadow ${
        lado === 'esquerda' ? 'left-2' : 'right-2'
      } ${fora ? 'hidden sm:flex sm:h-10 sm:w-10' : ''}`}
    >
      {lado === 'esquerda' ? '‹' : '›'}
    </button>
  )
}

const IconeCarrossel = () => (
  <svg viewBox="0 0 24 24" className="absolute right-2 top-2 h-5 w-5 text-white drop-shadow" fill="currentColor" aria-label="Carrossel">
    <path d="M8 3h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-5 5v12a1 1 0 0 0 1 1h12v-2H5V8H3z" />
  </svg>
)
const IconeVideo = () => (
  <svg viewBox="0 0 24 24" className="absolute right-2 top-2 h-5 w-5 text-white drop-shadow" fill="currentColor" aria-label="Vídeo">
    <path d="M8 5v14l11-7z" />
  </svg>
)
