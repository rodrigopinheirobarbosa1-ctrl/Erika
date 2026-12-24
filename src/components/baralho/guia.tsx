import { EMOCOES, type GuiaBaralho, type GuiaNaipe, type IdEmocao } from '@/lib/baralhos'

// Guia de condução da conversa (para a profissional), principalmente para
// quem tem dificuldade de se expressar.

function Bloco({ titulo, itens, cor }: { titulo: string; itens: string[]; cor: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: cor }}>
        {titulo}
      </p>
      <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-stone-700">
        {itens.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  )
}

export function GuiaDoNaipe({ emocao, guia }: { emocao: IdEmocao; guia: GuiaNaipe }) {
  const cor = EMOCOES[emocao].cor
  return (
    <div className="space-y-2">
      <Bloco titulo="1. Perguntas fáceis (sim/não ou escolher)" itens={guia.faceis} cor={cor} />
      <Bloco titulo="2. Responder sem palavras" itens={guia.semPalavras} cor={cor} />
      <Bloco titulo="3. Para aprofundar" itens={guia.aprofundar} cor={cor} />
    </div>
  )
}

export function GuiaCompleto({ guia, infantil = false, abertos = false }: { guia: GuiaBaralho; infantil?: boolean; abertos?: boolean }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-stone-600">
        Para quem tem dificuldade de se expressar. Vá dos degraus mais fáceis para os mais difíceis: primeiro perguntas de sim/não ou de escolher,
        depois responder sem palavras e, só quando a conversa engrenar, as perguntas para aprofundar.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <Bloco titulo="Como começar" itens={guia.comecar} cor="#6b4335" />
        <Bloco titulo={`Quando a ${infantil ? 'criança' : 'pessoa'} trava ou diz "não sei"`} itens={guia.quandoTrava} cor="#6b4335" />
      </div>
      <div className="space-y-2">
        {(Object.keys(guia.porNaipe) as IdEmocao[]).map((e) => (
          <details key={e} open={abertos} className="rounded-lg border p-3 break-inside-avoid" style={{ borderColor: EMOCOES[e].corClara }}>
            <summary className="cursor-pointer font-semibold" style={{ color: EMOCOES[e].cor }}>
              {EMOCOES[e].nome}
            </summary>
            <div className="mt-2">
              <GuiaDoNaipe emocao={e} guia={guia.porNaipe[e]} />
            </div>
          </details>
        ))}
      </div>
    </div>
  )
}
