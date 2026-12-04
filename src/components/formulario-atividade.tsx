import type { Atividade } from '@prisma/client'
import { dataParaCampo } from '@/lib/formatos'
import { BotaoEnviar, Formulario } from '@/components/form'
import { AreaTexto, Selecao, Texto } from '@/components/campos'
import { salvarAtividade } from '@/app/sistema/(restrito)/atividades/actions'

export function FormularioAtividade({
  a,
  frentes,
  usuarios,
  padrao,
}: {
  a?: Atividade
  frentes: { id: string; titulo: string }[]
  usuarios: { id: string; nome: string }[]
  padrao?: { responsavelId?: string; frenteId?: string; desdobradaDeId?: string }
}) {
  return (
    <Formulario action={salvarAtividade.bind(null, a?.id ?? null)} className="grid gap-4 sm:grid-cols-2">
      {padrao?.desdobradaDeId && <input type="hidden" name="desdobradaDeId" value={padrao.desdobradaDeId} />}
      <Texto rotulo="O que fazer" nome="titulo" valor={a?.titulo} obrigatorio className="sm:col-span-2" placeholder="Ex.: ligar para a doula X" />
      <AreaTexto rotulo="Como fazer (passo a passo, contatos, texto pronto)" nome="detalhe" valor={a?.detalhe} linhas={4} className="sm:col-span-2" />
      <Selecao rotulo="Frente" nome="frenteId" valor={a?.frenteId ?? padrao?.frenteId} vazio="— nenhuma —" opcoes={frentes.map((f) => ({ valor: f.id, texto: f.titulo }))} />
      <Selecao rotulo="Responsável" nome="responsavelId" valor={a ? a.responsavelId : padrao?.responsavelId} vazio="— qualquer pessoa —" opcoes={usuarios.map((u) => ({ valor: u.id, texto: u.nome }))} />
      <Texto rotulo="Data (ou data limite)" nome="data" tipo="date" valor={dataParaCampo(a?.data)} />
      <Texto rotulo="Começa em (só se durar vários dias)" nome="dataInicio" tipo="date" valor={dataParaCampo(a?.dataInicio)} dica="Preenchido = fica “em andamento” até a data limite." />
      <Texto rotulo="Repetir a cada (dias)" nome="repetirDias" tipo="number" modo="numeric" valor={a?.repetirDias} dica="Ex.: 7 = semanal. Ao marcar feita, a próxima é criada sozinha." />
      <div className="sm:col-span-2">
        <BotaoEnviar>{a ? 'Salvar' : 'Criar atividade'}</BotaoEnviar>
      </div>
    </Formulario>
  )
}
