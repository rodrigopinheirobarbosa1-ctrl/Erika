import type { Postagem } from '@prisma/client'
import { dataParaCampo } from '@/lib/formatos'
import { FORMATOS } from '@/lib/postagens'
import { BotaoEnviar, Formulario } from '@/components/form'
import { AreaTexto, Selecao, Texto } from '@/components/campos'
import { salvarPostagem } from '@/app/sistema/(restrito)/instagram/actions'

export function FormularioPostagem({
  p,
  atividades,
  padrao,
}: {
  p?: Postagem
  atividades: { id: string; titulo: string; data: Date | null }[]
  padrao?: { atividadeId?: string; titulo?: string; data?: Date | null }
}) {
  return (
    <Formulario action={salvarPostagem.bind(null, p?.id ?? null)} className="grid gap-4 sm:grid-cols-2">
      <Texto rotulo="Nome do post" nome="titulo" valor={p?.titulo ?? padrao?.titulo} obrigatorio className="sm:col-span-2" placeholder="Ex.: Post 1 — Apresentação" />
      <Texto rotulo="Data prevista para postar" nome="data" tipo="date" valor={dataParaCampo(p?.data ?? padrao?.data)} obrigatorio />
      <Selecao rotulo="Formato" nome="formato" valor={p?.formato ?? 'FEED'} opcoes={Object.entries(FORMATOS).map(([valor, texto]) => ({ valor, texto }))} />
      <AreaTexto rotulo="Legenda (texto que vai no post)" nome="legenda" valor={p?.legenda} linhas={8} className="sm:col-span-2" dica="Até 2.200 caracteres. Inclua as hashtags aqui, se quiser." />
      <AreaTexto rotulo="Orientações para postar (opcional)" nome="observacao" valor={p?.observacao} linhas={3} className="sm:col-span-2" dica="Ex.: melhor horário, quem marcar, música do Reels, primeiro comentário." />
      <Selecao
        rotulo="Aparece na atividade"
        nome="atividadeId"
        valor={p ? p.atividadeId : padrao?.atividadeId}
        vazio="— nenhuma —"
        opcoes={atividades.map((a) => ({ valor: a.id, texto: `${a.data ? dataParaCampo(a.data).split('-').reverse().slice(0, 2).join('/') + ' · ' : ''}${a.titulo}` }))}
      />
      <Texto rotulo="Ordem no dia" nome="ordem" tipo="number" modo="numeric" valor={p?.ordem} dica="Só se houver mais de um post no mesmo dia." />
      <div className="sm:col-span-2">
        <BotaoEnviar>{p ? 'Salvar' : 'Criar e anexar imagens'}</BotaoEnviar>
      </div>
    </Formulario>
  )
}
