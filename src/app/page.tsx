import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { site } from '@/lib/site'
import { linkWhatsapp } from '@/lib/formatos'
import { CabecalhoSite } from '@/components/site/cabecalho'
import { FormularioPreCadastro } from '@/components/site/formulario-pre-cadastro'
import { WhatsappFlutuante } from '@/components/site/whatsapp-flutuante'
import { BotaoWhatsapp, JanelaWhatsapp } from '@/components/site/contato-whatsapp'
import { InstagramSite } from '@/components/site/instagram-site'
import { postsPublicados } from '@/lib/postagens-publicas'
import {
  IconeAgenda,
  IconeBroto,
  IconeCheck,
  IconeConversa,
  IconeCoracao,
  IconeFolha,
  IconeGestacao,
  IconeMente,
  IconeWhatsapp,
} from '@/components/icones'

// Página estática (abre rápido no celular). Só a galeria do Instagram vem do banco:
// a página é refeita quando um post muda no sistema (revalidatePath) ou, no máximo, a cada hora.
export const revalidate = 3600

const TITULO_CURTO = `Psicóloga Perinatal em Brasília | ${site.nome}`
const OG_IMAGEM = {
  url: `${site.url}${site.imagemCompartilhar.caminho}`,
  width: site.imagemCompartilhar.largura,
  height: site.imagemCompartilhar.altura,
  alt: `${site.nome}, psicóloga perinatal em Brasília` }

export const metadata: Metadata = {
  title: `Psicóloga Perinatal em Brasília | ${site.nome} · ${site.crp}`,
  description:
    'Psicóloga perinatal em Brasília. Acompanho gestantes, puérperas e famílias na gestação, no pós-parto e na parentalidade. Presencial, online e domiciliar.',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: `${site.nome} — ${site.profissao}`,
    url: `${site.url}/`,
    title: TITULO_CURTO,
    description: 'Psicóloga perinatal em Brasília. Gestação, puerpério e parentalidade — presencial, online e em atendimento domiciliar.',
    images: [OG_IMAGEM],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITULO_CURTO,
    description: 'Gestação, puerpério e parentalidade — presencial, online e em atendimento domiciliar.',
    images: [OG_IMAGEM.url],
  },
}

// Dados estruturados (Google). schema.org não tem tipo "Psychologist": fica MedicalBusiness.
// Sem medicalSpecialty (Psychiatric é de médico), serviços, avaliações ou rua.
// sameAs: só perfis confirmados pelo usuário (Instagram, 06/12/2026).
const DADOS_ESTRUTURADOS = {
  '@context': 'https://schema.org',
  '@type': 'MedicalBusiness',
  name: `${site.nome} — ${site.profissao}`,
  alternateName: site.nomeCompleto,
  description:
    'Psicóloga perinatal em Brasília. Acompanhamento de gestantes, puérperas e famílias na gestação, no puerpério e na parentalidade, presencial, online e em atendimento domiciliar.',
  url: `${site.url}/`,
  image: `${site.url}/img/erika.jpg`,
  logo: `${site.url}/img/logo.png`,
  telephone: `+55${site.whatsapp}`,
  areaServed: { '@type': 'City', name: 'Brasília' },
  address: { '@type': 'PostalAddress', addressLocality: 'Brasília', addressRegion: 'DF', addressCountry: 'BR' },
  knowsAbout: ['Psicologia perinatal', 'Perinatalidade', 'Gestação', 'Puerpério', 'Parentalidade'],
  ...(site.instagram ? { sameAs: [`https://www.instagram.com/${site.instagram}/`] } : {}),
}

