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
  // Endereço oficial (com www). O canonical NÃO fica aqui: cada página define o seu,
  // senão /privacidade apontaria para a home.
  metadataBase: new URL(site.url),
  title: `${site.nome} · ${site.profissao} | ${site.crp}`,
  description:
    'Psicóloga perinatal em Brasília. Acompanho gestantes, puérperas e famílias na gestação, no pós-parto e na parentalidade. Presencial, online e domiciliar.',
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
  openGraph: {
    siteName: `${site.nome} — ${site.profissao}`,
    locale: 'pt_BR',
    type: 'website',
    images: [{ url: site.imagemCompartilhar.caminho, width: site.imagemCompartilhar.largura, height: site.imagemCompartilhar.altura, alt: `${site.nome}, psicóloga perinatal em Brasília` }],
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
