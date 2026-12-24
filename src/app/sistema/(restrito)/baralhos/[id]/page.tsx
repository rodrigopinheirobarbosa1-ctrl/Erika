import { notFound } from 'next/navigation'
import Link from '@/components/link'
import { exigirBaralhos } from '@/lib/auth'
import { EMOCOES, GUIAS, TIPOS_CARTA, baralhoPorId, type Baralho, type IdEmocao } from '@/lib/baralhos'
import { GuiaCompleto } from '@/components/baralho/guia'
import { VersoCarta } from '@/components/baralho/logo'
import { CaixaFamilia, CartaPais } from '@/components/baralho/carta-pais'
import { CartaGuia, montarCartasGuia } from '@/components/baralho/carta-guia'
import { CartaBaralho, type DadosCarta } from '@/components/baralho/carta'
import { Personagem } from '@/components/baralho/desenhos'
import { Sorteio } from '@/components/baralho/sorteio'
import { BotaoImprimir } from '@/components/botao-imprimir'
import { Cabecalho, Cartao } from '@/components/ui'

// Tela de um baralho, em abas: Todas as cartas (padrão, com filtro por naipe,
// coringas, cartas-guia e verso), Sortear, Guia de condução e Como usar.
// Na versão "em família" (para os pais): cartas para os pais e prévia da caixa
// no lugar das cartas-guia e do guia de condução da profissional.

const ABAS = [
  ['cartas', 'Todas as cartas'],
  ['sortear', 'Sortear uma carta'],
  ['guia', 'Guia de condução'],
  ['sobre', 'Como usar'],
] as const
type Aba = (typeof ABAS)[number][0]

