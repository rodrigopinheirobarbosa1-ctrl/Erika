'use client'

import { useState } from 'react'
import { EMOCOES, type IdEmocao } from '@/lib/baralhos'
import { CartaBaralho, type DadosCarta } from './carta'

// Sorteio de carta para usar na sessão (boa para sessão online: compartilhe a
// tela). Pode limitar a um naipe. Não repete carta até passar por todas.

export function Sorteio({ cartas, nomeBaralho, infantil }: { cartas: DadosCarta[]; nomeBaralho: string; infantil: boolean }) {
  const [naipe, setNaipe] = useState<IdEmocao | 'todos'>('todos')
  const [atual, setAtual] = useState<DadosCarta | null>(null)
  const [vistas, setVistas] = useState<string[]>([])

  const monte = cartas.filter((c) => naipe === 'todos' || c.emocao === naipe)

  function sortear() {
    let restantes = monte.filter((c) => !vistas.includes(c.carta.id))
    let jaVistas = vistas
    if (restantes.length === 0) {
      restantes = monte
      jaVistas = vistas.filter((id) => !monte.some((c) => c.carta.id === id))
    }
    const escolhida = restantes[Math.floor(Math.random() * restantes.length)]
    setAtual(escolhida)
    setVistas([...jaVistas, escolhida.carta.id])
  }

  const naipes = [...new Set(cartas.map((c) => c.emocao).filter((x): x is IdEmocao => !!x))]

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
      <div className="w-full max-w-xs space-y-3">
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-stone-700">Sortear de qual naipe?</span>
          <select
            className="w-full rounded-lg border border-stone-300 px-3 py-2"
            value={naipe}
            onChange={(ev) => {
              setNaipe(ev.target.value as IdEmocao | 'todos')
              setAtual(null)
            }}
          >
            <option value="todos">Todos os naipes</option>
            {naipes.map((n) => (
              <option key={n} value={n}>
                {EMOCOES[n].nome}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={sortear} className="btn-primario w-full">
          {atual ? 'Sortear outra carta' : 'Sortear carta'}
        </button>
        <p className="text-xs text-stone-500">
          {monte.length} cartas neste monte. As cartas não se repetem até todas saírem. Em sessão online, compartilhe esta tela.
        </p>
      </div>
      <div className="flex min-h-[475px] flex-1 items-center justify-center">
        {atual ? (
          <CartaBaralho dados={atual} nomeBaralho={nomeBaralho} infantil={infantil} grande />
        ) : (
          <p className="text-sm text-stone-400">A carta sorteada aparece aqui.</p>
        )}
      </div>
    </div>
  )
}
