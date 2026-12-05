import Link from '@/components/link'
import { db } from '@/lib/db'
import { lerData } from '@/lib/formatos'
import { hojeLocal } from '@/lib/horario'
import { Cartao } from '@/components/ui'
import { AtividadeItem, POSTS_DA_ATIVIDADE } from '@/components/atividade-item'

/** Painel: minhas atividades atrasadas e de hoje (no máximo 5). */
export async function AtividadesDoDia({ usuarioId }: { usuarioId: string }) {
  const hoje = hojeLocal()
  const onde = { ativo: true, feitaEm: null, data: { lte: lerData(hoje)! }, OR: [{ responsavelId: usuarioId }, { responsavelId: null }] }
  const [lista, total] = await Promise.all([
    db.atividade.findMany({ where: onde, include: { frente: { select: { id: true, titulo: true } }, responsavel: { select: { id: true, nome: true } }, postagens: POSTS_DA_ATIVIDADE }, orderBy: [{ data: 'asc' }, { ordem: 'asc' }], take: 5 }),
    db.atividade.count({ where: onde }),
  ])
  if (total === 0) return null
  return (
    <Cartao
      titulo={`Atividades para hoje (${total})`}
      className="mb-6 ring-2 ring-marca-100"
      acao={<Link href="/sistema/atividades" className="text-sm text-marca-700 hover:underline">Ver todas</Link>}
    >
      <ul className="-my-3 divide-y divide-stone-100">
        {lista.map((a) => (
          <AtividadeItem key={a.id} a={a} hoje={hoje} />
        ))}
      </ul>
    </Cartao>
  )
}
