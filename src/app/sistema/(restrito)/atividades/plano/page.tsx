import { db } from '@/lib/db'
import { exigirAtividades } from '@/lib/auth'
import { dataParaCampo, formatarData } from '@/lib/formatos'
import { hojeLocal } from '@/lib/horario'
import { Cabecalho, Cartao, Etiqueta, LinkBotao } from '@/components/ui'
import { BotaoEnviar, Formulario } from '@/components/form'
import { AreaTexto, Selecao, Texto } from '@/components/campos'
import { AtividadeItem, POSTS_DA_ATIVIDADE } from '@/components/atividade-item'
import { salvarFrente } from '../actions'

const STATUS = { ATIVA: 'Ativa', PAUSADA: 'Pausada', CONCLUIDA: 'Concluída' } as const

export default async function Plano() {
  await exigirAtividades()
  const hoje = hojeLocal()
  const [frentes, soltas] = await Promise.all([
    db.frente.findMany({
      orderBy: { ordem: 'asc' },
      include: { atividades: { where: { ativo: true }, include: { frente: { select: { id: true, titulo: true } }, responsavel: { select: { id: true, nome: true } }, postagens: POSTS_DA_ATIVIDADE }, orderBy: [{ data: 'asc' }, { ordem: 'asc' }] } },
    }),
    db.atividade.count({ where: { ativo: true, frenteId: null } }),
  ])

  return (
    <div className="mx-auto max-w-3xl">
      <Cabecalho titulo="Plano" descricao="Frentes de trabalho e o andamento de cada uma." acoes={<LinkBotao href="/sistema/atividades">Atividades</LinkBotao>} />
      <div className="space-y-4">
        {frentes.map((f) => {
          const feitas = f.atividades.filter((a) => a.feitaEm).length
          const pct = f.atividades.length ? Math.round((feitas / f.atividades.length) * 100) : 0
          return (
            <Cartao key={f.id} titulo={f.titulo} acao={<Etiqueta tom={f.status === 'CONCLUIDA' ? 'verde' : f.status === 'PAUSADA' ? 'cinza' : 'azul'}>{STATUS[f.status as keyof typeof STATUS] ?? f.status}</Etiqueta>}>
              {f.objetivo && <p className="mb-2 whitespace-pre-wrap text-sm text-stone-600">{f.objetivo}</p>}
              <p className="text-xs text-stone-500">
                {feitas} de {f.atividades.length} feitas{f.prazo && ` · prazo ${formatarData(f.prazo)}`}
              </p>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-stone-100" aria-hidden="true">
                <div className="h-full rounded-full bg-marca-500" style={{ width: `${pct}%` }} />
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-sm text-marca-700">Atividades ({f.atividades.length})</summary>
                <ul className="mt-1 divide-y divide-stone-100">
                  {f.atividades.map((a) => (
                    <AtividadeItem key={a.id} a={a} hoje={hoje} mostrarFrente={false} />
                  ))}
                </ul>
                <LinkBotao href={`/sistema/atividades/nova?frente=${f.id}`}>+ Atividade nesta frente</LinkBotao>
              </details>
              <details className="mt-3">
                <summary className="cursor-pointer text-xs text-stone-500">Editar frente</summary>
                <Formulario action={salvarFrente.bind(null, f.id)} className="mt-2 grid gap-3 sm:grid-cols-2">
                  <Texto rotulo="Nome" nome="titulo" valor={f.titulo} obrigatorio className="sm:col-span-2" />
                  <AreaTexto rotulo="Objetivo" nome="objetivo" valor={f.objetivo} className="sm:col-span-2" />
                  <Texto rotulo="Prazo" nome="prazo" tipo="date" valor={dataParaCampo(f.prazo)} />
                  <Selecao rotulo="Situação" nome="status" valor={f.status} opcoes={Object.entries(STATUS).map(([valor, texto]) => ({ valor, texto }))} />
                  <div className="sm:col-span-2">
                    <BotaoEnviar variante="secundario">Salvar frente</BotaoEnviar>
                  </div>
                </Formulario>
              </details>
            </Cartao>
          )
        })}
        {soltas > 0 && <p className="text-sm text-stone-500">{soltas} atividade(s) sem frente aparecem na lista de Atividades.</p>}
        <Cartao titulo="Nova frente">
          <Formulario action={salvarFrente.bind(null, null)} limparAoSalvar className="grid gap-3 sm:grid-cols-2">
            <Texto rotulo="Nome" nome="titulo" obrigatorio placeholder="Ex.: Parcerias com maternidades" className="sm:col-span-2" />
            <AreaTexto rotulo="Objetivo" nome="objetivo" className="sm:col-span-2" />
            <Texto rotulo="Prazo" nome="prazo" tipo="date" />
            <div className="sm:col-span-2">
              <BotaoEnviar>Criar frente</BotaoEnviar>
            </div>
          </Formulario>
        </Cartao>
      </div>
    </div>
  )
}
