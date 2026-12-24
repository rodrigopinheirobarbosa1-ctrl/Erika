import { exigirCaixaInstagram } from '@/lib/auth'
import { CONTA_CAIXA, DIAS_SEMANA, FORMATOS_CAIXA, HORARIOS, ROTA_RETORNO, ehFormatoCaixa, paradoHaTempo, problemaDoPost, proximasVagas } from '@/lib/caixa-instagram'
import { ritmoAtual, situacaoDaConexao } from '@/lib/caixa-instagram-servidor'
import { db } from '@/lib/db'
import { rotuloInstante } from '@/lib/horario'
import { site } from '@/lib/site'
import { BotaoAcao, BotaoEnviar, Formulario } from '@/components/form'
import { EnviarPacoteCaixa, NovoPostCaixa } from '@/components/caixa-instagram'
import { CopiarTexto } from '@/components/copiar-texto'
import { Aviso, Cabecalho, Cartao, Etiqueta } from '@/components/ui'
import * as acoes from './actions'

// "Publicar agora" espera o Instagram processar o vídeo (pode levar alguns minutos).
export const maxDuration = 300

const AVISOS: Record<string, { tom: 'verde' | 'vermelho' | 'amarelo'; texto: string }> = {
  ok: { tom: 'verde', texto: 'Instagram conectado. Os posts aprovados já podem sair.' },
  recusado: { tom: 'amarelo', texto: 'A permissão não foi dada na tela da Meta. Nada foi guardado.' },
  expirou: { tom: 'amarelo', texto: 'A conexão demorou demais. Clique em Conectar de novo.' },
  falhou: { tom: 'vermelho', texto: 'A Meta recusou a conexão.' },
  'sem-credenciais': { tom: 'amarelo', texto: 'Guarde primeiro os três dados do app da Meta.' },
}
const ESTADOS = {
  AGUARDANDO: { tom: 'cinza', texto: 'Na fila' },
  PROCESSANDO: { tom: 'azul', texto: 'O Instagram está processando' },
  PUBLICANDO: { tom: 'azul', texto: 'Publicando' },
  ERRO: { tom: 'vermelho', texto: 'Não saiu' },
} as const
const COMO_SAIU: Record<string, string> = { ROTINA: 'saiu sozinho', BOTAO: 'pelo botão Publicar agora', MANUAL: 'postado à mão' }

const buscar = (publicados: boolean) =>
  db.postCaixa.findMany({
    where: { status: publicados ? 'PUBLICADO' : { not: 'PUBLICADO' } },
    orderBy: publicados ? [{ publicadoEm: 'desc' }] : [{ ordem: 'asc' }, { criadoEm: 'asc' }],
    include: { arquivos: { orderBy: [{ ordem: 'asc' }, { criadoEm: 'asc' }], select: { id: true, tipo: true, nome: true } } },
  })
type Post = Awaited<ReturnType<typeof buscar>>[number]

