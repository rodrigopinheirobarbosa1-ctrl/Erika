import type { Metadata } from 'next'
import Image from 'next/image'
import type { ReactNode } from 'react'
import { db } from '@/lib/db'
import { site } from '@/lib/site'
import { descriptografar } from '@/lib/cripto'
import { MODELOS_EVOLUCAO } from '@/lib/evolucao/modelo'
import { EscalaNota, EscalaPercepcao } from '@/components/evolucao'
import { enviarEntrevista } from './actions'
import { FormularioEvolucao } from './formulario'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: `Como você está? · ${site.nome}, ${site.profissao}`, robots: { index: false, follow: false } }

function Moldura({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-gradient-to-b from-blush/70 to-creme px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <header className="mb-8 text-center">
          <Image src="/img/logo.png" alt={`${site.nome} Psicóloga`} width={110} height={110} className="mx-auto h-24 w-24" priority />
          <p className="marca-texto mt-3 text-xs text-terracota">
            {site.profissao} · {site.crp}
          </p>
        </header>
        {children}
        <p className="mt-8 text-center text-xs text-tinta/60">
          Estas respostas não são lidas na hora. Em caso de crise ou risco à vida, ligue 188 (CVV, 24h) ou 192 (SAMU).
        </p>
      </div>
    </main>
  )
}

function Bloco({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-nude/70 sm:p-7">
      <h2 className="inline-flex items-center gap-2 rounded-full bg-blush px-4 py-1.5 text-sm uppercase tracking-wider text-cacau">{titulo}</h2>
      <div className="mt-5 space-y-6">{children}</div>
    </section>
  )
}

export default async function EntrevistaPublica({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const e = await db.entrevistaEvolucao.findUnique({ where: { token }, include: { paciente: { select: { nome: true, nomeSocial: true } } } })

  if (e?.status === 'RESPONDIDA') {
    return (
      <Moldura>
        <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-nude/70">
          <p className="font-serif text-2xl text-cacau">Respostas enviadas</p>
          <p className="mt-3 text-tinta/80">Recebemos suas respostas. Obrigada! Vamos conversar sobre elas na próxima sessão.</p>
        </div>
      </Moldura>
    )
  }
  if (!e || e.status !== 'PENDENTE' || !e.expiraEm || e.expiraEm < new Date()) {
    return (
      <Moldura>
        <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-nude/70">
          <p className="font-serif text-2xl text-cacau">Este link não está mais disponível</p>
          <p className="mt-3 text-tinta/80">Ele pode ter expirado ou sido substituído. Se precisar, peça um novo à psicóloga.</p>
        </div>
      </Moldura>
    )
  }

  const m = MODELOS_EVOLUCAO[e.modeloVersao]
  const nome = (e.paciente.nomeSocial || e.paciente.nome).split(' ')[0]
  const queixas = await db.queixaEvolucao.findMany({ where: { pacienteId: e.pacienteId, encerradaEm: null }, orderBy: { criadaEm: 'asc' } })

  return (
    <Moldura>
      <div className="mb-6 text-center">
        <h1 className="font-serif text-4xl text-cacau">Como você está?</h1>
        <p className="mt-3 leading-relaxed text-tinta/85">
          Olá, {nome}! Estas perguntas ajudam a gente a acompanhar, junto, como você tem se sentido. Pense {m.periodo}. Não há resposta certa
          ou errada, e você pode pular o que preferir conversar na sessão. Leva uns 3 minutos.
        </p>
        <p className="mt-2 text-sm text-tinta/60">🔒 Suas respostas são sigilosas e só a psicóloga tem acesso.</p>
      </div>

      <FormularioEvolucao action={enviarEntrevista.bind(null, token)} nome={nome}>
        {queixas.length > 0 && (
          <Bloco titulo="O que trouxe você à terapia">
            <p className="text-sm text-tinta/70">De 0 a 10, o quanto cada coisa abaixo incomodou você {m.periodo}?</p>
            {queixas.map((q) => (
              <EscalaNota key={q.id} publico nome={`q_${q.id}`} rotulo={descriptografar(q.textoCripto) ?? ''} minimo={m.escala.minimo} maximo={m.escala.maximo} />
            ))}
          </Bloco>
        )}
        <Bloco titulo="No dia a dia">
          <p className="text-sm text-tinta/70">De 0 a 10, o quanto isso incomodou você {m.periodo}?</p>
          {m.areas.map((a) => (
            <EscalaNota key={a.id} publico nome={`a_${a.id}`} rotulo={a.rotulo} dica={a.dica} minimo={m.escala.minimo} maximo={m.escala.maximo} />
          ))}
        </Bloco>
        <Bloco titulo="Em geral">
          <EscalaPercepcao modelo={m} publico />
          {m.abertas
            .filter((a) => !a.soPsicologa)
            .map((a) => (
              <label key={a.id} className="block">
                <span className="mb-1.5 block text-[0.95rem] text-tinta">{a.rotulo}</span>
                <textarea name={`t_${a.id}`} rows={3} maxLength={5000} className="campo" />
              </label>
            ))}
        </Bloco>
      </FormularioEvolucao>
    </Moldura>
  )
}
