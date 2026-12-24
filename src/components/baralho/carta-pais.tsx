import { AVISO_FAMILIA, type Baralho, type GuiaPais } from '@/lib/baralhos'
import { RODAPE } from './carta'
import { COR_FAMILIA, FlorDasEmocoes } from './logo'

// Versão "em família": carta-guia para os PAIS (uma situação do dia a dia,
// 3 perguntas e uma dica), no mesmo tamanho das cartas (63 x 88 mm), e a
// prévia da caixa (a caixa ainda é rascunho).

/** Guia com texto longo (a de quando procurar ajuda) usa letra menor, para nada passar do espaço da carta. */
const TEXTO_LONGO = 420
export const tamanhoGuiaPais = (g: GuiaPais) => g.titulo.length + g.situacao.length + g.perguntas.join('').length + g.dica.length

export function CartaPais({ guia, numero, total }: { guia: GuiaPais; numero: number; total: number }) {
  const longa = tamanhoGuiaPais(guia) > TEXTO_LONGO
  return (
    <article
      className="carta-baralho relative flex h-[335px] w-[240px] flex-col overflow-hidden rounded-[14px] border-2 bg-white leading-snug text-stone-800"
      style={{ borderColor: COR_FAMILIA.forte }}
    >
      <header className="flex items-center justify-between px-3 py-1.5 text-white" style={{ backgroundColor: COR_FAMILIA.forte }}>
        <span className="text-[13px] font-semibold uppercase tracking-wide">Para os pais</span>
        <span className="text-[10.5px] opacity-90">
          {numero} de {total}
        </span>
      </header>
      <div className="flex flex-1 flex-col px-3 pb-6 pt-2" style={{ background: `linear-gradient(to bottom, #fff 55%, ${COR_FAMILIA.fundo})` }}>
        <h3 className="font-serif text-[17px] font-semibold leading-tight" style={{ color: COR_FAMILIA.forte }}>
          {guia.titulo}
        </h3>
        <p className="mt-0.5 text-[11px] italic text-stone-600">{guia.situacao}</p>
        <ol className={longa ? 'mt-1.5 space-y-1 text-[10px] leading-[1.28]' : 'mt-2 space-y-1.5 text-[11.5px]'}>
          {guia.perguntas.map((p, i) => (
            <li key={p} className="flex gap-1.5">
              <span
                className="mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9.5px] font-bold text-white"
                style={{ backgroundColor: COR_FAMILIA.forte }}
              >
                {i + 1}
              </span>
              <span>{p}</span>
            </li>
          ))}
        </ol>
        <p className={`mt-auto rounded-lg px-2 ${longa ? 'py-1 text-[9.7px] leading-[1.28]' : 'py-1.5 text-[10.5px]'}`} style={{ backgroundColor: COR_FAMILIA.fundo, color: '#2b4a47' }}>
          <strong>Dica:</strong> {guia.dica}
        </p>
      </div>
      <p className="absolute inset-x-0 bottom-[5px] text-center text-[8px] text-stone-500">Em família · {RODAPE}</p>
    </article>
  )
}

/** Prévia da frente e do verso da caixa (sem medidas: depende da faca da gráfica). */
export function CaixaFamilia({ b }: { b: Baralho }) {
  const cartas = b.naipes.reduce((t, n) => t + n.cartas.length, 0)
  const pais = b.guiasPais?.length ?? 0
  const face = 'carta-baralho relative flex h-[400px] w-[280px] flex-col overflow-hidden rounded-[10px] border-2 p-5'
  return (
    <div className="flex flex-wrap justify-center gap-6">
      <article className={`${face} items-center text-center`} style={{ backgroundColor: COR_FAMILIA.fundo, borderColor: COR_FAMILIA.borda }}>
        <p className="text-[10px] uppercase tracking-widest" style={{ color: COR_FAMILIA.texto }}>
          Frente da caixa
        </p>
        <FlorDasEmocoes infantil className="mt-4 h-28 w-28" />
        <p className="mt-2 font-serif text-[28px] font-semibold leading-tight" style={{ color: COR_FAMILIA.forte }}>
          {b.nome.replace(/ em família$/i, '')}
        </p>
        <p className="mt-1 rounded-full px-3 py-0.5 font-serif text-[16px] font-semibold text-white" style={{ backgroundColor: COR_FAMILIA.forte }}>
          em família
        </p>
        <p className="mt-2 text-[12.5px]" style={{ color: COR_FAMILIA.texto }}>
          {b.subtitulo}
        </p>
        <p className="mt-1 text-[12px] font-semibold" style={{ color: COR_FAMILIA.forte }}>
          {b.idade} · {cartas + pais} cartas
        </p>
        <p className="mt-auto text-[10.5px]" style={{ color: COR_FAMILIA.texto }}>
          Criado por {RODAPE}
        </p>
      </article>
      <article className={face} style={{ backgroundColor: '#fff', borderColor: COR_FAMILIA.borda }}>
        <p className="text-center text-[10px] uppercase tracking-widest" style={{ color: COR_FAMILIA.texto }}>
          Verso da caixa
        </p>
        <p className="mt-3 font-serif text-[16px] font-semibold" style={{ color: COR_FAMILIA.forte }}>
          O que vem na caixa
        </p>
        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11.5px] text-stone-700">
          <li>{cartas} cartas para a criança: 9 emoções, cada uma com um personagem</li>
          <li>{pais} cartas para os pais, com perguntas para situações do dia a dia</li>
        </ul>
        <p className="mt-3 font-serif text-[16px] font-semibold" style={{ color: COR_FAMILIA.forte }}>
          Como usar
        </p>
        <p className="mt-1 text-[11.5px] text-stone-700">
          A criança escolhe uma carta e vocês conversam. Não existe resposta certa. Quando não souber por onde começar, use as cartas para os pais.
        </p>
        <p className="mt-auto rounded-lg p-2 text-[11px] font-semibold" style={{ backgroundColor: COR_FAMILIA.fundo, color: '#2b4a47' }}>
          {AVISO_FAMILIA}
        </p>
        <p className="mt-2 text-center text-[10px] text-stone-500">Conteúdo: {RODAPE}</p>
      </article>
    </div>
  )
}
