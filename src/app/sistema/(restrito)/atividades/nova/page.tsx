import { db } from '@/lib/db'
import { exigirAtividades } from '@/lib/auth'
import { Cabecalho, Cartao, LinkBotao } from '@/components/ui'
import { FormularioAtividade } from '@/components/formulario-atividade'

export default async function NovaAtividade({ searchParams }: { searchParams: Promise<{ frente?: string; de?: string }> }) {
  const usuario = await exigirAtividades()
  const { frente, de } = await searchParams
  const [frentes, usuarios] = await Promise.all([
    db.frente.findMany({ where: { status: { not: 'CONCLUIDA' } }, orderBy: { ordem: 'asc' }, select: { id: true, titulo: true } }),
    db.usuario.findMany({ where: { ativo: true, papel: { not: 'SUPORTE' } }, orderBy: { nome: 'asc' }, select: { id: true, nome: true } }),
  ])
  return (
    <div className="mx-auto max-w-2xl">
      <Cabecalho titulo="Nova atividade" acoes={<LinkBotao href="/sistema/atividades">Voltar</LinkBotao>} />
      <Cartao>
        <FormularioAtividade frentes={frentes} usuarios={usuarios} padrao={{ responsavelId: usuario.id, frenteId: frente, desdobradaDeId: de }} />
      </Cartao>
    </div>
  )
}
