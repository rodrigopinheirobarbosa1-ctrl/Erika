import { notFound } from 'next/navigation'
import Link from '@/components/link'
import { db } from '@/lib/db'
import { exigirAtividades } from '@/lib/auth'
import { formatarDataHora } from '@/lib/formatos'
import { hojeLocal, rotuloDia } from '@/lib/horario'
import { FORMATOS, ROTULO_SITUACAO_POSTAGEM, ehFormato, faltaParaPostar, separarRoteiro, situacaoPostagem } from '@/lib/postagens'
import { Aviso, Cabecalho, Cartao, Etiqueta, LinkBotao } from '@/components/ui'
import { BotaoAcao, BotaoEnviar, Formulario } from '@/components/form'
import { CopiarTexto, EnviarArquivos, SalvarArquivos } from '@/components/postagem'
import { FormularioPostagem } from '@/components/formulario-postagem'
import { desfazerPostada, excluirPostagem, marcarPostada, moverArquivo, removerArquivo } from '../actions'

const TOM = { POSTADA: 'verde', ATRASADA: 'vermelho', HOJE: 'amarelo', PROXIMA: 'azul', FUTURA: 'cinza' } as const
const mb = (b: number) => `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} MB`

export default async function Post({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ salvo?: string; postado?: string }> }) {
  await exigirAtividades()
  const { id } = await params
  const { salvo, postado } = await searchParams
  const p = await db.postagem.findUnique({
    where: { id },
    include: { arquivos: { orderBy: [{ ordem: 'asc' }, { criadoEm: 'asc' }] }, atividade: { select: { id: true, titulo: true } } },
  })
  if (!p || !p.ativo) notFound()
  const atividades = await db.atividade.findMany({
    where: { ativo: true, OR: [{ feitaEm: null }, ...(p.atividadeId ? [{ id: p.atividadeId }] : [])] },
    orderBy: [{ data: 'asc' }, { ordem: 'asc' }],
    select: { id: true, titulo: true, data: true },
  })
  const hoje = hojeLocal()
  const s = situacaoPostagem(p, hoje)
  const { orientacoes, roteiro } = separarRoteiro(p.observacao)
  const falta = faltaParaPostar({ formato: p.formato, legenda: p.legenda, arquivos: p.arquivos.length })
  const armazenamento = Boolean(process.env.BLOB_READ_WRITE_TOKEN)

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Cabecalho
        titulo={p.titulo}
        descricao={`${rotuloDia(p.data.toISOString().slice(0, 10))} · ${ehFormato(p.formato) ? FORMATOS[p.formato] : p.formato}${p.atividade ? ` · atividade: ${p.atividade.titulo}` : ''}`}
        acoes={
          <>
            {p.atividade && <LinkBotao href={`/sistema/atividades/${p.atividade.id}`}>Ver atividade</LinkBotao>}
            <LinkBotao href="/sistema/instagram">Todos os posts</LinkBotao>
          </>
        }
      />

      {salvo && <Aviso tom="verde">Post salvo.</Aviso>}
      {postado && p.postadaEm && (
        <Aviso tom="verde">Postado! 🎉{postado === 'atividade' && ' A atividade correspondente também foi marcada como feita.'}</Aviso>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Etiqueta tom={TOM[s]}>{ROTULO_SITUACAO_POSTAGEM[s]}</Etiqueta>
        {!p.postadaEm && (falta.length ? <span className="text-sm text-amber-700">Falta: {falta.join(' e ')}</span> : <span className="text-sm text-emerald-700">Pronto para postar</span>)}
      </div>

      {/* ------------------------------------------------ PARA POSTAR (passo a passo) */}
      <Cartao titulo="1. Imagens (na ordem do carrossel)">
        {p.arquivos.length === 0 ? (
          <p className="text-sm text-stone-500">Nenhuma imagem anexada ainda.</p>
        ) : (
          <>
            <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {p.arquivos.map((a, i) => (
                <li key={a.id} className="overflow-hidden rounded-lg border border-stone-200 bg-white">
                  <div className="relative aspect-[4/5] bg-stone-100">
                    {a.tipo.startsWith('image/') && !a.tipo.includes('hei') ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`/api/postagens/arquivo/${a.id}`} alt={`Imagem ${i + 1}`} className="h-full w-full object-cover" loading="lazy" />
                    ) : a.tipo.startsWith('video/') ? (
                      <video src={`/api/postagens/arquivo/${a.id}`} controls preload="metadata" className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full items-center justify-center p-2 text-center text-xs text-stone-500">{a.nome}</span>
                    )}
                    <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-xs font-semibold text-white">{i + 1}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1 p-2">
                    <a href={`/api/postagens/arquivo/${a.id}?baixar=1`} className="text-xs text-marca-700 underline">
                      baixar
                    </a>
                    <span className="text-xs text-stone-400">· {mb(a.tamanho)}</span>
                    {!p.postadaEm && (
                      <span className="ml-auto flex gap-1">
                        {i > 0 && (
                          <Formulario action={moverArquivo.bind(null, a.id, 'subir')}>
                            <BotaoAcao>◀</BotaoAcao>
                          </Formulario>
                        )}
                        {i < p.arquivos.length - 1 && (
                          <Formulario action={moverArquivo.bind(null, a.id, 'descer')}>
                            <BotaoAcao>▶</BotaoAcao>
                          </Formulario>
                        )}
                        <Formulario action={removerArquivo.bind(null, a.id)}>
                          <BotaoAcao variante="perigo" confirmar="Remover este arquivo do post?">
                            ✕
                          </BotaoAcao>
                        </Formulario>
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-4">
              <SalvarArquivos arquivos={p.arquivos.map((a) => ({ id: a.id, nome: a.nome, tipo: a.tipo }))} />
              <p className="mt-2 text-xs text-stone-500">No celular, abre a janela de compartilhar: toque em “Salvar imagens” (ou escolha o Instagram direto).</p>
            </div>
          </>
        )}
        <div id="arquivos" className="mt-5 border-t border-stone-100 pt-4">
          {armazenamento ? (
            <EnviarArquivos postagemId={p.id} />
          ) : (
            <Aviso tom="amarelo">O armazenamento de imagens ainda não foi ligado na Vercel. Assim que for ligado, o botão de anexar aparece aqui.</Aviso>
          )}
        </div>
      </Cartao>

      <Cartao titulo="2. Legenda">
        {p.legenda ? (
          <>
            <p className="whitespace-pre-wrap rounded-lg bg-stone-50 p-3 text-sm text-stone-800">{p.legenda}</p>
            <div className="mt-3">
              <CopiarTexto texto={p.legenda} />
            </div>
          </>
        ) : (
          <p className="text-sm text-stone-500">Sem legenda ainda — escreva em “Editar texto e data”, logo abaixo.</p>
        )}
        {orientacoes && (
          <div className="mt-4">
            <p className="rotulo">Orientações</p>
            <p className="whitespace-pre-wrap text-sm text-stone-700">{orientacoes}</p>
          </div>
        )}
        {roteiro && (
          <div className="mt-4">
            <p className="rotulo">Roteiro para o teleprompter</p>
            <p className="whitespace-pre-wrap rounded-lg bg-stone-50 p-3 text-sm text-stone-800">{roteiro}</p>
            <div className="mt-3">
              <CopiarTexto texto={roteiro} rotulo="Copiar roteiro" aviso="✓ Copiado! Agora é só colar no teleprompter" />
            </div>
          </div>
        )}
      </Cartao>

      <Cartao titulo="3. Depois de postar">
        {p.postadaEm ? (
          <div className="text-sm text-stone-600">
            Postado em {formatarDataHora(p.postadaEm)} por {p.postadaPorNome}.
            <Formulario action={desfazerPostada.bind(null, p.id)} className="mt-2">
              <BotaoEnviar variante="secundario">Desfazer</BotaoEnviar>
            </Formulario>
          </div>
        ) : (
          <Formulario action={marcarPostada.bind(null, p.id)}>
            <p className="mb-3 text-sm text-stone-600">Confira: nome, “Psicóloga” e CRP na arte; nenhuma promessa de resultado; nada de paciente.</p>
            <BotaoEnviar variante="secundario">○ Marcar como postado</BotaoEnviar>
          </Formulario>
        )}
      </Cartao>

      {/* ------------------------------------------------ PREPARAR */}
      <Cartao titulo="Editar texto e data">
        <details open={!p.legenda}>
          <summary className="cursor-pointer text-sm text-marca-700">Abrir</summary>
          <div className="mt-4">
            <FormularioPostagem p={p} atividades={atividades} />
            <Formulario action={excluirPostagem.bind(null, p.id)} className="mt-5 border-t border-stone-100 pt-4">
              <BotaoEnviar variante="perigo" confirmar="Excluir este post e apagar as imagens dele?">
                Excluir post
              </BotaoEnviar>
            </Formulario>
          </div>
        </details>
      </Cartao>
      <p className="text-center text-xs text-stone-400">
        Criado por {p.criadoPorNome} em {formatarDataHora(p.criadoEm)} · <Link href="/sistema/instagram" className="underline">voltar à lista</Link>
      </p>
    </div>
  )
}
