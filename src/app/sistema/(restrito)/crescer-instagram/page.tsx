import type { ReactNode } from 'react'
import { exigirAtividades } from '@/lib/auth'
import { hojeLocal, rotuloDia } from '@/lib/horario'
import {
  BUSCAS_PARA_ACHAR_MAIS,
  CALENDARIO_REELS,
  COMENTARIOS,
  DICAS_REELS,
  MENSAGENS_PARCEIROS,
  PARCEIROS,
  PERFIS_PARA_INTERAGIR,
  REGRAS_COMENTARIOS,
  REGRAS_PARCERIA,
  ROTINA,
  linkInstagram,
  type Perfil,
} from '@/lib/crescimento-instagram'
import { Aviso, Cabecalho, Cartao, Etiqueta } from '@/components/ui'
import { CopiarTexto } from '@/components/copiar-texto'

// Plano para atrair público novo no Instagram. Conteúdo fixo, em
// src/lib/crescimento-instagram.ts. Nada de dados de pacientes.

const SECOES = [
  ['rotina', 'Rotina'],
  ['reels', 'Calendário de Reels'],
  ['seguir', 'Perfis para seguir e comentar'],
  ['comentarios', 'Comentários prontos'],
  ['parceiros', 'Parceiros em Brasília'],
  ['mensagens', 'Mensagens de abordagem'],
] as const

function Arroba({ p }: { p: Perfil }) {
  return (
    <a href={linkInstagram(p.arroba)} target="_blank" rel="noopener noreferrer" className="font-medium text-marca-700 underline-offset-2 hover:underline">
      @{p.arroba}
    </a>
  )
}

