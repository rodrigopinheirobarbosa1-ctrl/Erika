import { db } from '@/lib/db'
import { exigirEvolucao } from '@/lib/auth'
import { formatarDataHora } from '@/lib/formatos'
import { registraEvolucao } from '@/lib/permissoes'
import { TIPOS_VISIVEIS, OUTRA } from '@/lib/evolucao/catalogo'
import { BotaoEnviar, Formulario } from '@/components/form'
import { Aviso, Cabecalho, Cartao, LinkBotao } from '@/components/ui'
import { salvarMaterialQueixa } from '../../pacientes/evolucao-actions'

function Lista({ titulo, itens }: { titulo: string; itens: string[] }) {
  if (itens.length === 0) return null
  return (
    <div>
      <p className="rotulo">{titulo}</p>
      <ul className="list-disc space-y-0.5 pl-5 text-sm text-stone-700">
        {itens.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  )
}

/** Guia dos tipos de queixa: sugestões de apoio + material próprio da psicóloga. */
export default async function TiposDeQueixa() {
  const usuario = await exigirEvolucao()
  const podeEscrever = registraEvolucao(usuario.papel)
  const materiais = new Map((await db.materialQueixa.findMany()).map((m) => [m.tipo, m]))

  return (
    <div className="mx-auto max-w-4xl">
      <Cabecalho
        titulo="Tipos de queixa e materiais de apoio"
        descricao="Lista das queixas mais comuns no atendimento perinatal, para padronizar o acompanhamento."
        acoes={<LinkBotao href="/sistema/evolucao">← Evolução das pacientes</LinkBotao>}
      />
      <div className="mb-5">
        <Aviso>
          As sugestões são um ponto de partida para a psicóloga avaliar, não um protocolo. Antes de usar um instrumento, confira se há versão
          validada no Brasil e se o uso é permitido (alguns testes psicológicos exigem aprovação no SATEPSI/CFP). Escreva no campo
          &quot;Meu material&quot; o que você usa de fato: só você e o administrador do sistema veem.
        </Aviso>
      </div>
      <nav className="mb-5 flex flex-wrap gap-2 text-xs">
        {TIPOS_VISIVEIS.filter((t) => t.id !== OUTRA).map((t) => (
          <a key={t.id} href={`#${t.id}`} className="rounded-full border border-stone-200 bg-white px-3 py-1 text-stone-600 hover:bg-marca-50">
            {t.nome}
          </a>
        ))}
      </nav>
      <div className="space-y-5">
        {TIPOS_VISIVEIS.filter((t) => t.id !== OUTRA).map((t) => {
          const m = materiais.get(t.id)
          return (
            <div key={t.id} id={t.id} className="scroll-mt-6">
              <Cartao titulo={t.nome}>
                <p className="mb-3 text-sm text-stone-600">{t.resumo}</p>
                {t.alerta && (
                  <div className="mb-3">
                    <Aviso tom="amarelo">⚠️ {t.alerta}</Aviso>
                  </div>
                )}
                <div className="grid gap-4 md:grid-cols-3">
                  <Lista titulo="Pontos para explorar" itens={t.explorar} />
                  <Lista titulo="Recursos e técnicas" itens={t.recursos} />
                  <Lista titulo="Instrumentos que costumam ser usados" itens={t.instrumentos} />
                </div>
                <div className="mt-4 border-t border-stone-100 pt-3">
                  {podeEscrever ? (
                    <Formulario action={salvarMaterialQueixa.bind(null, t.id)}>
                      <label className="block">
                        <span className="rotulo">Meu material (exercícios, textos, links, como eu trabalho este tema)</span>
                        <textarea name="texto" rows={m ? 5 : 2} defaultValue={m?.texto ?? ''} maxLength={20000} className="campo" />
                      </label>
                      <div className="mt-2 flex items-center gap-3">
                        <BotaoEnviar variante="secundario">Salvar material</BotaoEnviar>
                        {m && <span className="text-xs text-stone-400">Atualizado em {formatarDataHora(m.atualizadoEm)} por {m.atualizadoPor}</span>}
                      </div>
                    </Formulario>
                  ) : (
                    <>
                      <p className="rotulo">Material da psicóloga</p>
                      <p className="whitespace-pre-wrap text-sm text-stone-700">{m?.texto || '—'}</p>
                    </>
                  )}
                </div>
              </Cartao>
            </div>
          )
        })}
      </div>
    </div>
  )
}