export default async function VerBaralho({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ aba?: string; naipe?: string }>
}) {
  await exigirBaralhos()
  const { id } = await params
  const sp = await searchParams
  const achado = baralhoPorId(id)
  if (!achado) notFound()
  const b: Baralho = achado
  const infantil = b.publico === 'CRIANCAS'
  const familia = !!b.familia
  // Rodapé das cartas: o nome inteiro da versão família não cabe.
  const nomeRodape = b.nomeCurto ?? b.nome
  const pais = b.guiasPais ?? []
  const abas = familia ? ABAS.filter(([a]) => a !== 'guia') : ABAS
  const guia = GUIAS[b.id]
  // Links antigos (?naipe=guia) continuam abrindo a aba certa.
  const aba: Aba = sp.naipe === 'guia' ? 'guia' : abas.some(([a]) => a === sp.aba) ? (sp.aba as Aba) : 'cartas'
  const naipe = sp.naipe === 'guia' ? undefined : sp.naipe

  const todas: DadosCarta[] = [
    ...b.naipes.flatMap((n) => n.cartas.map((carta) => ({ carta, emocao: n.emocao, ...(n.personagem ? { personagem: n.personagem } : {}) }))),
    ...b.coringas.map((carta) => ({ carta, emocao: null })),
  ]
  const cartasGuia = guia ? montarCartasGuia(guia, infantil) : []
  const base = `/sistema/baralhos/${b.id}`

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
  const grade = (filhos: React.ReactNode) => <div className="folha-cartas flex flex-wrap justify-center gap-4 print:gap-0">{filhos}</div>
  const cartas = (lista: DadosCarta[]) => grade(lista.map((d) => <CartaBaralho key={d.carta.id} dados={d} nomeBaralho={nomeRodape} infantil={infantil} />))
  const titulo = (texto: string, cor?: string, extra?: string) => (
    <h2 className="mb-3 mt-2 flex items-baseline gap-2 font-serif text-xl font-semibold print:hidden" style={{ color: cor ?? '#6b4335' }}>
      {texto}
      {extra && <span className="font-sans text-sm font-normal text-stone-500">{extra}</span>}
    </h2>
  )

  function todasAsCartas() {
    if (naipe === 'verso')
      return (
        <>
          <p className="nao-imprimir mb-4 text-sm text-stone-600">
            O verso é igual em todas as cartas. Para imprimir frente e verso em casa: imprima as folhas da frente; depois recoloque as mesmas folhas na
            impressora (lado em branco para cima) e imprima esta página, uma cópia para cada folha da frente. Teste com 1 folha antes.
          </p>
          {grade(Array.from({ length: 9 }, (_, i) => <VersoCarta key={i} nome={b.nome} subtitulo={b.subtitulo} infantil={infantil} familia={familia} />))}
        </>
      )
    if (naipe === 'cartas-guia')
      return grade(cartasGuia.map((d) => <CartaGuia key={d.id} dados={d} nomeBaralho={b.nome} infantil={infantil} />))
    if (naipe === 'pais') return grade(pais.map((g, i) => <CartaPais key={g.id} guia={g} numero={i + 1} total={pais.length} />))
    if (naipe === 'caixa') return <CaixaFamilia b={b} />
    if (naipe === 'coringas') return cartas(todas.filter((c) => c.emocao === null))
    if (naipe && naipe in EMOCOES) return cartas(todas.filter((c) => c.emocao === naipe))
    // Todas: agrupadas por naipe, com título de cada emoção.
    return (
      <div className="space-y-8">
        {b.naipes.map((n) => (
          <section key={n.emocao}>
            {titulo(EMOCOES[n.emocao].nome, EMOCOES[n.emocao].cor, `${n.cartas.length} cartas${n.personagem ? ` · ${n.personagem.nome}` : ''}`)}
            {cartas(todas.filter((c) => c.emocao === n.emocao))}
          </section>
        ))}
        {b.coringas.length > 0 && (
          <section>
            {titulo('Coringas', undefined, `${b.coringas.length} cartas`)}
            {cartas(todas.filter((c) => c.emocao === null))}
          </section>
        )}
        {pais.length > 0 && (
          <section>
            {titulo('Cartas para os pais', '#2E6B66', `${pais.length} cartas`)}
            {grade(pais.map((g, i) => <CartaPais key={g.id} guia={g} numero={i + 1} total={pais.length} />))}
          </section>
        )}
        {cartasGuia.length > 0 && (
          <section>
            {titulo('Cartas-guia da profissional', undefined, `${cartasGuia.length} cartas`)}
            {grade(cartasGuia.map((d) => <CartaGuia key={d.id} dados={d} nomeBaralho={b.nome} infantil={infantil} />))}
          </section>
        )}
        <section>
          {titulo('Verso', undefined, 'igual em todas as cartas')}
          {grade(<VersoCarta nome={b.nome} subtitulo={b.subtitulo} infantil={infantil} familia={familia} />)}
        </section>
        {familia && (
          <section>
            {titulo('Caixa', '#2E6B66', 'prévia; as medidas dependem do molde da gráfica')}
            <CaixaFamilia b={b} />
          </section>
        )}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="nao-imprimir space-y-5">
        <Cabecalho
          titulo={b.nome}
          descricao={`${b.subtitulo} (${b.idade}). ${b.naipes.length} naipes, ${todas.length} cartas + ${familia ? `${pais.length} cartas para os pais` : `${cartasGuia.length} cartas-guia`}.`}
          acoes={
            <>
              <Link href="/sistema/baralhos" className="btn-secundario">
                Todos os baralhos
              </Link>
              {aba !== 'sortear' && <BotaoImprimir />}
            </>
          }
        />

        {b.rascunho && (
          <p className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <strong>Textos aprovados pela Érika em 24/12/2026.</strong> A caixa continua como rascunho: nada dela vai para a gráfica por enquanto. As
            cartas da criança são as mesmas do Pequenos Sentires (4 por emoção).
          </p>
        )}

        <nav className="flex flex-wrap gap-1 border-b border-stone-200">
          {abas.map(([a, nome]) => (
            <Link
              key={a}
              href={a === 'cartas' ? base : `${base}?aba=${a}`}
              className={`-mb-px rounded-t-lg border px-4 py-2 text-sm ${
                aba === a ? 'border-stone-200 border-b-white bg-white font-semibold text-cacau' : 'border-transparent text-stone-500 hover:text-cacau'
              }`}
            >
              {nome}
            </Link>
          ))}
        </nav>

        {aba === 'cartas' && (
          <div className="flex flex-wrap gap-2">
            {chip(base, 'Todas', !naipe)}
            {b.naipes.map((n) => chip(`${base}?naipe=${n.emocao}`, EMOCOES[n.emocao].nome, naipe === n.emocao, EMOCOES[n.emocao].cor))}
            {b.coringas.length > 0 && chip(`${base}?naipe=coringas`, 'Coringas', naipe === 'coringas')}
            {pais.length > 0 && chip(`${base}?naipe=pais`, 'Cartas para os pais', naipe === 'pais', '#2E6B66')}
            {guia && chip(`${base}?naipe=cartas-guia`, 'Cartas-guia', naipe === 'cartas-guia')}
            {chip(`${base}?naipe=verso`, 'Verso', naipe === 'verso')}
            {familia && chip(`${base}?naipe=caixa`, 'Caixa', naipe === 'caixa', '#2E6B66')}
          </div>
        )}
      </div>

      {aba === 'cartas' && todasAsCartas()}

      {aba === 'sortear' && (
        <Cartao>
          <Sorteio cartas={todas} nomeBaralho={nomeRodape} infantil={infantil} guia={guia?.porNaipe} />
        </Cartao>
      )}

      {aba === 'guia' && guia && (
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-cacau">{b.nome}: guia de condução da conversa</h2>
          <GuiaCompleto guia={guia} infantil={infantil} abertos />
          <p className="text-xs text-stone-500">Érika Dias · Psicóloga · CRP 01/31768</p>
        </section>
      )}

      {aba === 'sobre' && (
        <div className="space-y-5">
          <Cartao titulo="Como usar">
            <ul className="list-disc space-y-1 pl-5 text-sm text-stone-700">
              {b.comoUsar.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-stone-700">
              <strong>Tipos de carta em cada naipe:</strong>{' '}
              {Object.entries(TIPOS_CARTA)
                .filter(([tipo]) => b.naipes[0].cartas.some((c) => c.tipo === tipo))
                .map(([, t]) => t)
                .map((t) => `${infantil ? t.infantil : t.adultos} (${t.explicacao.replace(/\.$/, '').toLowerCase()})`)
                .join('; ')}
              .
            </p>
            <p className="mt-2 text-xs text-stone-500">
              Para imprimir em casa: na aba &quot;Todas as cartas&quot;, escolha um naipe (ou todas), clique em &quot;Imprimir / salvar PDF&quot;, papel
              A4, margens mínimas e escala 100%. Cada carta sai com 6,3 x 8,8 cm. Para a gráfica, use os PDFs próprios (com sangria).
            </p>
          </Cartao>
          {b.seContarAlgoSerio && (
            <Cartao titulo="Se a criança contar algo sério">
              <ul className="list-disc space-y-1 pl-5 text-sm text-stone-700">
                {b.seContarAlgoSerio.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </Cartao>
          )}
          {infantil && (
            <Cartao titulo="Os personagens">
              <div className="grid gap-3 sm:grid-cols-3">
                {b.naipes.map((n) =>
                  n.personagem ? (
                    <div key={n.emocao} className="flex items-center gap-3 rounded-lg p-2" style={{ backgroundColor: EMOCOES[n.emocao].corClara }}>
                      <Personagem emocao={n.emocao as IdEmocao} className="h-16 w-16 shrink-0" />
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
        </div>
      )}
    </div>
  )
}