function Lista({ itens }: { itens: readonly string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm text-stone-700">
      {itens.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  )
}

function Secao({ id, titulo, children }: { id: string; titulo: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 space-y-3">
      <h2 className="font-serif text-xl font-semibold text-cacau">{titulo}</h2>
      {children}
    </section>
  )
}

export default async function CrescerInstagram() {
  await exigirAtividades()
  const hoje = hojeLocal()
  // O próximo Reels (hoje ou o primeiro depois de hoje) já vem aberto.
  const proximo = CALENDARIO_REELS.find((r) => r.data >= hoje)?.data

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Cabecalho
        titulo="Crescer no Instagram"
        descricao="Como atrair mães e gestantes que ainda não seguem o perfil: Reels, perfis para interagir, comentários prontos e parcerias em Brasília."
      />

      <nav className="flex flex-wrap gap-2 text-sm">
        {SECOES.map(([id, nome]) => (
          <a key={id} href={`#${id}`} className="rounded-full bg-marca-50 px-3 py-1 text-marca-700 hover:bg-marca-100">
            {nome}
          </a>
        ))}
      </nav>

      <Aviso>
        Por que só os seguidores antigos curtem? O Instagram mostra os posts da grade principalmente para quem já segue. Quem traz gente nova são os{' '}
        <strong>Reels</strong>, os <strong>compartilhamentos</strong>, os <strong>comentários em outros perfis</strong> e as <strong>parcerias</strong>.
        Este plano junta as quatro coisas.
      </Aviso>

      <Secao id="rotina" titulo="Rotina">
        <Cartao titulo="Todo dia (15 minutos)">
          <Lista itens={ROTINA.diaria} />
        </Cartao>
        <Cartao titulo="Toda semana">
          <Lista itens={ROTINA.semanal} />
        </Cartao>
        <Cartao titulo="Todo mês">
          <Lista itens={ROTINA.mensal} />
        </Cartao>
      </Secao>

      <Secao id="reels" titulo="Calendário de Reels (30 dias)">
        <Cartao titulo="Para o Reels chegar a quem não segue">
          <Lista itens={DICAS_REELS} />
        </Cartao>
        <div className="space-y-2">
          {CALENDARIO_REELS.map((r) => (
            <details key={r.data} className="cartao group" open={r.data === proximo}>
              <summary className="flex cursor-pointer flex-wrap items-center gap-2 px-4 py-3">
                <span className="w-24 shrink-0 text-sm font-semibold text-stone-500">{rotuloDia(r.data)}</span>
                <span className="flex-1 font-medium text-stone-800">{r.tema}</span>
                {r.data < hoje && <Etiqueta>passou</Etiqueta>}
                {r.data === hoje && <Etiqueta tom="amarelo">hoje</Etiqueta>}
              </summary>
              <div className="space-y-2 border-t border-stone-100 px-4 py-3 text-sm text-stone-700">
                <p>
                  <strong>Texto na tela (gancho):</strong> “{r.gancho}”
                </p>
                <p>
                  <strong>Formato:</strong> {r.formato}
                </p>
                <div>
                  <strong>Roteiro:</strong>
                  <Lista itens={r.roteiro} />
                </div>
                <p>
                  <strong>Primeira linha da legenda:</strong> {r.legenda}
                </p>
                {r.observacao && <p className="text-stone-500">{r.observacao}</p>}
              </div>
            </details>
          ))}
        </div>
      </Secao>

      <Secao id="seguir" titulo="Perfis para seguir, interagir e comentar">
        {PERFIS_PARA_INTERAGIR.map((g) => (
          <Cartao key={g.titulo} titulo={g.titulo}>
            <p className="mb-3 text-sm text-stone-500">{g.dica}</p>
            <ul className="space-y-3">
              {g.perfis.map((p) => (
                <li key={p.arroba} className="text-sm text-stone-700">
                  <Arroba p={p} /> · {p.nome} · <span className="text-stone-500">{p.tamanho} seguidores</span>
                  <span className="block">{p.porque}</span>
                  {p.conferir && <span className="block text-amber-700">{p.conferir}</span>}
                </li>
              ))}
            </ul>
          </Cartao>
        ))}
        <Cartao titulo="Para achar mais perfis de Brasília">
          <p className="text-sm text-stone-700">
            Na lupa do Instagram, pesquisar: {BUSCAS_PARA_ACHAR_MAIS.join(' · ')}. Seguir quem posta com frequência e tem comentários de mães de verdade.
          </p>
        </Cartao>
      </Secao>

      <Secao id="comentarios" titulo="Comentários prontos">
        <Cartao titulo="Regras de ouro">
          <Lista itens={REGRAS_COMENTARIOS} />
        </Cartao>
        {COMENTARIOS.map((g) => (
          <Cartao key={g.situacao} titulo={g.situacao}>
            <ul className="space-y-3">
              {g.exemplos.map((c) => (
                <li key={c} className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <span className="text-sm text-stone-700">“{c}”</span>
                  <CopiarTexto texto={c} rotulo="Copiar" />
                </li>
              ))}
            </ul>
          </Cartao>
        ))}
      </Secao>

      <Secao id="parceiros" titulo="Parceiros em Brasília">
        <Aviso tom="amarelo">
          Os perfis vieram de pesquisa na web em dezembro de 2026. Antes de abordar, abrir o perfil e conferir se está ativo e se é mesmo de Brasília.
        </Aviso>
        {PARCEIROS.map((c) => (
          <Cartao key={c.categoria} titulo={c.categoria}>
            <p className="mb-3 text-sm text-stone-500">{c.ideia}</p>
            <ul className="space-y-3">
              {c.parceiros.map((p) => (
                <li key={p.arroba} className="text-sm text-stone-700">
                  <Arroba p={p} /> · {p.nome}
                  {p.onde && ` · ${p.onde}`} · <span className="text-stone-500">{p.tamanho === 'conferir' || p.tamanho === 'pequeno' ? p.tamanho : `${p.tamanho} seguidores`}</span>
                  <span className="block">{p.porque}</span>
                  {p.conferir && <span className="block text-amber-700">{p.conferir}</span>}
                </li>
              ))}
            </ul>
            {c.semArroba && (
              <div className="mt-3 border-t border-stone-100 pt-3">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-stone-400">Sem @ confirmado (procurar pelo site)</p>
                <Lista itens={c.semArroba.map((s) => `${s.nome}: ${s.onde}`)} />
              </div>
            )}
          </Cartao>
        ))}
      </Secao>

      <Secao id="mensagens" titulo="Mensagens de abordagem">
        <Cartao titulo="Antes de mandar">
          <Lista itens={REGRAS_PARCERIA} />
        </Cartao>
        {MENSAGENS_PARCEIROS.map((m) => (
          <Cartao key={m.titulo} titulo={m.titulo} acao={<CopiarTexto texto={m.texto} rotulo="Copiar" />}>
            <p className="whitespace-pre-line text-sm text-stone-700">{m.texto}</p>
          </Cartao>
        ))}
        <p className="text-sm text-stone-500">Dica: antes de mandar a mensagem, curtir e comentar 2 ou 3 posts da pessoa durante a semana. Quem já viu seu nome responde mais.</p>
      </Secao>
    </div>
  )
}
