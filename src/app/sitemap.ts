import type { MetadataRoute } from 'next'
import { site } from '@/lib/site'

// Só as páginas públicas. Nunca /sistema, /api, /ficha nem /evolucao.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${site.url}/`, changeFrequency: 'monthly', priority: 1 },
    { url: `${site.url}/privacidade`, changeFrequency: 'yearly', priority: 0.3 },
  ]
}
