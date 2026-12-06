import Link from '@/components/link'
import { db } from '@/lib/db'
import { exigirAtividades } from '@/lib/auth'
import { hojeLocal, rotuloDia } from '@/lib/horario'
import { FORMATOS, ROTULO_SITUACAO_POSTAGEM, ehFormato, faltaParaPostar, situacaoPostagem, type SituacaoPostagem } from '@/lib/postagens'
import { Cabecalho, Cartao, Etiqueta, LinkBotao } from '@/components/ui'
import { BotaoEnviar, Formulario } from '@/components/form'
import { criarPostsDoPlano } from './actions'

const GRUPOS: SituacaoPostagem[] = ['ATRASADA', 'HOJE', 'PROXIMA', 'FUTURA']
const TOM = { POSTADA: 'verde', ATRASADA: 'vermelho', HOJE: 'amarelo', PROXIMA: 'azul', FUTURA: 'cinza' } as const

type Item = Awaited<ReturnType<typeof buscar>>[number]

const buscar = (postados: boolean) =>
  db.postagem.findMany({
    where: { ativo: true, postadaEm: postados ? { not: null } : null },
    orderBy: postados ? [{ postadaEm: 'desc' }] : [{ data: 'asc' }, { ordem: 'asc' }],
    take: postados ? 30 : undefined,
    include: { arquivos: { orderBy: [{ ordem: 'asc' }, { criadoEm: 'asc' }], select: { id: true, tipo: true } } },
  })

function Linha({ p, hoje }: { p: Item; hoje: string }) {
  const s = situacaoPostagem(p, hoje)
  const capa = p.arquivos[0]
  const falta = faltaParaPostar({ formato: p.formato, legenda: p.legenda, arquivos: p.arquivos.length })
  return (
    <li>
      <Link href={`/sistema/instagram/${p.id}`} className="flex items-center gap-3 py-3 hover:bg-stone-50">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-stone-100 text-xs text-stone-400">
          {capa ? (
            capa.tipo.startsWith('image/') ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/api/postagens/arquivo/${capa.id}`} alt="" className="h-full w-full object-cover" loading="lazy" />
            ) : (
              '▶ vídeo'
            )
          ) : (
            'sem imagem'
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-medium text-stone-800">{p.titulo}</span>
          <span className="block text-xs text-stone-500">
            {rotuloDia(p.data.toISOString().slice(0, 10))} · {ehFormato(p.formato) ? FORMATOS[p.formato] : p.formato}
            {p.arquivos.length > 1 && ` · ${p.arquivos.length} arquivos`}
          </span>
          {!p.postadaEm && (
            <span className="mt-1 block text-xs">{falta.length ? <span className="text-amber-700">Falta: {falta.join(' e ')}</span> : <span className="text-emerald-700">Pronto para postar</span>}</span>
          )}
        </span>
        <Etiqueta tom={TOM[s]}>{ROTULO_SITUACAO_POSTAGEM[s]}</Etiqueta>
      </Link>
    </li>
  )
}

export default async function Instagram() {
  await exigirAtividades()
  const hoje = hojeLocal()
  const [aPostar, postados, total] = await Promise.all([buscar(false), buscar(true), db.postagem.count({ where: { ativo: true } })])

  return (
    <div className="mx-auto max-w-3xl">
      <Cabecalho
        titulo="Posts do Instagram"
        descricao="Imagens e legendas prontas, na ordem e na data de postar. Abra no celular, salve, copie a legenda e poste."
        acoes={
          <>
            <LinkBotao href="/sistema/instagram/novo" variante="primario">
              + Novo post
            </LinkBotao>
            <LinkBotao href="/sistema/instagram/importar">Importar pacote</LinkBotao>
            <LinkBotao href="/sistema/instagram/mosaico">Mosaico da logo</LinkBotao>
          </>
        }
      />
      {total === 0 && (
        <Cartao titulo="Começar pelo calendário do plano de 90 dias" className="mb-4">
          <p className="mb-3 text-sm text-stone-600">
            Cria os 9 posts de lançamento e os 3 posts semanais (segunda, quarta e sexta) nas datas do plano, cada um ligado à sua atividade. Depois é só
            anexar as imagens e escrever a legenda de cada um.
          </p>
          <Formulario action={criarPostsDoPlano}>
            <BotaoEnviar>Criar os posts do plano</BotaoEnviar>
          </Formulario>
        </Cartao>
      )}
      <div className="space-y-4">
        {GRUPOS.map((g) => {
          const lista = aPostar.filter((p) => situacaoPostagem(p, hoje) === g)
          if (lista.length === 0) return null
          // O calendário fica todo aberto: a ordem e as datas são o que importa aqui.
          const conteudo = (
            <ul className="-my-3 divide-y divide-stone-100">
              {lista.map((p) => (
                <Linha key={p.id} p={p} hoje={hoje} />
              ))}
            </ul>
          )
          return (
            <Cartao key={g} titulo={`${g === 'ATRASADA' ? 'Atrasados' : ROTULO_SITUACAO_POSTAGEM[g]} (${lista.length})`} className={g === 'ATRASADA' ? 'ring-2 ring-red-100' : g === 'HOJE' ? 'ring-2 ring-amber-100' : ''}>
              {conteudo}
            </Cartao>
          )
        })}
        {postados.length > 0 && (
          <Cartao titulo={`Já postados (${postados.length})`}>
            <details>
              <summary className="cursor-pointer text-sm text-marca-700">Mostrar</summary>
              <ul className="mt-1 divide-y divide-stone-100">
                {postados.map((p) => (
                  <Linha key={p.id} p={p} hoje={hoje} />
                ))}
              </ul>
            </details>
          </Cartao>
        )}
        {total > 0 && aPostar.length === 0 && <p className="text-sm text-stone-500">Nenhum post esperando. 🌿</p>}
      </div>
    </div>
  )
}
