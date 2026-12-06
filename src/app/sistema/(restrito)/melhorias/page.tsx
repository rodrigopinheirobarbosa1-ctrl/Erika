import { exigirMelhorias } from '@/lib/auth'
import { db } from '@/lib/db'
import { rotuloInstante } from '@/lib/horario'
import { trataMelhorias } from '@/lib/permissoes'
import { EM_ABERTO, PRIORIDADES, STATUS } from '@/lib/pedidos-melhoria'
import { Aviso, Cabecalho, Cartao, Etiqueta } from '@/components/ui'
import { FormularioMelhoria } from '@/components/formulario-melhoria'
import Link from '@/components/link'

// Pedidos de melhoria do site/sistema: a psicóloga descreve em campos guiados;
// o administrador acompanha e repassa ao Claude. Nada de dados de pacientes.
export default async function Melhorias() {
  const usuario = await exigirMelhorias()
  const pedidos = await db.pedidoMelhoria.findMany({
    orderBy: [{ criadoEm: 'desc' }],
    take: 200,
    include: { _count: { select: { arquivos: true } } },
  })
  const abertos = pedidos.filter((p) => EM_ABERTO.includes(p.status))
  const fechados = pedidos.filter((p) => !EM_ABERTO.includes(p.status))
  // Em aberto: urgentes primeiro, depois os mais antigos.
  const peso = { URGENTE: 0, IMPORTANTE: 1, QUANDO_DER: 2 } as const
  abertos.sort((a, b) => peso[a.prioridade] - peso[b.prioridade] || a.criadoEm.getTime() - b.criadoEm.getTime())

  const lista = (itens: typeof pedidos) => (
    <ul className="-my-3 divide-y divide-stone-100">
      {itens.map((p) => (
        <li key={p.id} className="py-3">
          <Link href={`/sistema/melhorias/${p.id}`} className="group block">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-stone-400">nº {p.numero}</span>
              <span className="font-medium text-stone-800 group-hover:text-marca-700 group-hover:underline">{p.titulo}</span>
              <Etiqueta tom={STATUS[p.status].tom}>{STATUS[p.status].nome}</Etiqueta>
              {EM_ABERTO.includes(p.status) && <Etiqueta tom={PRIORIDADES[p.prioridade].tom}>{PRIORIDADES[p.prioridade].nome}</Etiqueta>}
            </div>
            <p className="mt-0.5 text-xs text-stone-500">
              {p.pagina} · {p.criadoPorNome}, {rotuloInstante(p.criadoEm)}
              {p._count.arquivos > 0 && ` · ${p._count.arquivos} print(s)`}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  )

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Cabecalho
        titulo="Melhorias do site"
        descricao="Peça mudanças no site ou no sistema. Quanto mais detalhes, mais rápido e certo fica o resultado."
      />

      <Cartao titulo="Novo pedido">
        <FormularioMelhoria />
      </Cartao>

      <Aviso tom="amarelo">Nunca escreva nome, conversa ou dado de saúde de paciente nos pedidos nem nos prints.</Aviso>

      <Cartao titulo={`Em aberto (${abertos.length})`}>
        {abertos.length ? lista(abertos) : <p className="text-sm text-stone-500">Nenhum pedido em aberto.</p>}
      </Cartao>

      {fechados.length > 0 && <Cartao titulo={`Concluídos (${fechados.length})`}>{lista(fechados)}</Cartao>}

      {trataMelhorias(usuario.papel) && (
        <p className="text-xs text-stone-500">
          Para repassar ao Claude: abra o pedido e use “Copiar para o Claude”, ou peça ao Claude “veja os pedidos de melhoria novos” (ele lê pelo conector da ponte).
        </p>
      )}
    </div>
  )
}
