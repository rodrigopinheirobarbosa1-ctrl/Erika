import { exigirAtividades } from '@/lib/auth'
import { POSTS_PACOTE } from '@/lib/pacote-lancamento'
import { Aviso, Cabecalho, Cartao, LinkBotao } from '@/components/ui'
import { ImportarPacote } from '@/components/postagem'

export default async function Importar() {
  await exigirAtividades()
  const armazenamento = Boolean(process.env.BLOB_READ_WRITE_TOKEN)
  const imagens = POSTS_PACOTE.reduce((n, p) => n + p.arquivos.length, 0)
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
    </div>
  )
}
