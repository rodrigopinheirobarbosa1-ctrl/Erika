import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Jost, Open_Sans, Playfair_Display } from 'next/font/google'
import { site } from '@/lib/site'
import './globals.css'

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--fonte-serif',
  display: 'swap',
})
const sans = Jost({ subsets: ['latin'], weight: ['300', '400', '500'], variable: '--fonte-sans', display: 'swap' })
// Fontes do site público (mesmas dos cards do Instagram); a área restrita segue com as de cima.
const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--fonte-playfair',
  display: 'swap',
})
const openSans = Open_Sans({ subsets: ['latin'], weight: ['400', '600'], variable: '--fonte-opensans', display: 'swap' })

export const metadata: Metadata = {
  // Endereço público (a Vercel informa sozinha); usado na prévia ao compartilhar o link.
  metadataBase: new URL(process.env.NODE_ENV === 'production' ? `https://${site.dominio}` : 'http://localhost:3000'),
  title: `${site.nome} · ${site.profissao} | ${site.crp}`,
  description:
    'Psicóloga em Brasília: acolhimento na gestação, no puerpério, na parentalidade e no cuidado com a saúde mental. Atendimento presencial, online ou domiciliar.',
  openGraph: {
    title: `${site.nome} · ${site.profissao}`,
    description: 'Cuidar da sua saúde mental também é parte da jornada da maternidade.',
    images: ['/img/logo.png'],
    locale: 'pt_BR',
    type: 'website',
  },
  icons: { icon: '/favicon.png', apple: '/apple-touch-icon.png' },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#fbf3ee',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${serif.variable} ${sans.variable} ${playfair.variable} ${openSans.variable}`}>
      <body>{children}</body>
    </html>
  )
}
