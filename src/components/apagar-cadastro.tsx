import { BotaoEnviar, Formulario, type EstadoForm } from '@/components/form'
import { Cartao } from '@/components/ui'
import { PALAVRA_APAGAR } from '@/lib/permissoes'

/**
 * Cartão "Apagar (não é real)" no fim da ficha. Fica fechado; a pessoa abre,
 * lê o que será apagado e digita APAGAR para confirmar.
 */
export function ApagarCadastro({
  action,
  itens,
  bloqueio,
}: {
  action: (e: EstadoForm, dados: FormData) => Promise<EstadoForm>
  /** O que vai junto (ex.: "2 sessões"). */
  itens: string[]
  /** Motivo para não poder apagar (prontuário etc.). */
  bloqueio?: string | null
}) {
  return (
    <Cartao titulo="Apagar cadastro de teste ou que não é real" className="lg:col-span-2">
      <details>
        <summary className="cursor-pointer text-sm text-stone-600">Abrir</summary>
        <div className="mt-3 space-y-3 text-sm text-stone-700">
          {bloqueio ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800">{bloqueio}</p>
          ) : (
            <Formulario action={action} className="space-y-3">
              <p>
                Use só para contatos de teste, cadastrados por engano ou que não são pessoas reais. <strong>Não dá para desfazer.</strong>
              </p>
              {itens.length > 0 && (
                <div>
                  <p>Também será apagado:</p>
                  <ul className="ml-5 list-disc">
                    {itens.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                </div>
              )}
              <label className="block">
                <span className="rotulo">Para confirmar, digite {PALAVRA_APAGAR}</span>
                <input name="confirmacao" className="campo sm:w-60" autoComplete="off" required />
              </label>
              <BotaoEnviar variante="perigo">Apagar de vez</BotaoEnviar>
            </Formulario>
          )}
        </div>
      </details>
    </Cartao>
  )
}
