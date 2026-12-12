import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { exigirEvolucao } from '@/lib/auth'
import { auditar } from '@/lib/audit'
import { enderecoBase } from '@/lib/endereco'
import { formatarData, formatarDataHora, linkWhatsapp } from '@/lib/formatos'
import { site } from '@/lib/site'
import { registraEvolucao } from '@/lib/permissoes'
import { TIPOS_VISIVEIS, tipoQueixa } from '@/lib/evolucao/catalogo'
import { MODELOS_EVOLUCAO, MODELO_EVOLUCAO_ATUAL } from '@/lib/evolucao/modelo'
import { mediaQueixas, proximaEntrevista, resumirSerie } from '@/lib/evolucao/respostas'
import { carregarEvolucao } from '@/lib/evolucao/dados'
import Link from '@/components/link'
import { BotaoEnviar, Formulario } from '@/components/form'
import { CopiarTexto } from '@/components/copiar-texto'
import { EtiquetaClasse, MapaCalor } from '@/components/evolucao'
import { Aviso, Cabecalho, Cartao, Etiqueta, LinkBotao, Vazio } from '@/components/ui'
import {
  adicionarQueixa,
  cancelarLinkEvolucao,
  desconsiderarEntrevista,
  encerrarQueixa,
  gerarLinkEvolucao,
  salvarFrequencia,
} from '../../evolucao-actions'

function Indicador({ rotulo, valor, detalhe }: { rotulo: string; valor: React.ReactNode; detalhe?: React.ReactNode }) {
  return (
    <div className="cartao p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-stone-500">{rotulo}</p>
      <div className="mt-1 text-2xl font-semibold tabular-nums text-cacau">{valor}</div>
      {detalhe && <div className="mt-1 text-xs text-stone-500">{detalhe}</div>}
    </div>
  )
}

