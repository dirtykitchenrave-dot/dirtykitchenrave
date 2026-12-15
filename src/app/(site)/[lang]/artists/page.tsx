import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ArtistsExplorer from '@/components/ArtistsExplorer'
import { isLang } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { artistsWithCounts, getCatalog, sortedReleases, tracksFor } from '@/lib/catalog'
import { formatDate, slugify } from '@/lib/format'
import { LABEL_MANAGER_SLUG } from '@/lib/site'
import type { Release } from '@/lib/types'
import { chipGenre, pageMeta } from '@/lib/view'
import '@/app/free-fixes-b.css'

export const revalidate = 3600

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!isLang(lang)) return {}
  const d = getDictionary(lang)
  return pageMeta(lang, '/artists', d.artists.title, d.artists.metaDescription)
}

export default async function ArtistsPage({ params }: Props) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  const d = getDictionary(lang)
  const c = await getCatalog()
  const list = artistsWithCounts(c)
  const es = lang === 'es'
  const de = lang === 'de'

  // Genre and latest activity per artist, derived here from catalogue
  // credits (release and track, artist and remixer — the same credits the
  // release count uses). No country or roster invention: the data has none.
  const byArtist = new Map<number, Release[]>()
  for (const r of sortedReleases(c)) {
    const ids = new Set([...r.artistIds, ...r.remixerIds])
    for (const t of tracksFor(c, r.id)) {
      t.artistIds.forEach((id) => ids.add(id))
      t.remixerIds.forEach((id) => ids.add(id))
    }
    for (const id of ids) {
      const cur = byArtist.get(id) || []
      cur.push(r)
      byArtist.set(id, cur)
    }
  }

  return (
    <>
      <header className="page-head">
        <span className="kicker">{list.length} {de ? 'Artists' : es ? 'artistas' : 'artists'}</span>
        <h1 className="page-title">{d.artists.title}</h1>
        <p className="lead">{d.artists.intro}</p>
        <p className="dkrb-head-links">
          <Link className="btn ghost" href={`/${lang}/search`}>
            {de ? 'Den ganzen Katalog durchsuchen' : es ? 'Buscar en todo el catálogo' : 'Search the whole catalogue'}
          </Link>
        </p>
      </header>
      {/* useSearchParams boundary, as the installed Next docs require. */}
      <Suspense fallback={<div className="empty">{list.length}</div>}>
        <ArtistsExplorer
          lang={lang}
          artists={list.map((a) => {
            const rels = byArtist.get(a.id) || []
            const counts = new Map<string, { slug: string; name: string; count: number }>()
            for (const r of rels) {
              for (const g of r.genres) {
                const slug = slugify(g)
                const cur = counts.get(slug) || { slug, name: chipGenre(g), count: 0 }
                cur.count++
                counts.set(slug, cur)
              }
            }
            const latest = rels[0]
            return {
              id: a.id,
              slug: a.slug,
              name: a.name,
              image: a.image,
              meta:
                (a.slug === LABEL_MANAGER_SLUG ? `${d.artists.labelManager}, ` : '') +
                d.artists.releasesCount(a.releaseCount),
              genres: [...counts.values()]
                .sort((x, y) => y.count - x.count || x.name.localeCompare(y.name))
                .map(({ slug, name }) => ({ slug, name })),
              latestDate: latest?.releaseDate,
              latestLabel: latest
                ? `${de ? 'Zuletzt' : es ? 'Último' : 'Latest'}: ${formatDate(latest.releaseDate, lang)}`
                : undefined,
              releaseCount: a.releaseCount,
            }
          })}
          labels={{
            search: d.artists.search,
            one: de ? 'Artist' : es ? 'artista' : 'artist',
            many: de ? 'Artists' : es ? 'artistas' : 'artists',
            empty: d.artists.empty,
            clear: d.artists.clear,
            views: d.views,
          }}
        />
      </Suspense>
    </>
  )
}
