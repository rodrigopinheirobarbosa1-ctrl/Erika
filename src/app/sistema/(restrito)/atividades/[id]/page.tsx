import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { exigirAtividades } from '@/lib/auth'
import { formatarData, formatarDataHora } from '@/lib/formatos'
import Link from '@/components/link'
import { Cabecalho, Cartao, LinkBotao } from '@/components/ui'
import { BotaoEnviar, Formulario } from '@/components/form'
import { FormularioAtividade } from '@/components/formulario-atividade'
import { excluirAtividade } from '../actions'

export default async function EditarAtividade({ params }: { params: Promise<{ id: string }> }) {
  await exigirAtividades()
  const { id } = await params
  const a = await db.atividade.findUnique({ where: { id }, include: { postagens: { where: { ativo: true }, orderBy: [{ data: 'asc' }, { ordem: 'asc' }], include: { _count: { select: { arquivos: true } } } } } })
  if (!a || !a.ativo) notFound()
  const [frentes, usuarios] = await Promise.all([
    db.frente.findMany({ orderBy: { ordem: 'asc' }, select: { id: true, titulo: true } }),
    db.usuario.findMany({ where: { ativo: true, papel: { not: 'SUPORTE' } }, orderBy: { nome: 'asc' }, select: { id: true, nome: true } }),
  ])
  return (
    <div className="mx-auto max-w-2xl">
      <Cabecalho
        titulo="Editar atividade"
        descricao={`Criada em ${formatarDataHora(a.criadoEm)} por ${a.criadoPorNome}${a.feitaEm ? ` · feita em ${formatarDataHora(a.feitaEm)}` : ''}`}
        acoes={
          <>
            <LinkBotao href={`/sistema/atividades/nova?de=${a.id}${a.frenteId ? `&frente=${a.frenteId}` : ''}`}>+ Próximo passo</LinkBotao>
            <LinkBotao href="/sistema/atividades">Voltar</LinkBotao>
          </>
        }
      />
      <Cartao
        titulo="Posts do Instagram desta atividade"
        className="mb-4"
        acao={<LinkBotao href={`/sistema/instagram/novo?atividade=${a.id}`}>+ Preparar post</LinkBotao>}
      >
        {a.postagens.length === 0 ? (
          <p className="text-sm text-stone-500">Nenhum post ligado. Use “+ Preparar post” para anexar as imagens e a legenda.</p>
        ) : (
          <ul className="divide-y divide-stone-100">
            {a.postagens.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                <Link href={`/sistema/instagram/${p.id}`} className="text-marca-700 underline">
                  {formatarData(p.data).slice(0, 5)} · {p.titulo}
                </Link>
                <span className="text-xs text-stone-500">
                  {p.postadaEm ? 'postado' : `${p._count.arquivos} arquivo${p._count.arquivos === 1 ? '' : 's'}${p.legenda ? ' · com legenda' : ' · sem legenda'}`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Cartao>
      <Cartao>
        <FormularioAtividade a={a} frentes={frentes} usuarios={usuarios} />
        <Formulario action={excluirAtividade.bind(null, a.id)} className="mt-5 border-t border-stone-100 pt-4">
          <BotaoEnviar variante="perigo" confirmar="Excluir esta atividade?">
            Excluir atividade
          </BotaoEnviar>
        </Formulario>
      </Cartao>
    </div>
  )
}
