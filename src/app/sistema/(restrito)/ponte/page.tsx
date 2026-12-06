import { exigirPonte } from '@/lib/auth'
import { db } from '@/lib/db'
import { site } from '@/lib/site'
import { chaveDaPonte } from '@/lib/ponte'
import { rotuloInstante } from '@/lib/horario'
import { Aviso, Cabecalho, Cartao, Campo } from '@/components/ui'
import { BotaoAcao, BotaoEnviar, Formulario } from '@/components/form'
import Link from '@/components/link'
import { escreverRecado, marcarLida } from './actions'

const QUEM = { CHAT: 'Chat do Claude', CODE: 'Claude Code', USUARIO: 'Você' } as const

// Ponte chat ↔ Code: o chat do Claude manda pedidos e imagens pelo conector; o
// Code lê e responde aqui. Nada de dados de pacientes.
export default async function Ponte() {
  await exigirPonte()
  const chave = chaveDaPonte()
  const mensagens = await db.mensagemPonte.findMany({
    orderBy: [{ criadoEm: 'desc' }, { id: 'desc' }],
    take: 50,
    include: { arquivos: { select: { id: true, nome: true }, orderBy: [{ criadoEm: 'asc' }, { id: 'asc' }] } },
  })
  const naoLidas = mensagens.filter((m) => !m.lidaEm && m.origem !== 'USUARIO').length

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Cabecalho
        titulo="Chat ↔ Code"
        descricao={`Mensagens e imagens trocadas entre o chat do Claude e o Claude Code, sem precisar baixar e anexar.${naoLidas ? ` ${naoLidas} não lida(s).` : ''}`}
      />

      <Cartao titulo="Ligar o chat do Claude (uma vez só)">
        {!chave ? (
          <Aviso tom="amarelo">A ponte está desligada: falta a variável PONTE_CHAVE na Vercel.</Aviso>
        ) : (
          <>
            <ol className="list-decimal space-y-1 pl-5 text-sm text-stone-700">
              <li>No claude.ai, abra Configurações → Conectores → Adicionar conector personalizado.</li>
              <li>Nome: <strong>Érika Dias — ponte</strong>. Endereço: o que aparece abaixo (copie inteiro).</li>
              <li>
                Para o chat mandar imagens, em Configurações → Recursos (execução de código), libere o domínio <strong>www.erikadiaspsi.com.br</strong>.
              </li>
              <li>No chat, peça por exemplo: “mande esta arte e a legenda para o Code pela ponte”.</li>
            </ol>
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer text-marca-700">Mostrar o endereço do conector (é uma senha: não compartilhe)</summary>
              <code className="mt-2 block break-all rounded bg-stone-100 p-2 text-xs">{`${site.url}/api/mcp/${chave}`}</code>
            </details>
            <p className="mt-3 text-xs text-stone-500">Nunca mande dados de pacientes pela ponte.</p>
          </>
        )}
      </Cartao>

      <Cartao titulo="Escrever um recado">
        <Formulario action={escreverRecado} limparAoSalvar className="space-y-3">
          <Campo rotulo="Assunto">
            <input name="titulo" maxLength={200} required className="campo" />
          </Campo>
          <Campo rotulo="Recado">
            <textarea name="texto" rows={3} maxLength={20000} required className="campo" />
          </Campo>
          <BotaoEnviar>Gravar recado</BotaoEnviar>
        </Formulario>
      </Cartao>

      <Cartao titulo={`Mensagens (${mensagens.length})`}>
        {mensagens.length === 0 ? (
          <p className="text-sm text-stone-500">Nenhuma mensagem ainda.</p>
        ) : (
          <ul className="-my-3 divide-y divide-stone-100">
            {mensagens.map((m) => (
              <li key={m.id} className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-stone-500">
                    {QUEM[m.origem]} · {rotuloInstante(m.criadoEm)}
                    {!m.lidaEm && m.origem !== 'USUARIO' && <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-800">nova</span>}
                  </p>
                  {!m.lidaEm && m.origem !== 'USUARIO' && (
                    <Formulario action={marcarLida.bind(null, m.id)}>
                      <BotaoAcao>Marcar como lida</BotaoAcao>
                    </Formulario>
                  )}
                </div>
                <p className="mt-1 font-medium text-stone-800">{m.titulo}</p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-stone-700">{m.texto}</p>
                {m.arquivos.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {m.arquivos.map((a) => (
                      <li key={a.id}>
                        <a href={`/api/ponte/arquivo/${a.id}`} target="_blank" rel="noopener noreferrer" title={a.nome}>
                          {/* eslint-disable-next-line @next/next/no-img-element -- imagem privada, rota com login */}
                          <img src={`/api/ponte/arquivo/${a.id}`} alt={a.nome} className="h-28 w-auto rounded border border-stone-200 object-cover" loading="lazy" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
                {m.postagemId && (
                  <p className="mt-2 text-sm">
                    <Link href={`/sistema/instagram/${m.postagemId}`} className="text-marca-700 underline">
                      Virou um post — abrir
                    </Link>
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </Cartao>
    </div>
  )
}
