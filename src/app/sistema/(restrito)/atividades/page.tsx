import type { Prisma } from '@prisma/client'
import Link from '@/components/link'
import { db } from '@/lib/db'
import { exigirAtividades } from '@/lib/auth'
import { hojeLocal } from '@/lib/horario'
import { situacao, type Situacao } from '@/lib/atividades'
import { Aviso, Cabecalho, Cartao, LinkBotao } from '@/components/ui'
import { BotaoEnviar, Formulario } from '@/components/form'
import { AtividadeItem, POSTS_DA_ATIVIDADE } from '@/components/atividade-item'
import { importarPlano } from './actions'

const GRUPOS: { chave: Situacao[]; titulo: string }[] = [
  { chave: ['ATRASADA'], titulo: 'Atrasadas' },
  { chave: ['HOJE', 'ANDAMENTO'], titulo: 'Hoje e em andamento' },
  { chave: ['PROXIMA'], titulo: 'Próximos 7 dias' },
  { chave: ['SEM_DATA'], titulo: 'Sem data' },
]

export default async function Atividades({ searchParams }: { searchParams: Promise<{ quem?: string }> }) {
  const usuario = await exigirAtividades()
  const { quem } = await searchParams
  const hoje = hojeLocal()
  const total = await db.atividade.count({ where: { ativo: true } })
  const minhas = quem !== 'todas'
  const filtro: Prisma.AtividadeWhereInput = { ativo: true, ...(minhas ? { OR: [{ responsavelId: usuario.id }, { responsavelId: null }] } : {}) }
  const [abertas, feitasRecentes] = await Promise.all([
    db.atividade.findMany({ where: { ...filtro, feitaEm: null }, include: { frente: { select: { id: true, titulo: true } }, responsavel: { select: { id: true, nome: true } }, postagens: POSTS_DA_ATIVIDADE }, orderBy: [{ data: 'asc' }, { ordem: 'asc' }] }),
    db.atividade.findMany({ where: { ...filtro, feitaEm: { gte: new Date(Date.now() - 7 * 86400000) } }, include: { frente: { select: { id: true, titulo: true } }, responsavel: { select: { id: true, nome: true } }, postagens: POSTS_DA_ATIVIDADE }, orderBy: { feitaEm: 'desc' }, take: 20 }),
  ])
  const futuras = abertas.filter((a) => situacao(a, hoje) === 'FUTURA')

  return (
    <div className="mx-auto max-w-3xl">
      <Cabecalho
        titulo="Atividades"
        descricao="O que precisa ser feito para o consultório andar."
        acoes={
          <>
            <LinkBotao href="/sistema/atividades/nova" variante="primario">
              + Nova atividade
            </LinkBotao>
            <LinkBotao href="/sistema/atividades/plano">Plano (frentes)</LinkBotao>
          </>
        }
      />

      {total === 0 ? (
        <Cartao titulo="Começar pelo plano de 90 dias">
          <p className="mb-3 text-sm text-stone-600">
            Importa as frentes e as atividades do documento “Projeto de posicionamento e presença digital” (Instagram, posts, parcerias, rotina de revisão),
            já com datas e o passo a passo de cada uma. Depois tudo pode ser editado.
          </p>
          <Formulario action={importarPlano}>
            <BotaoEnviar>Importar plano de 90 dias</BotaoEnviar>
          </Formulario>
        </Cartao>
      ) : (
        <>
          <div className="mb-4 flex gap-2 text-sm">
            {[
              ['minhas', 'Minhas'],
              ['todas', 'De todos'],
            ].map(([v, t]) => (
              <Link key={v} href={`/sistema/atividades?quem=${v}`} className={`rounded-full px-4 py-1.5 ${(v === 'todas') === !minhas ? 'bg-marca-600 text-white' : 'bg-white text-stone-600 ring-1 ring-stone-200'}`}>
                {t}
              </Link>
            ))}
          </div>
          {abertas.length === 0 && (
            <div className="mb-4">
              <Aviso tom="verde">Nada pendente{minhas ? ' para você' : ''}. 🌿</Aviso>
            </div>
          )}
          <div className="space-y-4">
            {GRUPOS.map((g) => {
              const lista = abertas.filter((a) => g.chave.includes(situacao(a, hoje)))
              if (lista.length === 0) return null
              return (
                <Cartao key={g.titulo} titulo={`${g.titulo} (${lista.length})`} className={g.titulo === 'Atrasadas' ? 'ring-2 ring-red-100' : g.titulo.startsWith('Hoje') ? 'ring-2 ring-amber-100' : ''}>
                  <ul className="-my-3 divide-y divide-stone-100">
                    {lista.map((a) => (
                      <AtividadeItem key={a.id} a={a} hoje={hoje} />
                    ))}
                  </ul>
                </Cartao>
              )
            })}
            {futuras.length > 0 && (
              <Cartao titulo={`Mais para frente (${futuras.length})`}>
                <details>
                  <summary className="cursor-pointer text-sm text-marca-700">Mostrar</summary>
                  <ul className="mt-1 divide-y divide-stone-100">
                    {futuras.map((a) => (
                      <AtividadeItem key={a.id} a={a} hoje={hoje} />
                    ))}
                  </ul>
                </details>
              </Cartao>
            )}
            {feitasRecentes.length > 0 && (
              <Cartao titulo={`Feitas nos últimos 7 dias (${feitasRecentes.length})`}>
                <details>
                  <summary className="cursor-pointer text-sm text-marca-700">Mostrar</summary>
                  <ul className="mt-1 divide-y divide-stone-100">
                    {feitasRecentes.map((a) => (
                      <AtividadeItem key={a.id} a={a} hoje={hoje} />
                    ))}
                  </ul>
                </details>
              </Cartao>
            )}
          </div>
        </>
      )}
    </div>
  )
}