const AREAS = [
  {
    titulo: 'Gestação',
    Icone: IconeGestacao,
    cor: 'bg-terracota text-white',
    texto:
      'Um espaço para acolher gestantes e suas famílias: as expectativas, os medos e as transformações da gravidez, inclusive quando ela não acontece como foi sonhada.',
  },
  {
    titulo: 'Puerpério',
    Icone: IconeCoracao,
    cor: 'bg-nude text-terracota-escuro',
    texto:
      'Os primeiros meses com o bebê trazem cansaço e mudanças no corpo, na rotina e nas relações. Cuidar de quem cuida também é essencial — e o pós-parto merece acompanhamento, não só visita.',
  },
  {
    titulo: 'Parentalidade',
    Icone: IconeBroto,
    cor: 'bg-salvia text-white',
    texto:
      'Para mães, pais e cuidadores: os desafios de educar, a culpa, a divisão das tarefas, a volta ao trabalho e as relações familiares.',
  },
  {
    titulo: 'Saúde Mental',
    Icone: IconeMente,
    cor: 'bg-cacau text-white',
    texto:
      'Ansiedade, tristeza, sobrecarga, autoestima e outras questões emocionais da vida adulta, na maternidade e nas transições que a cercam.',
  },
]

const SINAIS = [
  'Tristeza persistente',
  'Ansiedade excessiva',
  'Cansaço extremo',
  'Dificuldade de se conectar com o bebê',
  'Alterações no sono e no apetite',
]

const MODOS = [
  {
    titulo: 'Presencial',
    texto: `No consultório, em ${site.cidade}, num ambiente reservado e acolhedor.`,
  },
  {
    titulo: 'Online',
    texto: 'Por videochamada, de onde você estiver, com o mesmo sigilo do atendimento presencial.',
  },
  {
    titulo: 'Atendimento domiciliar',
    texto:
      'A psicóloga vai até a sua casa. Ideal no puerpério, quando sair com o bebê é difícil — e é justamente quando o apoio emocional faz mais falta. Mesmo sigilo do consultório, mesma profissional, sem precisar trocar de terapeuta quando a fase muda. Atendimento psicológico domiciliar em Brasília.',
  },
]

function Secao({ id, children, className = '' }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`px-4 py-16 sm:px-6 sm:py-24 ${className}`}>
      <div className="mx-auto max-w-6xl">{children}</div>
    </section>
  )
}