export default async function EvolucaoPaciente({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ salvo?: string }> }) {
  const usuario = await exigirEvolucao()
  const { id } = await params
  const { salvo } = await searchParams
  const p = await db.paciente.findUnique({ where: { id }, select: { id: true, nome: true, nomeSocial: true, telefone: true, entrevistaCadaSessoes: true } })
  if (!p) notFound()
  await auditar({ usuario, acao: 'VISUALIZAR', entidade: 'Evolucao', entidadeId: p.id, resumo: `Abriu a evolução de ${p.nome}` })

  const ev = await carregarEvolucao(p.id)
  const podeEscrever = registraEvolucao(usuario.papel)
  const nome = p.nomeSocial || p.nome
  const modelo = MODELO_EVOLUCAO_ATUAL
  const ativas = ev.queixas.filter((q) => !q.encerradaEm)
  const indice = resumirSerie(ev.respondidas.map((e) => mediaQueixas(e.respostas)))
  const percepcoes = ev.respondidas.filter((e) => e.respostas.percepcao !== null)
  const ultimaPercepcao = percepcoes.at(-1)
  const proxima = proximaEntrevista(ev.sessoesDesde, p.entrevistaCadaSessoes, ev.respondidas.length > 0)

  const base = await enderecoBase()
  const link = ev.pendente ? `${base}/evolucao/${ev.pendente.token}` : null
  const mensagem = link
    ? `Olá, ${nome.split(' ')[0]}! Aqui é a Érika Dias, psicóloga (${site.crp}). Para acompanharmos juntas como você está, peço que responda estas perguntas rápidas (uns 3 minutos, sigiloso): ${link}`
    : ''
  const instrumentos = ev.respondidas.flatMap((e) => e.respostas.instrumentos.map((i) => ({ ...i, data: e.respondidaEm })))

  return (
    <div className="mx-auto max-w-5xl">
      <Cabecalho
        titulo={`Evolução · ${nome}`}
        descricao="Entrevistas periódicas com notas de 0 a 10 para cada queixa: compare a primeira com as seguintes."
        acoes={
          <>
            <LinkBotao href={`/sistema/pacientes/${p.id}`}>← Ficha da paciente</LinkBotao>
            {podeEscrever && (
              <LinkBotao href={`/sistema/pacientes/${p.id}/evolucao/nova`} variante="primario">
                + Nova entrevista (na sessão)
              </LinkBotao>
            )}
          </>
        }
      />

      {salvo && (
        <div className="mb-5">
          <Aviso tom="verde">Entrevista salva. Ela já aparece no mapa de calor.</Aviso>
        </div>
      )}
      <div className="mb-5">
        <Aviso tom={proxima.hora ? 'amarelo' : 'azul'}>
          🔒 Só a psicóloga e o administrador do sistema veem esta tela. {proxima.texto}
        </Aviso>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Indicador
          rotulo="Índice de incômodo"
          valor={indice.atual !== null ? `${indice.atual}` : '—'}
          detalhe={indice.base !== null && indice.medidas > 1 ? `Era ${indice.base} na 1ª entrevista (0 a 10, menor é melhor)` : 'Média das notas das queixas (0 a 10)'}
        />
        <Indicador
          rotulo="Mudança desde o início"
          valor={indice.percentual !== null && indice.medidas > 1 ? `${indice.percentual > 0 ? '−' : indice.percentual < 0 ? '+' : ''}${Math.abs(indice.percentual)}%` : '—'}
          detalhe={<EtiquetaClasse r={indice} />}
        />
        <Indicador
          rotulo="Percepção da paciente"
          valor={<span className="text-lg">{ultimaPercepcao ? modelo.percepcao.opcoes[ultimaPercepcao.respostas.percepcao! - 1] : '—'}</span>}
          detalhe={ultimaPercepcao ? `Em ${formatarData(ultimaPercepcao.respondidaEm)}, comparando com o começo da terapia` : 'Ainda não perguntada'}
        />
        <Indicador
          rotulo="Entrevistas"
          valor={ev.respondidas.length}
          detalhe={ev.respondidas.length ? `Última em ${formatarData(ev.respondidas.at(-1)!.respondidaEm)} · ${ev.sessoesDesde} sessão(ões) depois` : 'Nenhuma ainda'}
        />
      </div>

      <div className="grid gap-5">
        <Cartao titulo="Mapa de calor da evolução">
          {ev.respondidas.length === 0 ? (
            <Vazio
              texto={
                ativas.length === 0
                  ? 'Comece incluindo as queixas da paciente (quadro abaixo). Depois faça a primeira entrevista: ela vira a linha de base.'
                  : 'Nenhuma entrevista ainda. A primeira vira a linha de base para comparar as próximas.'
              }
            />
          ) : (
            <>
              <MapaCalor queixas={ev.queixas} entrevistas={ev.respondidas} modelo={modelo} />
              <details className="mt-4 text-xs text-stone-500">
                <summary className="cursor-pointer">Como a pontuação é calculada</summary>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  <li>Cada queixa recebe uma nota de 0 (não incomodou nada) a 10 (incomodou o máximo) nas últimas 2 semanas.</li>
                  <li>O índice de incômodo é a média das notas das queixas em cada entrevista.</li>
                  <li>Compara-se a primeira nota com a última: queda de 2 pontos ou mais e de pelo menos 30% = melhora; 50% ou mais = melhora importante; alta de 2 pontos ou mais = piora; o resto = estável (oscilação normal).</li>
                  <li>É um apoio ao julgamento clínico, não um diagnóstico. Escalas validadas (ex.: EPDS) podem ser registradas em cada entrevista.</li>
                </ul>
              </details>
            </>
          )}
        </Cartao>

        <div className="grid gap-5 lg:grid-cols-2">
          <Cartao titulo="Queixas acompanhadas">
            {ev.queixas.length === 0 ? (
              <p className="mb-3 text-sm text-stone-500">Nenhuma queixa incluída.</p>
            ) : (
              <ul className="mb-4 divide-y divide-stone-100">
                {ev.queixas.map((q) => (
                  <li key={q.id} className="flex items-start justify-between gap-3 py-2">
                    <div className={q.encerradaEm ? 'opacity-60' : ''}>
                      <p className="text-sm text-stone-800">{q.texto}</p>
                      <p className="text-xs text-stone-500">
                        <Link href={`/sistema/evolucao/tipos#${q.tipo}`} className="underline decoration-stone-300 hover:text-marca-700">
                          {tipoQueixa(q.tipo).nome}
                        </Link>
                        {q.encerradaEm ? ` · encerrada em ${formatarData(q.encerradaEm)}` : ` · desde ${formatarData(q.criadaEm)}`}
                      </p>
                    </div>
                    {podeEscrever && (
                      <Formulario action={encerrarQueixa.bind(null, q.id)}>
                        <BotaoEnviar variante="secundario" confirmar={q.encerradaEm ? undefined : 'Encerrar esta queixa? Ela sai das próximas entrevistas, mas o histórico continua no mapa.'}>
                          {q.encerradaEm ? 'Reabrir' : 'Encerrar'}
                        </BotaoEnviar>
                      </Formulario>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {podeEscrever && (
              <details open={ev.queixas.length === 0}>
                <summary className="cursor-pointer text-sm font-medium text-marca-700">+ Incluir queixa</summary>
                <Formulario action={adicionarQueixa.bind(null, p.id)} limparAoSalvar className="mt-3 space-y-3">
                  <label className="block">
                    <span className="rotulo">Tipo (lista de queixas comuns)</span>
                    <select name="tipo" required className="campo" defaultValue="">
                      <option value="" disabled>
                        Escolha…
                      </option>
                      {TIPOS_VISIVEIS.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.nome}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="rotulo">Como a paciente descreve (opcional)</span>
                    <input name="texto" maxLength={200} className="campo" placeholder="Ex.: Medo muito grande da hora do parto" />
                    <span className="mt-1 block text-xs text-stone-400">
                      Em branco, usa o nome do tipo. A paciente vê este texto se responder pelo link: use palavras dela, sem termos técnicos.
                    </span>
                  </label>
                  <BotaoEnviar>Incluir queixa</BotaoEnviar>
                </Formulario>
              </details>
            )}
          </Cartao>

          <Cartao titulo="Link para a paciente responder">
            {ev.pendente && link ? (
              <div className="space-y-3">
                <p className="text-sm text-stone-600">
                  <Etiqueta tom="amarelo">Aguardando resposta</Etiqueta> · gerado em {formatarDataHora(ev.pendente.criadoEm)} · vale até{' '}
                  {formatarDataHora(ev.pendente.expiraEm!)}
                </p>
                <div className="flex flex-wrap gap-2">
                  {p.telefone && (
                    <a href={linkWhatsapp(p.telefone, mensagem)} target="_blank" rel="noopener noreferrer" className="btn-primario">
                      Enviar pelo WhatsApp
                    </a>
                  )}
                  <CopiarTexto texto={link} rotulo="Copiar link" />
                  <CopiarTexto texto={mensagem} rotulo="Copiar mensagem" />
                </div>
                <Formulario action={cancelarLinkEvolucao.bind(null, ev.pendente.id)}>
                  <BotaoEnviar variante="perigo" confirmar="Cancelar este link? Ele deixa de abrir.">
                    Cancelar link
                  </BotaoEnviar>
                </Formulario>
              </div>
            ) : (
              <Formulario action={gerarLinkEvolucao.bind(null, p.id)}>
                <p className="mb-3 text-sm text-stone-600">
                  A paciente responde as mesmas perguntas pelo celular (notas de 0 a 10 das queixas, áreas gerais e percepção de mudança).
                  O link é exclusivo, de uso único e vale 7 dias. Ela vê só o texto das queixas, nada mais da ficha.
                </p>
                <BotaoEnviar>Gerar link</BotaoEnviar>
              </Formulario>
            )}
          </Cartao>
        </div>

        {instrumentos.length > 0 && (
          <Cartao titulo="Instrumentos aplicados">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-stone-500">
                    <th className="py-1 pr-3">Data</th>
                    <th className="py-1 pr-3">Instrumento</th>
                    <th className="py-1 pr-3">Pontuação</th>
                    <th className="py-1">Observação</th>
                  </tr>
                </thead>
                <tbody>
                  {[...instrumentos]
                    .sort((a, b) => a.nome.localeCompare(b.nome) || +a.data - +b.data)
                    .map((i, n) => (
                      <tr key={n} className="border-t border-stone-100">
                        <td className="py-1.5 pr-3 tabular-nums">{formatarData(i.data)}</td>
                        <td className="py-1.5 pr-3">{i.nome}</td>
                        <td className="py-1.5 pr-3 font-semibold tabular-nums">{i.pontuacao}</td>
                        <td className="py-1.5 text-stone-600">{i.obs}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </Cartao>
        )}

        {ev.respondidas.length > 0 && (
          <Cartao titulo="Respostas de cada entrevista">
            <ul className="space-y-2">
              {[...ev.respondidas].reverse().map((e) => {
                const m = MODELOS_EVOLUCAO[e.respostas.versao] ?? modelo
                const abertas = m.abertas.filter((a) => e.respostas.abertas[a.id])
                return (
                  <li key={e.id}>
                    <details className="rounded-lg border border-stone-200 p-3">
                      <summary className="cursor-pointer text-sm">
                        <strong>{formatarData(e.respondidaEm)}</strong>{' '}
                        <span className="text-stone-500">
                          · {e.origem === 'PACIENTE' ? 'respondida pela paciente (link)' : `na sessão, por ${e.autorNome}`}
                          {e.respostas.percepcao !== null && ` · percepção: ${m.percepcao.opcoes[e.respostas.percepcao - 1]}`}
                        </span>
                      </summary>
                      <div className="mt-3 space-y-2 text-sm">
                        {abertas.length === 0 && <p className="text-stone-400">Sem respostas escritas.</p>}
                        {abertas.map((a) => (
                          <p key={a.id} className="whitespace-pre-wrap">
                            <span className="text-stone-500">{a.rotulo}</span>
                            <br />
                            {e.respostas.abertas[a.id]}
                          </p>
                        ))}
                        {podeEscrever && (
                          <details className="pt-2">
                            <summary className="cursor-pointer text-xs text-stone-500">Desconsiderar esta entrevista</summary>
                            <Formulario action={desconsiderarEntrevista.bind(null, e.id)} className="mt-2 flex flex-wrap items-end gap-2">
                              <input name="motivo" required minLength={3} maxLength={500} className="campo max-w-sm" placeholder="Motivo (ex.: lançada na paciente errada)" />
                              <BotaoEnviar variante="perigo" confirmar="Desconsiderar? Ela continua guardada, mas sai do mapa e da pontuação.">
                                Desconsiderar
                              </BotaoEnviar>
                            </Formulario>
                          </details>
                        )}
                      </div>
                    </details>
                  </li>
                )
              })}
            </ul>
            {ev.desconsideradas.length > 0 && (
              <p className="mt-3 text-xs text-stone-500">
                Desconsideradas (guardadas, fora do mapa):{' '}
                {ev.desconsideradas.map((d) => `${d.respondidaEm ? formatarData(d.respondidaEm) : '—'} (${d.motivo})`).join('; ')}
              </p>
            )}
          </Cartao>
        )}

        {podeEscrever && (
          <Cartao titulo="De quanto em quanto tempo">
            <Formulario action={salvarFrequencia.bind(null, p.id)} className="flex flex-wrap items-end gap-3">
              <label className="block">
                <span className="rotulo">Sugerir nova entrevista a cada</span>
                <select name="cada" defaultValue={p.entrevistaCadaSessoes} className="campo w-auto">
                  {[2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
                    <option key={n} value={n}>
                      {n} sessões
                    </option>
                  ))}
                </select>
              </label>
              <BotaoEnviar variante="secundario">Salvar</BotaoEnviar>
            </Formulario>
            <p className="mt-2 text-xs text-stone-500">Conta as sessões realizadas desde a última entrevista. O aviso aparece aqui, na ficha e na tela Evolução.</p>
          </Cartao>
        )}
      </div>
    </div>
  )
}
