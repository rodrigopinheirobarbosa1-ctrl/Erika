import { exigirAtividades } from '@/lib/auth'
import { db } from '@/lib/db'
import { POSTS_MOSAICO, PREFIXO_MOSAICO, posicaoNoMosaico } from '@/lib/mosaico'
import { Aviso, Cabecalho, Cartao, LinkBotao } from '@/components/ui'
import { BotaoEnviar, Formulario } from '@/components/form'
import { aplicarMosaicoNosPosts } from '../actions'

// Mosaico da logo: os 9 posts do lançamento, cada um com um pedaço do monograma.
// Postados do 1 ao 9, o perfil do Instagram monta o desenho inteiro.
export default async function Mosaico() {
  await exigirAtividades()
  const armazenamento = Boolean(process.env.BLOB_READ_WRITE_TOKEN)
  const posts = await db.postagem.findMany({
    where: { id: { in: POSTS_MOSAICO }, ativo: true },
    select: {
      id: true,
      titulo: true,
      arquivos: { select: { id: true, nome: true }, orderBy: [{ ordem: 'asc' }, { criadoEm: 'asc' }], take: 1 },
    },
  })
  const porId = new Map(posts.map((p) => [p.id, p]))
  const itens = POSTS_MOSAICO.map((id, i) => {
    const p = porId.get(id)
    const capa = p?.arquivos[0]
    return { numero: i + 1, titulo: p?.titulo ?? `Post ${i + 1} (não encontrado)`, capa, comMosaico: Boolean(capa?.nome.startsWith(PREFIXO_MOSAICO)), ...posicaoNoMosaico(i + 1) }
  })
  const prontos = itens.filter((x) => x.comMosaico).length
  // Como o perfil mostra: o mais novo (Post 9) em cima à esquerda.
  const grade = [...itens].sort((a, b) => a.linha - b.linha || a.coluna - b.coluna)

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Cabecalho
        titulo="Mosaico da logo no perfil"
        descricao="Cada um dos 9 posts do lançamento leva um pedaço do “E” da logo, bem clarinho. Postados do 1 ao 9, o perfil monta o desenho inteiro."
        acoes={<LinkBotao href="/sistema/instagram">Voltar</LinkBotao>}
      />
      <Cartao titulo={`Situação: ${prontos} de 9 posts com o mosaico`}>
        {!armazenamento ? (
          <Aviso tom="amarelo">O armazenamento de imagens ainda não está ligado na Vercel.</Aviso>
        ) : prontos < 9 ? (
          <>
            <p className="mb-3 text-sm text-stone-600">
              O botão troca a 1ª imagem de cada post pela mesma imagem com o pedaço da logo. Nos carrosséis, só a 1ª imagem muda (é a que aparece no perfil).
              Leva alguns segundos.
            </p>
            <Formulario action={aplicarMosaicoNosPosts}>
              <BotaoEnviar>Aplicar o mosaico nos 9 posts</BotaoEnviar>
            </Formulario>
          </>
        ) : (
          <Aviso tom="verde">Os 9 posts já estão com o mosaico.</Aviso>
        )}
      </Cartao>
      <Cartao titulo="Como vai ficar no perfil">
        <ul className="grid grid-cols-3 gap-[3px]">
          {grade.map((x) => (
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
      <Cartao titulo="Para o desenho aparecer certo no Instagram">
        <ol className="list-decimal space-y-1 pl-5 text-sm text-stone-700">
          <li>Poste na ordem: Post 1, depois 2, 3… até o 9. O Instagram põe o mais novo em cima à esquerda.</li>
          <li>Baixe as imagens por aqui (depois de aplicar o mosaico) e poste sem recortar nem filtrar.</li>
          <li>Se algum já tinha sido postado sem o mosaico, apague no Instagram e poste de novo, na ordem.</li>
          <li>Depois dos 9, pode postar um por vez. Cada post novo empurra a grade uma casa e o desenho fica torto por uns dias; quando completar 3 novos (uma linha inteira), ele volta a se encaixar, uma linha mais para baixo.</li>
        </ol>
      </Cartao>
    </div>
  )
}