export default async function PaginaInicial() {
  const { feed, videos, destaques } = await postsPublicados()
  const temInstagram = feed.length > 0 || videos.length > 0 || destaques.length > 0
  return (
    <div className="site-publico">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(DADOS_ESTRUTURADOS) }} />
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2">
        Pular para o conteúdo
      </a>
      <CabecalhoSite temInstagram={temInstagram} />

      <main id="conteudo">
        {/* ---------------------------------------------------------- INÍCIO */}
        <section id="inicio" className="relative overflow-hidden bg-gradient-to-br from-blush via-creme to-blush/70">
          <div className="circulo-fino -bottom-24 -left-24 h-72 w-72" aria-hidden="true" />
          <div className="circulo-fino -right-20 top-6 h-80 w-80" aria-hidden="true" />

          <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-10 pt-10 sm:px-6 md:grid-cols-[1.2fr_1fr] md:pb-0 md:pt-16">
            <div className="md:pb-20">
              <p className="marca-texto text-sm text-terracota">
                Psicologia Perinatal e Parentalidade <span className="text-terracota/60">·</span> {site.cidade}
              </p>
              <div className="linha-fina mt-4" />
              <h1 className="mt-6 font-serif text-[2.6rem] font-normal leading-[1.1] text-cacau sm:text-6xl lg:text-[4.2rem]">
                Psicóloga perinatal <strong className="block font-bold text-terracota">em Brasília</strong>
              </h1>
              <p className="mt-6 max-w-md font-serif text-2xl leading-snug text-cacau sm:text-[1.7rem]">
                Cuidar da sua saúde mental também é parte da jornada da maternidade.
              </p>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-tinta/85">
                Você merece apoio, escuta e acolhimento em todas as fases.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#agende" className="btn-site">
                  Agende sua consulta
                </a>
                {site.whatsapp ? (
                  <BotaoWhatsapp href={linkWhatsapp(site.whatsapp, site.mensagemWhatsapp)} className="btn-site-claro">
                    <IconeWhatsapp /> Falar pelo WhatsApp
                  </BotaoWhatsapp>
                ) : (
                  <a href="#areas" className="btn-site-claro">
                    Conheça as áreas de atuação
                  </a>
                )}
              </div>
              <p className="mt-6 text-sm text-secundario">Presencial · Online · Atendimento domiciliar — {site.cidade}</p>
            </div>

            <div className="relative mx-auto w-56 sm:w-64 md:w-full md:max-w-sm md:self-end">
              <Image
                src="/img/gestante.png"
                alt="Ilustração em traço fino de uma mulher grávida acariciando a barriga"
                width={669}
                height={1539}
                priority
                sizes="(min-width: 768px) 24rem, (min-width: 640px) 16rem, 14rem"
                className="h-auto w-full"
              />
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------- ÁREAS */}
        <Secao id="areas">
          <div className="text-center">
            <p className="marca-texto text-xs text-terracota">Áreas de atuação</p>
            <h2 className="titulo-secao mt-3">
              Acolhimento em cada fase <span className="titulo-destaque">da perinatalidade</span>
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-[1.02rem] leading-relaxed text-tinta/85">
              Atuo em psicologia perinatal: o cuidado com a saúde emocional antes, durante e depois da chegada de um bebê — e em tudo
              o que a parentalidade transforma na vida de uma mulher, de um casal e de uma família.
            </p>
          </div>
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {AREAS.map(({ titulo, Icone, cor, texto }) => (
              <li key={titulo} className="flex flex-col items-center rounded-3xl bg-white/60 px-6 pb-8 pt-8 text-center shadow-sm ring-1 ring-nude/60">
                <span className={`flex h-24 w-24 items-center justify-center rounded-full ring-4 ring-white ring-offset-2 ring-offset-nude ${cor}`}>
                  <Icone className="h-14 w-14" />
                </span>
                <h3 className="mt-5 font-serif text-2xl text-cacau">{titulo}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-tinta/85">{texto}</p>
              </li>
            ))}
          </ul>
        </Secao>

        {/* -------------------------------------------------- DESTAQUE */}
        <section className="bg-blush/70 px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-2">
            <div className="relative mx-auto w-full max-w-xs overflow-hidden rounded-[2rem] shadow-lg md:max-w-sm">
              <Image
                src="/img/maternidade.jpg"
                alt="Mãe sorrindo de olhos fechados enquanto abraça e beija o bebê, que ri"
                width={264}
                height={530}
                className="h-auto w-full"
                sizes="(min-width: 768px) 24rem, 20rem"
              />
            </div>
            <div className="text-center md:text-right">
              <p className="font-serif text-4xl leading-tight text-cacau sm:text-5xl">A maternidade transforma.</p>
              <p className="mt-4 font-serif text-3xl italic leading-snug text-terracota-escuro sm:text-4xl">
                E você também merece ser acolhida.
              </p>
              <svg viewBox="0 0 200 30" className="mx-auto mt-6 h-8 w-48 text-terracota md:ml-auto md:mr-0" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                <path d="M0 22c40 0 60-2 85-6M115 16c25 4 45 6 85 6" />
                <path d="M100 26s-10-6-10-12c0-3 2-5 5-5 2 0 4 2 5 4 1-2 3-4 5-4 3 0 5 2 5 5 0 6-10 12-10 12z" />
              </svg>
            </div>
          </div>
        </section>

        {/* --------------------------------------------------- SINAIS */}
        <Secao id="sinais">
          <div className="relative mx-auto max-w-3xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-blush to-creme px-6 py-12 shadow-sm ring-1 ring-nude/60 sm:px-12">
            <IconeFolha className="pointer-events-none absolute -right-2 -top-2 h-28 w-28 text-salvia/70" />
            <p className="marca-texto text-xs text-terracota">Informação que cuida</p>
            <h2 className="titulo-secao mt-3 max-w-md">Pós-parto: alguns sinais que merecem atenção</h2>
            <ul className="mt-8 space-y-3">
              {SINAIS.map((s) => (
                <li key={s} className="flex items-start gap-3 text-lg text-tinta">
                  <IconeCheck className="mt-1 h-5 w-5 shrink-0 text-terracota" />
                  {s}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-[0.95rem] leading-relaxed text-tinta/85">
              Choro e oscilação de humor nos primeiros dias depois do parto são comuns (o chamado <em>baby blues</em>). Quando os
              sinais duram mais de duas semanas ou atrapalham o dia a dia, é importante buscar ajuda.
            </p>
            <p className="mt-6 rounded-2xl bg-nude/70 px-5 py-4 text-center font-serif text-xl text-cacau">
              Se você se identifica, procure um profissional de confiança.
            </p>
          </div>
        </Secao>

        {/* ----------------------------------------------- ATENDIMENTO */}
        <Secao id="atendimento" className="bg-white/50">
          <div className="text-center">
            <p className="marca-texto text-xs text-terracota">Como funciona</p>
            <h2 className="titulo-secao mt-3">
              Atendimento do jeito que cabe <span className="titulo-destaque">na sua rotina</span>
            </h2>
          </div>
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {MODOS.map((m) => (
              <li key={m.titulo} className="rounded-3xl border border-nude bg-creme p-7">
                <h3 className="font-serif text-2xl text-cacau">{m.titulo}</h3>
                <div className="linha-fina mt-3 !w-12" />
                <p className="mt-4 leading-relaxed text-tinta/85">{m.texto}</p>
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-10 max-w-2xl text-center text-[0.95rem] leading-relaxed text-tinta/80">
            Tudo o que é conversado nas sessões é protegido pelo sigilo profissional previsto no Código de Ética do Psicólogo.
          </p>
        </Secao>

        {/* -------------------------------------------------- SOBRE */}
        <Secao id="sobre">
          <div className="grid items-center gap-10 md:grid-cols-[auto_1fr]">
            <div className="relative mx-auto w-64 sm:w-72 md:w-80">
              {/* moldura em arco, com um "eco" deslocado no tom nude */}
              <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-t-full rounded-b-[2rem] bg-nude" aria-hidden="true" />
              <Image
                src="/img/erika.jpg"
                alt={`${site.nome}, psicóloga, sorrindo, sentada perto de uma janela com cortina clara`}
                width={1600}
                height={2000}
                sizes="(min-width: 768px) 20rem, (min-width: 640px) 18rem, 16rem"
                className="relative h-auto w-full rounded-t-full rounded-b-[2rem] object-cover shadow-md"
              />
              <IconeFolha className="absolute -bottom-6 -left-6 h-20 w-20 text-salvia" />
            </div>
            <div>
              <p className="marca-texto text-xs text-terracota">
                <IconeConversa className="mr-2 inline h-5 w-5 align-[-4px]" />
                Sobre mim
              </p>
              <h2 className="titulo-secao mt-3">
                Olá, eu sou a <span className="titulo-destaque">{site.nome}</span>
              </h2>
              <div className="linha-fina mt-4" />
              <div className="mt-6 space-y-4 text-[1.02rem] leading-relaxed text-tinta/90">
                <p>
                  Sou esposa, mãe e madrasta. Viver a maternidade em mais de uma forma é o que me trouxe até a parentalidade como campo
                  de trabalho — e é também o que me faz reconhecer, sem idealização, que não existe um jeito certo de ser mãe.
                </p>
                <p>
                  Sou psicóloga, {site.crp}, e dedico meu trabalho à psicologia perinatal: a saúde emocional da mulher nos períodos de
                  grande transformação — a gestação, o puerpério e a maternidade. Acompanho também pais, famílias e redes de apoio, porque ninguém atravessa essa
                  fase sozinho.
                </p>
                <p>
                  Acredito que cuidar da saúde emocional não é luxo, nem sinal de fraqueza. É uma forma de cuidar de você e de quem
                  você ama. Meu trabalho é oferecer um espaço de escuta atenta, ética e sem julgamentos, para que você possa falar do
                  que sente no seu próprio tempo.
                </p>
                <p>
                  Atendo em Brasília, no consultório, online e em atendimento domiciliar — quando ir até você faz mais sentido, como no
                  puerpério.
                </p>
              </div>
              <p className="mt-6 text-sm text-secundario">
                {site.nomeCompleto} · {site.profissao} · {site.crp}
              </p>
            </div>
          </div>
        </Secao>

        {/* ----------------------------------------------- INSTAGRAM */}
        {temInstagram && (
          <Secao id="instagram" className="bg-white/50">
            <div className="mb-10 text-center">
              <p className="marca-texto text-xs text-terracota">Instagram</p>
              <h2 className="titulo-secao mt-3">
                Conteúdos <span className="titulo-destaque">para você</span>
              </h2>
            </div>
            <InstagramSite
              feed={feed}
              videos={videos}
              destaques={destaques}
              perfil={{
                nome: site.nome,
                linha: `${site.profissao} · ${site.crp}`,
                bio: `Gestação · Puerpério · Parentalidade · ${site.cidade}`,
                instagram: site.instagram,
              }}
            />
          </Secao>
        )}

        {/* -------------------------------------------------- AGENDE */}
        <Secao id="agende" className="relative overflow-hidden bg-gradient-to-b from-blush/80 to-creme">
          <div className="circulo-fino -right-24 -top-24 h-64 w-64" aria-hidden="true" />
          <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
            <div>
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-terracota text-white ring-4 ring-white">
                <IconeAgenda className="h-10 w-10" />
              </span>
              <h2 className="titulo-secao mt-6">
                Agende sua <span className="titulo-destaque">consulta</span>
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-tinta/85">
                {site.whatsapp
                  ? 'Fale comigo direto pelo WhatsApp ou, se preferir, preencha o formulário que eu entro em contato para conversarmos sobre horários, valores e a modalidade de atendimento.'
                  : 'Preencha o formulário e eu entro em contato para conversarmos sobre horários, valores e a modalidade de atendimento que fica melhor para você.'}
              </p>
              <ul className="mt-6 space-y-3 text-tinta/90">
                {site.whatsapp && (
                  <li>
                    <BotaoWhatsapp
                      href={linkWhatsapp(site.whatsapp, site.mensagemWhatsapp)}
                      className="btn-site"
                    >
                      <IconeWhatsapp /> Falar pelo WhatsApp
                    </BotaoWhatsapp>
                  </li>
                )}
                {site.instagram && (
                  <li>
                    Instagram:{' '}
                    <a href={`https://www.instagram.com/${site.instagram}/`} className="text-terracota-escuro underline" target="_blank" rel="noopener noreferrer">
                      @{site.instagram}
                    </a>
                  </li>
                )}
                {site.email && (
                  <li>
                    E-mail:{' '}
                    <a href={`mailto:${site.email}`} className="text-terracota-escuro underline">
                      {site.email}
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-nude/70 sm:p-8">
              <FormularioPreCadastro />
            </div>
          </div>
        </Secao>
      </main>

      <WhatsappFlutuante />
      {site.whatsapp && <JanelaWhatsapp />}

      {/* -------------------------------------------------- RODAPÉ */}
      <footer className="border-t border-nude bg-blush/60 px-4 py-10 text-center sm:px-6">
        <Image src="/img/logo.png" alt="Logo Érika Dias, Psicóloga" width={512} height={504} className="mx-auto h-36 w-auto sm:h-40" />
        <p className="marca-texto mt-4 text-xs text-cacau sm:text-sm">
          <span className="whitespace-nowrap">{site.nome}</span> <span className="text-terracota">|</span>{' '}
          <span className="whitespace-nowrap">{site.profissao}</span> <span className="text-terracota">|</span>{' '}
          <span className="whitespace-nowrap">{site.crp}</span>
        </p>
        <div className="linha-fina mx-auto mt-4" />
        <p className="mt-4 text-sm text-secundario">
          {site.nomeCompleto} · Psicologia perinatal e parentalidade · {site.cidade}
        </p>
        <p className="mx-auto mt-6 max-w-xl rounded-2xl bg-white/60 px-4 py-3 text-sm text-tinta/85">
          Este site não oferece atendimento de urgência. Em caso de crise ou risco à vida, ligue <strong>188</strong> (CVV, gratuito,
          24 horas) ou <strong>192</strong> (SAMU).
        </p>
        <p className="mt-6 flex justify-center gap-5 text-xs text-tinta/60">
          <Link href="/privacidade" className="hover:text-terracota">
            Política de privacidade
          </Link>
          <Link href="/sistema" className="hover:text-terracota" prefetch={false}>
            Área restrita
          </Link>
        </p>
      </footer>
    </div>
  )
}
