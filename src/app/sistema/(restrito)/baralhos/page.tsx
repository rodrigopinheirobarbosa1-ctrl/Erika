import Link from '@/components/link'
import { exigirBaralhos } from '@/lib/auth'
import { BARALHOS, IDS_EMOCOES, todasAsCartas } from '@/lib/baralhos'
import { Personagem, Simbolo } from '@/components/baralho/desenhos'
import { FlorDasEmocoes } from '@/components/baralho/logo'
import { Cabecalho } from '@/components/ui'

// Linha de baralhos terapêuticos: cartas para conduzir a conversa na sessão.
// Conteúdo fixo em src/lib/baralhos/. Nada de dados de pacientes.

export default async function Baralhos() {
  await exigirBaralhos()
  return (
    <div className="mx-auto max-w-4xl">
      <Cabecalho
        titulo="Baralhos"
        descricao="Cartas para conduzir a conversa nas sessões: sorteie na tela (ótimo na sessão online) ou imprima e recorte."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {BARALHOS.map((b) => (
          <Link key={b.id} href={`/sistema/baralhos/${b.id}`} className="cartao block p-5 transition hover:shadow-md">
            <div className="mb-3 flex flex-wrap gap-1">
              {IDS_EMOCOES.map((e) =>
                b.publico === 'CRIANCAS' ? <Personagem key={e} emocao={e} className="h-9 w-9" /> : <Simbolo key={e} emocao={e} className="h-7 w-7" />,
              )}
            </div>
            <div className="flex items-center gap-2">
              <FlorDasEmocoes infantil={b.publico === 'CRIANCAS'} className="h-10 w-10" />
              <h2 className="font-serif text-xl font-semibold text-cacau">{b.nome}</h2>
            </div>
            <p className="text-sm text-stone-600">{b.subtitulo}</p>
            <p className="mt-2 text-xs text-stone-500">
              {b.idade} · {b.naipes.length} naipes · {todasAsCartas(b).length} cartas
            </p>
          </Link>
        ))}
      </div>
    </div>
  )
}
