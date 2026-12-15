import type { MetadataRoute } from 'next'
import { locales } from '@/i18n/config'
import { artistsWithCounts, genres, getCatalog } from '@/lib/catalog'
import { artworkAt } from '@/lib/format'
import { SITE } from '@/lib/site'

export const revalidate = 3600

/** Every URL in all three languages, with hreflang alternates (including x-default). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const c = await getCatalog()
  const now = new Date(c.updatedAt || Date.now())

  const entry = (
    path: string,
    priority: number,
    lastModified: Date = now,
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] = 'weekly',
    images?: string[],
  ): MetadataRoute.Sitemap =>
    locales.map((lang) => ({
      url: `${SITE.url}/${lang}${path}`,
      lastModified,
      changeFrequency,
      priority,
      alternates: {
        languages: {
          en: `${SITE.url}/en${path}`,
          es: `${SITE.url}/es${path}`,
          de: `${SITE.url}/de${path}`,
          'x-default': `${SITE.url}/en${path}`,
        },
      },
      ...(images?.length ? { images } : {}),
    }))

  const statics = [
    entry('', 1, now, 'daily'),
    entry('/releases', 0.9, now, 'daily'),
    entry('/artists', 0.8),
    entry('/flick-book', 0.7),
    entry('/kitchen-pass', 0.7),
    entry('/search', 0.4),
    entry('/sync', 0.6, now, 'monthly'),
    entry('/genres', 0.5),
    entry('/shop', 0.5, now, 'monthly'),
    entry('/demos', 0.5, now, 'monthly'),
    entry('/booking', 0.6, now, 'monthly'),
    entry('/about', 0.5, now, 'monthly'),
    entry('/channels', 0.4, now, 'monthly'),
    entry('/links', 0.3, now, 'monthly'),
  ].flat()

  const releases = c.releases.flatMap((r) => {
    const published = new Date(r.releaseDate)
    const lastModified = Number.isNaN(published.getTime()) || published.getTime() > now.getTime() ? now : published
    const image = artworkAt(r.artwork, 1000)
    return entry(`/releases/${r.slug}`, 0.8, lastModified, 'monthly', image ? [image] : undefined)
  })
  const artists = artistsWithCounts(c).flatMap((a) => entry(`/artists/${a.slug}`, 0.6))
  const genreEntries = genres(c).flatMap((g) => entry(`/genres/${g.slug}`, 0.5))

  return [...statics, ...releases, ...artists, ...genreEntries]
}
