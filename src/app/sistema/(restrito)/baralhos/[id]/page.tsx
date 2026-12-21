import { notFound } from 'next/navigation'
import Link from '@/components/link'
import { exigirBaralhos } from '@/lib/auth'
import { EMOCOES, GUIAS, TIPOS_CARTA, baralhoPorId, type IdEmocao } from '@/lib/baralhos'
import { GuiaCompleto } from '@/components/baralho/guia'
import { VersoCarta } from '@/components/baralho/logo'
import { CartaGuia, montarCartasGuia } from '@/components/baralho/carta-guia'
import { CartaBaralho, type DadosCarta } from '@/components/baralho/carta'
import { Personagem } from '@/components/baralho/desenhos'
import { Sorteio } from '@/components/baralho/sorteio'
import { BotaoImprimir } from '@/components/botao-imprimir'
import { Cabecalho, Cartao } from '@/components/ui'

export default async function VerBaralho({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ naipe?: string }> }) {
  await exigirBaralhos()
  const { id } = await params
  const { naipe } = await searchParams
  const b = baralhoPorId(id)
  if (!b) notFound()
  const infantil = b.publico === 'CRIANCAS'
  const guia = GUIAS[b.id]
  const verGuia = naipe === 'guia'
  const verVerso = naipe === 'verso'
  const verCartasGuia = naipe === 'cartas-guia'

  const todas: DadosCarta[] = [
    ...b.naipes.flatMap((n) =>
      n.cartas.map((carta) => ({
        carta,
        emocao: n.emocao,
        ...(n.personagem ? { personagem: n.personagem } : {}),
      })),
    ),
    ...b.coringas.map((carta) => ({ carta, emocao: null })),
  ]
  const filtro = naipe && naipe in EMOCOES ? (naipe as IdEmocao) : naipe === 'coringas' ? 'coringas' : null
  const visiveis = verGuia || verVerso || verCartasGuia ? [] : filtro ? todas.filter((c) => (filtro === 'coringas' ? c.emocao === null : c.emocao === filtro)) : todas

  const chip = (href: string, texto: string, ativo: boolean, cor?: string) => (
    <Link
      key={href}
      href={href}
      className={`rounded-full px-3 py-1 text-sm ${ativo ? 'text-white' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'}`}
      style={ativo ? { backgroundColor: cor ?? '#6b4335' } : undefined}
    >
      {texto}
    </Link>
  )

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="nao-imprimir space-y-6">
        <Cabecalho
          titulo={b.nome}
          descricao={`${b.subtitulo} (${b.idade}). Um naipe por emoção, ${todas.length} cartas.`}
          acoes={
            <>
              <Link href="/sistema/baralhos" className="btn-secundario">
                Todos os baralhos
              </Link>
              <BotaoImprimir />
            </>
          }
        />

        <Cartao titulo="Como usar">
          <ul className="list-disc space-y-1 pl-5 text-sm text-stone-700">
            {b.comoUsar.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-stone-700">
            <strong>Tipos de carta em cada naipe:</strong>{' '}
            {Object.values(TIPOS_CARTA)
              .map((t) => `${infantil ? t.infantil : t.adultos} (${t.explicacao.replace(/\.$/, '').toLowerCase()})`)
              .join('; ')}
            .
          </p>
          <p className="mt-2 text-xs text-stone-500">
            Para imprimir: escolha um naipe (ou todos), clique em &quot;Imprimir / salvar PDF&quot;, papel A4, margens &quot;mínimas&quot; e escala
            100%. Cada carta sai com 6,3 x 8,8 cm (tamanho de carta de jogo). Papel mais grosso (180 g ou mais) dura mais.
          </p>
        </Cartao>

        {infantil && (
          <Cartao titulo="Os personagens">
            <div className="grid gap-3 sm:grid-cols-3">
              {b.naipes.map((n) =>
                n.personagem ? (
                  <div key={n.emocao} className="flex items-center gap-3 rounded-lg p-2" style={{ backgroundColor: EMOCOES[n.emocao].corClara }}>
                    <Personagem emocao={n.emocao} className="h-16 w-16 shrink-0" />
                    <div className="text-sm">
                      <p className="font-semibold" style={{ color: EMOCOES[n.emocao].cor }}>
                        {n.personagem.nome} · {EMOCOES[n.emocao].nome}
                      </p>
                      <p className="text-xs text-stone-600">&quot;{n.personagem.fala}&quot;</p>
                    </div>
                  </div>
                ) : null,
              )}
            </div>
          </Cartao>
        )}

        <Cartao titulo="Sortear uma carta">
          <Sorteio cartas={todas} nomeBaralho={b.nome} infantil={infantil} guia={guia?.porNaipe} />
        </Cartao>

        {guia && !verGuia && (
          <Cartao titulo="Guia de condução: para quem tem dificuldade de se expressar">
            <GuiaCompleto guia={guia} />
            <p className="mt-3 text-xs text-stone-500">
              Para imprimir o guia, clique em &quot;Guia para imprimir&quot; na lista abaixo e depois em &quot;Imprimir / salvar PDF&quot;.
            </p>
          </Cartao>
        )}

        <div className="flex flex-wrap gap-2">
          {chip(`/sistema/baralhos/${b.id}`, 'Todas', !filtro && !verGuia && !verVerso && !verCartasGuia)}
          {b.naipes.map((n) =>
            chip(`/sistema/baralhos/${b.id}?naipe=${n.emocao}`, EMOCOES[n.emocao].nome, filtro === n.emocao, EMOCOES[n.emocao].cor),
          )}
          {chip(`/sistema/baralhos/${b.id}?naipe=coringas`, 'Coringas', filtro === 'coringas')}
          {chip(`/sistema/baralhos/${b.id}?naipe=verso`, 'Verso das cartas', verVerso)}
          {guia && chip(`/sistema/baralhos/${b.id}?naipe=cartas-guia`, 'Cartas-guia (profissional)', verCartasGuia)}
          {guia && chip(`/sistema/baralhos/${b.id}?naipe=guia`, 'Guia para imprimir', verGuia)}
        </div>
      </div>

      {verVerso && (
        <p className="nao-imprimir text-sm text-stone-600">
          O verso é igual em todas as cartas. Para imprimir frente e verso: imprima primeiro as folhas da frente; depois coloque as mesmas folhas de
          volta na impressora (com o lado em branco para cima) e imprima esta página de verso, uma cópia para cada folha da frente. Faça um teste com
          1 folha antes para acertar o lado.
        </p>
      )}
      {verCartasGuia && guia ? (
        <div className="flex flex-wrap justify-center gap-4 print:gap-0">
          {montarCartasGuia(guia).map((d) => (
            <CartaGuia key={d.id} dados={d} nomeBaralho={b.nome} infantil={infantil} />
          ))}
        </div>
      ) : verVerso ? (
        <div className="flex flex-wrap justify-center gap-4 print:gap-0">
          {Array.from({ length: 9 }, (_, i) => (
            <VersoCarta key={i} nome={b.nome} subtitulo={b.subtitulo} infantil={infantil} />
          ))}
        </div>
      ) : verGuia && guia ? (
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-cacau">{b.nome}: guia de condução da conversa</h2>
          <GuiaCompleto guia={guia} abertos />
          <p className="text-xs text-stone-500">Érika Dias · Psicóloga · CRP 01/31768</p>
        </section>
      ) : (
        <div className="folha-cartas flex flex-wrap justify-center gap-4 print:gap-0">
          {visiveis.map((d) => (
            <CartaBaralho key={d.carta.id} dados={d} nomeBaralho={b.nome} infantil={infantil} />
          ))}
        </div>
      )}
    </div>
  )
}
