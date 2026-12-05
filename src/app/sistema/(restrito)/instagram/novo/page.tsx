import { db } from '@/lib/db'
import { exigirAtividades } from '@/lib/auth'
import { Cabecalho, Cartao, LinkBotao } from '@/components/ui'
import { FormularioPostagem } from '@/components/formulario-postagem'

export default async function NovoPost({ searchParams }: { searchParams: Promise<{ atividade?: string }> }) {
  await exigirAtividades()
  const { atividade } = await searchParams
  const atividades = await db.atividade.findMany({ where: { ativo: true, feitaEm: null }, orderBy: [{ data: 'asc' }, { ordem: 'asc' }], select: { id: true, titulo: true, data: true } })
  const origem = atividade ? atividades.find((a) => a.id === atividade) : undefined
  return (
    <div className="mx-auto max-w-2xl">
      <Cabecalho titulo="Novo post do Instagram" descricao="Primeiro o texto e a data; na tela seguinte você anexa as imagens." acoes={<LinkBotao href={origem ? `/sistema/atividades/${origem.id}` : '/sistema/instagram'}>Voltar</LinkBotao>} />
      <Cartao>
        <FormularioPostagem atividades={atividades} padrao={origem ? { atividadeId: origem.id, titulo: origem.titulo, data: origem.data } : undefined} />
      </Cartao>
    </div>
  )
}
