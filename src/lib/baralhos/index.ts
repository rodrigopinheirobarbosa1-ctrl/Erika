import { PEQUENOS_SENTIRES } from './pequenos-sentires'
import { SENTIRES } from './sentires'
import { PEQUENOS_SENTIRES_FAMILIA } from './pequenos-sentires-familia'
import type { Baralho } from './tipos'

export * from './tipos'

/** A linha de baralhos. Baralho novo = novo arquivo + entrada aqui. */
export const BARALHOS: Baralho[] = [PEQUENOS_SENTIRES, SENTIRES, PEQUENOS_SENTIRES_FAMILIA]

export const baralhoPorId = (id: string) => BARALHOS.find((b) => b.id === id)

/** Todas as cartas do baralho, com o naipe (ou null nos coringas). */
export function todasAsCartas(b: Baralho) {
  return [
    ...b.naipes.flatMap((n) => n.cartas.map((c) => ({ ...c, emocao: n.emocao as string | null }))),
    ...b.coringas.map((c) => ({ ...c, emocao: null as string | null })),
  ]
}
export * from './guias'
export { AVISO_FAMILIA } from './pequenos-sentires-familia'