function Arquivos({ p }: { p: Post }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {p.arquivos.map((a, i) =>
        a.tipo.startsWith('image/') ? (
          <a key={a.id} href={`/api/caixa-instagram/arquivo/${a.id}`} target="_blank" rel="noopener" className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/caixa-instagram/arquivo/${a.id}`} alt={`${p.titulo}, imagem ${i + 1}`} className="h-40 rounded-lg border border-stone-200" loading="lazy" />
          </a>
        ) : (
          <video key={a.id} src={`/api/caixa-instagram/arquivo/${a.id}`} controls preload="metadata" className="h-64 rounded-lg border border-stone-200" />
        ),
      )}
    </div>
  )
}

function ItemDaFila({ p, posicao, total, previsao, conectada, agora }: { p: Post; posicao: number; total: number; previsao?: Date; conectada: boolean; agora: Date }) {
  const estado = ESTADOS[p.status as keyof typeof ESTADOS] ?? ESTADOS.AGUARDANDO
  const problema = problemaDoPost(p)
  const parado = (p.status === 'PROCESSANDO' || p.status === 'PUBLICANDO') && paradoHaTempo(p.atualizadoEm, agora)
  const editavel = p.status === 'AGUARDANDO' || p.status === 'ERRO'
  return (
    <li className="py-4">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="font-medium text-stone-800">
          {posicao}. {p.titulo}
        </span>
        <span className="text-xs text-stone-500">{ehFormatoCaixa(p.formato) ? FORMATOS_CAIXA[p.formato] : p.formato}</span>
        <Etiqueta tom={estado.tom}>{estado.texto}</Etiqueta>
        {editavel && <Etiqueta tom={p.aprovado ? 'verde' : 'amarelo'}>{p.aprovado ? 'Aprovado' : 'Falta aprovar'}</Etiqueta>}
        {p.rotuloIa && <span className="text-xs text-stone-500">com rótulo de IA</span>}
      </div>
      {previsao && <p className="mb-2 text-sm text-stone-600">Previsão: {rotuloInstante(previsao)}</p>}
      {p.erro && <p className="mb-2 text-sm text-red-700">{p.erro}</p>}
      {problema && p.erro !== problema && <p className="mb-2 text-sm text-amber-700">{problema}</p>}
      <Arquivos p={p} />
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-marca-700">Ver{editavel ? ' ou mudar' : ''} a legenda</summary>
        {editavel ? (
          <Formulario key={p.atualizadoEm.toISOString()} action={acoes.editar.bind(null, p.id)} className="mt-3 grid gap-3">
            <label className="block">
              <span className="rotulo">Nome do post</span>
              <input name="titulo" defaultValue={p.titulo} required className="campo" />
            </label>
            <label className="block">
              <span className="rotulo">Legenda</span>
              <textarea name="legenda" defaultValue={p.legenda} rows={10} maxLength={2200} required className="campo" />
            </label>
            <label className="flex items-center gap-2 text-stone-700">
              <input type="checkbox" name="rotuloIa" value="1" defaultChecked={p.rotuloIa} className="h-5 w-5" /> Mostrar o rótulo &quot;informações de IA&quot;
            </label>
            <div>
              <BotaoEnviar variante="secundario">Salvar mudança</BotaoEnviar>
            </div>
          </Formulario>
        ) : (
          <p className="mt-2 whitespace-pre-line text-stone-700">{p.legenda}</p>
        )}
      </details>
      <div className="mt-3 flex flex-wrap gap-2">
        {p.status === 'AGUARDANDO' && !p.aprovado && !problema && (
          <Formulario action={acoes.aprovar.bind(null, p.id, p.atualizadoEm.toISOString())}>
            <BotaoAcao variante="primario">Aprovar</BotaoAcao>
          </Formulario>
        )}
        {p.aprovado && conectada && (p.status === 'AGUARDANDO' || parado) && (
          <Formulario action={acoes.publicarAgora.bind(null, p.id)}>
            <BotaoAcao variante="primario" confirmar={`Publicar "${p.titulo}" agora no @${CONTA_CAIXA}?`}>
              Publicar agora
            </BotaoAcao>
          </Formulario>
        )}
        {p.status === 'ERRO' && (
          <Formulario action={acoes.tentarDeNovo.bind(null, p.id)}>
            <BotaoAcao variante="primario">Pôr de volta na fila</BotaoAcao>
          </Formulario>
        )}
        {editavel && p.aprovado && (
          <Formulario action={acoes.tirarAprovacao.bind(null, p.id)}>
            <BotaoAcao>Tirar aprovação</BotaoAcao>
          </Formulario>
        )}
        {posicao > 1 && (
          <Formulario action={acoes.mover.bind(null, p.id, 'subir')}>
            <BotaoAcao>Subir</BotaoAcao>
          </Formulario>
        )}
        {posicao < total && (
          <Formulario action={acoes.mover.bind(null, p.id, 'descer')}>
            <BotaoAcao>Descer</BotaoAcao>
          </Formulario>
        )}
        {editavel && (
          <>
            <Formulario action={acoes.marcarPostadoAMao.bind(null, p.id)}>
              <BotaoAcao confirmar="Marcar como já postado pelo celular? Ele sai da fila sem publicar.">Já postei à mão</BotaoAcao>
            </Formulario>
            <Formulario action={acoes.excluir.bind(null, p.id)}>
              <BotaoAcao variante="perigo" confirmar="Excluir este post da fila? As imagens dele também são apagadas daqui.">
                Excluir
              </BotaoAcao>
            </Formulario>
          </>
        )}
      </div>
    </li>
  )
}

function Copiar({ texto }: { texto: string }) {
  return (
    <span className="my-1 flex flex-wrap items-center gap-2">
      <code className="select-all break-all rounded-md bg-stone-100 px-3 py-2 text-xs">{texto}</code>
      <CopiarTexto texto={texto} rotulo="Copiar" />
    </span>
  )
}

export default async function CaixaInstagram({ searchParams }: { searchParams: Promise<{ ig?: string; motivo?: string }> }) {
  await exigirCaixaInstagram()
  const [sp, sit, ritmo, fila, publicados] = await Promise.all([searchParams, situacaoDaConexao(), ritmoAtual(), buscar(false), buscar(true)])
  const agora = new Date()
  const aviso = AVISOS[sp.ig ?? '']
  const armazenamento = Boolean(process.env.BLOB_READ_WRITE_TOKEN)
  const usadas = new Set([...fila, ...publicados].flatMap((p) => p.vaga ?? []))
  // Mesma ordem da rotina: o que parou no meio e depois os aprovados.
  const aSair = [...fila.filter((p) => p.status === 'PROCESSANDO' || p.status === 'PUBLICANDO'), ...fila.filter((p) => p.status === 'AGUARDANDO' && p.aprovado)]
  const vagas = sit.conectada ? proximasVagas(ritmo, agora, usadas, aSair.length) : []
  const previsao = new Map(aSair.map((p, i) => [p.id, vagas[i]]))
  const semAprovar = fila.filter((p) => p.status === 'AGUARDANDO' && !p.aprovado && !problemaDoPost(p)).length

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Cabecalho titulo="Instagram da Caixa de Conversas" descricao={`Fila do perfil @${CONTA_CAIXA}. Só sai o que estiver aprovado, um post por horário, na ordem da fila.`} />
      {aviso && (
        <Aviso tom={aviso.tom}>
          {aviso.texto} {sp.ig === 'falhou' && sp.motivo}
        </Aviso>
      )}
      {sit.erroGeral && <Aviso tom="vermelho">A fila está parada: {sit.erroGeral}</Aviso>}

      <Cartao titulo="Conexão">
        <p className="mb-3 text-sm text-stone-700">
          {sit.conectada ? (
            <>
              <strong>@{CONTA_CAIXA} conectada</strong> desde {rotuloInstante(new Date(sit.conectadaEm!))}. {sit.venceEm ? `A autorização vence em ${rotuloInstante(new Date(sit.venceEm))}.` : 'A autorização não vence.'}
            </>
          ) : (
            <strong>Ainda não conectada: nada sai sozinho.</strong>
          )}
          {sit.ultimaRotina && (
            <span className="mt-1 block text-xs text-stone-500">
              Última rodada: {rotuloInstante(new Date(sit.ultimaRotina))} ({sit.ultimoResumo})
            </span>
          )}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {sit.temCredenciais && (
            // Link comum (não o do Next): sai do sistema para a tela da Meta.
            <a href="/api/caixa-instagram/conectar" className={sit.conectada ? 'btn-secundario' : 'btn-primario'}>
              {sit.conectada ? 'Conectar de novo' : 'Conectar o Instagram'}
            </a>
          )}
          {sit.conectada && (
            <Formulario action={acoes.desconectar}>
              <BotaoAcao variante="perigo" confirmar="Desconectar? Nada mais sai sozinho até conectar de novo." className="min-h-[42px]">
                Desconectar
              </BotaoAcao>
            </Formulario>
          )}
        </div>
        <details className="mt-4 text-sm" open={!sit.temCredenciais}>
          <summary className="cursor-pointer text-marca-700">Dados do app da Meta {sit.temCredenciais ? '(guardados)' : '(primeira vez)'}</summary>
          <div className="mt-3 text-stone-700">
            Endereço de retorno, para colar na Meta em &quot;URIs de redirecionamento do OAuth válidos&quot;:
            <Copiar texto={site.url + ROTA_RETORNO} />
          </div>
          <Formulario action={acoes.salvarCredenciais} limparAoSalvar className="mt-3 grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="rotulo">ID do app</span>
              <input name="appId" required inputMode="numeric" autoComplete="off" className="campo" />
            </label>
            <label className="block">
              <span className="rotulo">Chave secreta do app</span>
              {/* Não é type="password": o Chrome preenchia aqui o e-mail e a senha de entrar no sistema. */}
              <input name="segredo" type="text" required autoComplete="off" spellCheck={false} className="campo [-webkit-text-security:disc]" />
            </label>
            <label className="block">
              <span className="rotulo">ID da configuração</span>
              <input name="configId" required inputMode="numeric" autoComplete="off" className="campo" />
            </label>
            <div className="sm:col-span-3">
              <BotaoEnviar variante="secundario">{sit.temCredenciais ? 'Trocar os dados' : 'Guardar os dados'}</BotaoEnviar>
              <p className="mt-2 text-xs text-stone-500">A chave secreta fica criptografada. Cole só aqui, nunca no chat.</p>
            </div>
          </Formulario>
        </details>
      </Cartao>

      <Cartao titulo="Dias e horários">
        <Formulario key={JSON.stringify(ritmo)} action={acoes.salvarRitmo}>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-stone-700">
            {HORARIOS.map((h) => (
              <label key={h} className="flex items-center gap-2">
                <input type="checkbox" name="horario" value={h} defaultChecked={ritmo.horarios.includes(h)} className="h-5 w-5" /> {h}h
              </label>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-stone-700">
            {DIAS_SEMANA.map((d, i) => (
              <label key={d} className="flex items-center gap-2">
                <input type="checkbox" name="dia" value={i} defaultChecked={ritmo.dias.includes(i)} className="h-5 w-5" /> {d}
              </label>
            ))}
          </div>
          <p className="my-3 text-xs text-stone-500">Um post em cada horário marcado. Como o servidor é gratuito, pode sair até 1 hora depois. Tudo desmarcado = a fila fica parada.</p>
          <BotaoEnviar variante="secundario">Salvar horários</BotaoEnviar>
        </Formulario>
      </Cartao>

      <Cartao
        titulo={`Fila (${fila.length})`}
        acao={
          semAprovar > 1 ? (
            <Formulario action={acoes.aprovarTodos}>
              <BotaoAcao confirmar={`Aprovar os ${semAprovar} posts que faltam? Confira as imagens e legendas antes: eles vão sair sozinhos, um por horário.`}>Aprovar os {semAprovar} que faltam</BotaoAcao>
            </Formulario>
          ) : undefined
        }
      >
        {fila.length ? (
          <ol className="-my-4 divide-y divide-stone-100">
            {fila.map((p, i) => (
              <ItemDaFila key={p.id} p={p} posicao={i + 1} total={fila.length} previsao={previsao.get(p.id)} conectada={sit.conectada} agora={agora} />
            ))}
          </ol>
        ) : (
          <p className="text-sm text-stone-500">Nenhum post na fila.</p>
        )}
      </Cartao>

      <Cartao titulo="Pôr posts na fila">
        {armazenamento ? (
          <>
            <p className="mb-3 text-sm text-stone-600">O pacote que o Claude prepara já traz imagens, vídeos, legendas e a ordem. Pode enviar o mesmo pacote de novo: nada se repete.</p>
            <EnviarPacoteCaixa />
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer text-marca-700">Pôr um post avulso</summary>
              <div className="mt-3">
                <NovoPostCaixa />
              </div>
            </details>
          </>
        ) : (
          <Aviso tom="amarelo">O armazenamento de imagens ainda não está ligado na Vercel.</Aviso>
        )}
      </Cartao>

      {publicados.length > 0 && (
        <Cartao titulo={`Publicados (${publicados.length})`}>
          <ul className="-my-2 divide-y divide-stone-100 text-sm">
            {publicados.map((p) => (
              <li key={p.id} className="py-2 text-stone-700">
                <span className="font-medium">{p.titulo}</span>
                <span className="block text-xs text-stone-500">
                  {p.publicadoEm && rotuloInstante(p.publicadoEm)}, {COMO_SAIU[p.comoSaiu ?? ''] ?? ''}
                  {p.permalink && (
                    <>
                      {' · '}
                      <a href={p.permalink} target="_blank" rel="noopener noreferrer" className="text-marca-700 underline">
                        ver no Instagram
                      </a>
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </Cartao>
      )}
    </div>
  )
}
