import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { exigirAtividades } from '@/lib/auth'
import { formatarDataHora } from '@/lib/formatos'
import { Cabecalho, Cartao, LinkBotao } from '@/components/ui'
import { BotaoEnviar, Formulario } from '@/components/form'
import { FormularioAtividade } from '@/components/formulario-atividade'
import { excluirAtividade } from '../actions'

export default async function EditarAtividade({ params }: { params: Promise<{ id: string }> }) {
  await exigirAtividades()
  const { id } = await params
  const a = await db.atividade.findUnique({ where: { id } })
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
