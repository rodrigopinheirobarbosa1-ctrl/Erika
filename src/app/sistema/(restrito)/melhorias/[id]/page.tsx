import { notFound } from 'next/navigation'
import { exigirMelhorias } from '@/lib/auth'
import { db } from '@/lib/db'
import { rotuloInstante } from '@/lib/horario'
import { trataMelhorias } from '@/lib/permissoes'
import { PRIORIDADES, STATUS, textoParaClaude } from '@/lib/pedidos-melhoria'
import { Cabecalho, Cartao, Etiqueta, LinkBotao } from '@/components/ui'
import { BotaoEnviar, Formulario } from '@/components/form'
import { Selecao } from '@/components/campos'
import { CopiarTexto } from '@/components/copiar-texto'
import { atualizarPedido } from '../actions'

export default async function PedidoMelhoria({ params }: { params: Promise<{ id: string }> }) {
  const usuario = await exigirMelhorias()
  const { id } = await params
  const p = await db.pedidoMelhoria.findUnique({ where: { id }, include: { arquivos: { orderBy: [{ ordem: 'asc' }, { criadoEm: 'asc' }] } } })
  if (!p) notFound()
  const trata = trataMelhorias(usuario.papel)

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Cabecalho
        titulo={`Pedido nº ${p.numero}`}
        descricao={p.titulo}
        acoes={
          <>
            {trata && <CopiarTexto rotulo="Copiar para o Claude" texto={textoParaClaude({ ...p, prints: p.arquivos.length })} />}
            <LinkBotao href="/sistema/melhorias">Voltar</LinkBotao>
          </>
        }
      />

      <Cartao>
        <div className="flex flex-wrap gap-2">
          <Etiqueta tom={STATUS[p.status].tom}>{STATUS[p.status].nome}</Etiqueta>
          <Etiqueta tom={PRIORIDADES[p.prioridade].tom}>{PRIORIDADES[p.prioridade].nome}</Etiqueta>
        </div>
        <p className="mt-2 text-xs text-stone-500">
          Pedido por {p.criadoPorNome}, {rotuloInstante(p.criadoEm)}
          {p.concluidoEm && ` · concluído ${rotuloInstante(p.concluidoEm)}`}
        </p>
        <dl className="mt-4 space-y-4 text-sm">
          <div>
            <dt className="font-medium text-stone-700">Onde</dt>
            <dd className="text-stone-700">{p.pagina}</dd>
          </div>
          <div>
            <dt className="font-medium text-stone-700">Como está hoje</dt>
            <dd className="whitespace-pre-wrap text-stone-700">{p.hoje || '—'}</dd>
          </div>
          <div>
            <dt className="font-medium text-stone-700">Como gostaria que ficasse</dt>
            <dd className="whitespace-pre-wrap text-stone-700">{p.desejado}</dd>
          </div>
          {p.resposta && (
            <div className="rounded-lg bg-marca-50 p-3">
              <dt className="font-medium text-marca-800">Resposta</dt>
              <dd className="whitespace-pre-wrap text-marca-900">{p.resposta}</dd>
            </div>
          )}
        </dl>
        {p.arquivos.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-3">
            {p.arquivos.map((a) => (
              <li key={a.id}>
                <a href={`/api/melhorias/arquivo/${a.id}`} target="_blank" rel="noopener noreferrer" title="Abrir em tamanho real">
                  {/* eslint-disable-next-line @next/next/no-img-element -- imagem privada, rota com login */}
                  <img src={`/api/melhorias/arquivo/${a.id}`} alt={a.nome} className="h-40 w-auto rounded border border-stone-200" loading="lazy" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </Cartao>

      {trata && (
        <Cartao titulo="Andamento">
          <Formulario action={atualizarPedido.bind(null, p.id)} className="space-y-3">
            <Selecao
              rotulo="Status"
              nome="status"
              valor={p.status}
              opcoes={Object.entries(STATUS).map(([valor, s]) => ({ valor, texto: `${s.nome} — ${s.explicacao}` }))}
            />
            <label className="block">
              <span className="rotulo">Resposta para a Erika (o que foi feito, dúvidas, por que não será feito)</span>
              <textarea name="resposta" rows={3} maxLength={5000} defaultValue={p.resposta ?? ''} className="campo" />
            </label>
            <BotaoEnviar>Salvar</BotaoEnviar>
          </Formulario>
        </Cartao>
      )}
    </div>
  )
}
