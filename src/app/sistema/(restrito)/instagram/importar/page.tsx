import { exigirAtividades } from '@/lib/auth'
import { POSTS_PACOTE } from '@/lib/pacote-lancamento'
import { Aviso, Cabecalho, Cartao, LinkBotao } from '@/components/ui'
import { ImportarPacote } from '@/components/postagem'
import { BotaoEnviar, Formulario } from '@/components/form'
import { db } from '@/lib/db'
import { POSTS_SEMANAS_4_6 } from '@/lib/posts-semanas-4-6'
import { trazerPostsDaPonte } from '../actions'

export default async function Importar() {
  await exigirAtividades()
  const armazenamento = Boolean(process.env.BLOB_READ_WRITE_TOKEN)
  const imagens = POSTS_PACOTE.reduce((n, p) => n + p.arquivos.length, 0)
  const ponte = await db.postagem.findMany({
    where: { id: { in: POSTS_SEMANAS_4_6.map((p) => p.id) } },
    select: { id: true, postadaEm: true, _count: { select: { arquivos: true } } },
  })
  const prontosPonte = ponte.filter((p) => p._count.arquivos > 0 || p.postadaEm).length
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Cabecalho
        titulo="Importar pacote de lançamento"
        descricao="Documento “Entrega Site e Instagram” (dez/2026): 9 posts e 5 destaques, com textos, datas e imagens."
        acoes={<LinkBotao href="/sistema/instagram">Voltar</LinkBotao>}
      />
      <Cartao titulo="Como funciona">
        <ol className="list-decimal space-y-1 pl-5 text-sm text-stone-700">
          <li>Escolha o arquivo <strong>erika-dias-imagens.zip</strong> (o mesmo que veio com o documento).</li>
          <li>O sistema coloca a legenda, a data e o formato de cada post e cria os 5 destaques.</li>
          <li>Depois envia as {imagens} imagens, cada uma no post certo, na ordem do carrossel.</li>
        </ol>
        <p className="mt-3 text-xs text-stone-500">
          Pode repetir sem medo: post que já tem imagem ou já foi postado não é alterado. As imagens do site (pasta 01) não entram aqui.
        </p>
      </Cartao>
      <Cartao>{armazenamento ? <ImportarPacote /> : <Aviso tom="amarelo">O armazenamento de imagens ainda não está ligado na Vercel.</Aviso>}</Cartao>
      <Cartao titulo="Posts 10 a 18 (vieram do chat pela ponte)">
        <p className="mb-3 text-sm text-stone-600">
          As artes e legendas das semanas 4, 5 e 6 do plano, que o chat do Claude mandou pela ponte. O botão coloca cada imagem no post certo,
          com a legenda e as observações. Nenhum post é marcado como postado.
        </p>
        {!armazenamento ? (
          <Aviso tom="amarelo">O armazenamento de imagens ainda não está ligado na Vercel.</Aviso>
        ) : prontosPonte < POSTS_SEMANAS_4_6.length ? (
          <Formulario action={trazerPostsDaPonte}>
            <BotaoEnviar>Trazer os posts 10 a 18 da ponte</BotaoEnviar>
          </Formulario>
        ) : (
          <Aviso tom="verde">Os 9 posts já estão com imagem.</Aviso>
        )}
      </Cartao>
    </div>
  )
}
