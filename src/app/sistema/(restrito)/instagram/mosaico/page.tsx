import { exigirAtividades } from '@/lib/auth'
import { db } from '@/lib/db'
import { BLOCOS_MOSAICO, PREFIXO_MOSAICO, posicaoNoMosaico } from '@/lib/mosaico'
import { Aviso, Cabecalho, Cartao, LinkBotao } from '@/components/ui'
import { BotaoEnviar, Formulario } from '@/components/form'
import { aplicarMosaicoNosPosts } from '../actions'

// Mosaico da logo: cada bloco de 9 posts leva o monograma dividido em 9 pedaços.
// Postados em ordem, o perfil do Instagram monta uma logo inteira por bloco.
export default async function Mosaico() {
  await exigirAtividades()
  const armazenamento = Boolean(process.env.BLOB_READ_WRITE_TOKEN)
  const posts = await db.postagem.findMany({
    where: { id: { in: BLOCOS_MOSAICO.flatMap((b) => b.posts) }, ativo: true },
    select: {
      id: true,
      titulo: true,
      arquivos: { select: { id: true, nome: true }, orderBy: [{ ordem: 'asc' }, { criadoEm: 'asc' }], take: 1 },
    },
  })
  const porId = new Map(posts.map((p) => [p.id, p]))
  // Blocos do mais novo para o mais antigo: é como o perfil mostra.
  const blocos = [...BLOCOS_MOSAICO].reverse().map((bloco) => {
    const itens = bloco.posts.map((id, i) => {
      const p = porId.get(id)
      const capa = p?.arquivos[0]
      const numero = bloco.primeiro + i
      return { numero, capa, comMosaico: Boolean(capa?.nome.startsWith(PREFIXO_MOSAICO)), ...posicaoNoMosaico(i + 1) }
    })
    return {
      ...bloco,
      prontos: itens.filter((x) => x.comMosaico).length,
      comImagem: itens.filter((x) => x.capa).length,
      // O mais novo do bloco em cima à esquerda.
      grade: [...itens].sort((a, b) => a.linha - b.linha || a.coluna - b.coluna),
    }
  })
  const pendentes = blocos.reduce((n, b) => n + (b.comImagem - b.prontos), 0)
  const ultimo = BLOCOS_MOSAICO[BLOCOS_MOSAICO.length - 1]

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Cabecalho
        titulo="Mosaico da logo no perfil"
        descricao="Cada bloco de 9 posts leva o “E” da logo dividido em 9 pedaços, bem clarinho. Postados em ordem, o perfil monta uma logo inteira por bloco."
        acoes={<LinkBotao href="/sistema/instagram">Voltar</LinkBotao>}
      />
      <Cartao titulo="Aplicar o mosaico">
        {!armazenamento ? (
          <Aviso tom="amarelo">O armazenamento de imagens ainda não está ligado na Vercel.</Aviso>
        ) : pendentes > 0 ? (
          <>
            <p className="mb-3 text-sm text-stone-600">
              O botão troca a 1ª imagem de cada post (que já tenha imagem) pela mesma imagem com o seu pedaço da logo. Nos carrosséis, só a 1ª imagem muda.
              Post que já tem o mosaico fica como está. Leva alguns segundos.
            </p>
            <Formulario action={aplicarMosaicoNosPosts}>
              <BotaoEnviar>Aplicar o mosaico ({pendentes} post{pendentes > 1 ? 's' : ''})</BotaoEnviar>
            </Formulario>
          </>
        ) : (
          <Aviso tom="verde">Todos os posts que já têm imagem estão com o mosaico.</Aviso>
        )}
      </Cartao>
      {blocos.map((b) => (
        <Cartao key={b.primeiro} titulo={`${b.titulo}: ${b.prontos} de 9 com o mosaico`}>
          {b.comImagem < 9 && (
            <p className="mb-3 text-sm text-stone-600">
              {9 - b.comImagem} post(s) ainda sem imagem.
              {b.primeiro === 10 && ' Primeiro use o botão “Trazer os posts 10 a 18 da ponte” em Posts do Instagram → Importar.'}
            </p>
          )}
          <ul className="grid grid-cols-3 gap-[3px]">
            {b.grade.map((x) => (
              <li key={x.numero} className="relative aspect-[3/4] overflow-hidden bg-stone-100">
                {x.capa && (
                  // eslint-disable-next-line @next/next/no-img-element -- imagem privada, servida pela rota com login
                  <img src={`/api/postagens/arquivo/${x.capa.id}`} alt="" className="h-full w-full object-cover" />
                )}
                <span className="absolute left-1 top-1 rounded bg-white/90 px-1.5 py-0.5 text-[0.65rem] font-semibold text-stone-700">{x.numero}</span>
              </li>
            ))}
          </ul>
        </Cartao>
      ))}
      <Cartao titulo="Para o desenho aparecer certo no Instagram">
        <ol className="list-decimal space-y-1 pl-5 text-sm text-stone-700">
          <li>Aplique o mosaico ANTES de baixar as imagens para postar. Poste sem recortar nem filtrar.</li>
          <li>Poste sempre na ordem dos números (10, depois 11, 12…). O Instagram põe o mais novo em cima à esquerda.</li>
          <li>
            Enquanto um bloco está incompleto, a logo nova aparece pela metade em cima da anterior: a cada 3 posts entra uma linha da logo nova. Com o
            Post {ultimo.primeiro + 8}, ela fica inteira, e a logo anterior continua inteira logo abaixo.
          </li>
          <li>Se algum post saiu sem o mosaico, apague no Instagram e poste de novo, na ordem.</li>
        </ol>
      </Cartao>
    </div>
  )
}
