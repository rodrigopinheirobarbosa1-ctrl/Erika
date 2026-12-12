import { notFound, redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { exigirEvolucao } from '@/lib/auth'
import { descriptografar } from '@/lib/cripto'
import { hojeLocal } from '@/lib/horario'
import { registraEvolucao } from '@/lib/permissoes'
import { TIPOS_QUEIXA, tipoQueixa } from '@/lib/evolucao/catalogo'
import { MODELO_EVOLUCAO_ATUAL } from '@/lib/evolucao/modelo'
import { BotaoEnviar, Formulario } from '@/components/form'
import { EscalaNota, EscalaPercepcao } from '@/components/evolucao'
import { Aviso, Cabecalho, Cartao, LinkBotao } from '@/components/ui'
import { registrarEntrevista } from '../../../evolucao-actions'

export default async function NovaEntrevista({ params }: { params: Promise<{ id: string }> }) {
  const usuario = await exigirEvolucao()
  const { id } = await params
  if (!registraEvolucao(usuario.papel)) redirect(`/sistema/pacientes/${id}/evolucao`)
  const p = await db.paciente.findUnique({ where: { id }, select: { id: true, nome: true, nomeSocial: true } })
  if (!p) notFound()
  const queixas = (await db.queixaEvolucao.findMany({ where: { pacienteId: p.id, encerradaEm: null }, orderBy: { criadaEm: 'asc' } })).map((q) => ({
    id: q.id,
    tipo: tipoQueixa(q.tipo),
    texto: descriptografar(q.textoCripto) ?? '',
  }))
  const m = MODELO_EVOLUCAO_ATUAL
  // Sugestões de instrumentos: primeiro os dos tipos de queixa da paciente.
  const sugeridos = [...new Set([...queixas.flatMap((q) => q.tipo.instrumentos), ...TIPOS_QUEIXA.flatMap((t) => t.instrumentos)])]
  const alertas = [...new Set(queixas.map((q) => q.tipo.alerta).filter(Boolean))]

  return (
    <div className="mx-auto max-w-3xl">
      <Cabecalho
        titulo={`Nova entrevista · ${p.nomeSocial || p.nome}`}
        descricao={`Pergunte cada item pensando ${m.periodo}. Pule o que não fizer sentido hoje.`}
        acoes={<LinkBotao href={`/sistema/pacientes/${p.id}/evolucao`}>← Voltar</LinkBotao>}
      />
      {alertas.length > 0 && (
        <div className="mb-5 space-y-2">
          {alertas.map((a) => (
            <Aviso key={a} tom="amarelo">
              ⚠️ {a}
            </Aviso>
          ))}
        </div>
      )}
      <Formulario action={registrarEntrevista.bind(null, p.id)} className="space-y-5">
        <Cartao titulo="Data">
          <input type="date" name="data" defaultValue={hojeLocal()} max={hojeLocal()} className="campo w-auto" />
        </Cartao>

        <Cartao titulo={`Queixas da paciente (0 a 10, ${m.periodo})`}>
          {queixas.length === 0 ? (
            <p className="text-sm text-stone-500">Nenhuma queixa ativa. Inclua as queixas na tela de evolução para acompanhá-las uma a uma.</p>
          ) : (
            <div className="space-y-5">
              {queixas.map((q) => (
                <EscalaNota key={q.id} nome={`q_${q.id}`} rotulo={q.texto} dica={q.tipo.nome} minimo={m.escala.minimo} maximo={m.escala.maximo} />
              ))}
            </div>
          )}
        </Cartao>

        <Cartao titulo="Áreas gerais (iguais para todas as pacientes)">
          <div className="space-y-5">
            {m.areas.map((a) => (
              <EscalaNota key={a.id} nome={`a_${a.id}`} rotulo={a.rotulo} dica={a.dica} minimo={m.escala.minimo} maximo={m.escala.maximo} />
            ))}
          </div>
        </Cartao>

        <Cartao titulo="Percepção de mudança">
          <EscalaPercepcao modelo={m} />
        </Cartao>

        <Cartao titulo="Perguntas abertas">
          <div className="space-y-4">
            {m.abertas.map((a) => (
              <label key={a.id} className="block">
                <span className="rotulo">
                  {a.rotulo}
                  {a.soPsicologa && <span className="ml-1 text-xs font-normal text-stone-400">(não aparece no link da paciente)</span>}
                </span>
                <textarea name={`t_${a.id}`} rows={3} maxLength={5000} className="campo" />
              </label>
            ))}
          </div>
        </Cartao>

        <Cartao titulo="Instrumentos aplicados (opcional)">
          <p className="mb-3 text-xs text-stone-500">
            Se aplicou alguma escala (no papel ou em outro sistema), anote o nome e a pontuação total para acompanhar no tempo. Use a mesma grafia
            do nome a cada vez.
          </p>
          <datalist id="instrumentos">
            {sugeridos.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
          <div className="space-y-3">
            {Array.from({ length: m.instrumentos }, (_, i) => i + 1).map((i) => (
              <div key={i} className="grid gap-2 sm:grid-cols-[2fr_1fr_2fr]">
                <input name={`inst_nome_${i}`} list="instrumentos" maxLength={120} className="campo" placeholder="Instrumento (ex.: EPDS)" aria-label={`Instrumento ${i}`} />
                <input name={`inst_pont_${i}`} maxLength={40} className="campo" placeholder="Pontuação" aria-label={`Pontuação ${i}`} />
                <input name={`inst_obs_${i}`} maxLength={500} className="campo" placeholder="Observação (opcional)" aria-label={`Observação ${i}`} />
              </div>
            ))}
          </div>
        </Cartao>

        <p className="text-xs text-stone-500">🔒 Criptografado. Depois de salva, a entrevista não é alterada (se precisar, desconsidere e faça outra).</p>
        <BotaoEnviar>Salvar entrevista</BotaoEnviar>
      </Formulario>
    </div>
  )
}
