import { ORDEM_TIPOS, type Carta, type IdEmocao, type Naipe, type Personagem } from './tipos'

type Item = string | { texto: string; extras?: string[] }

export type ConteudoNaipe = {
  conhecer: Item
  conversas: [Item, Item]
  situacao: Item
  corpo: Item
  ajuda: Item
  brincar: Item
}

const carta = (id: string, tipo: Carta['tipo'], item: Item): Carta =>
  typeof item === 'string' ? { id, tipo, texto: item } : { id, tipo, texto: item.texto, ...(item.extras ? { extras: item.extras } : {}) }

/** Monta as 7 cartas do naipe na ordem fixa (ORDEM_TIPOS), com ids estáveis. */
export function montarNaipe(prefixo: string, emocao: IdEmocao, c: ConteudoNaipe, personagem?: Personagem): Naipe {
  const itens: Item[] = [c.conhecer, c.conversas[0], c.conversas[1], c.situacao, c.corpo, c.ajuda, c.brincar]
  return {
    emocao,
    ...(personagem ? { personagem } : {}),
    cartas: itens.map((item, i) => carta(`${prefixo}-${emocao}-${i + 1}`, ORDEM_TIPOS[i], item)),
  }
}
