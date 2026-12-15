import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import GlobalSearch, { type SearchArtist, type SearchRelease, type SearchTrack } from '@/components/GlobalSearch'
import { isLang } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { artistMap, artistsWithCounts, getCatalog, sortedReleases, tracksFor } from '@/lib/catalog'
import { primaryBuy } from '@/lib/funnel'
import { artworkAt, formatDate, isUpcoming, joinNames, slugify } from '@/lib/format'
import { chipGenre, pageMeta, toCard } from '@/lib/view'
import '@/app/free-fixes-b.css'

export const revalidate = 3600

type Props = { params: Promise<{ lang: string }> }

const COPY = {
  en: {
    title: 'Search',
    intro: 'Every release, artist and track in the Dirty Kitchen Rave catalogue, in one search.',
    meta: 'Search the whole Dirty Kitchen Rave catalogue: releases, artists and tracks by title, catalogue number, genre, BPM and key.',
  },
  es: {
    title: 'Buscar',
    intro: 'Todos los lanzamientos, artistas y temas del catálogo de Dirty Kitchen Rave, en una sola búsqueda.',
    meta: 'Busca en todo el catálogo de Dirty Kitchen Rave: lanzamientos, artistas y temas por título, número de catálogo, género, BPM y tonalidad.',
  },
  de: {
    title: 'Suche',
    intro: 'Alle Releases, Artists und Tracks im Katalog von Dirty Kitchen Rave, in einer Suche.',
    meta: 'Durchsuche den ganzen Katalog von Dirty Kitchen Rave: Releases, Artists und Tracks nach Titel, Katalognummer, Genre, BPM und Tonart.',
  },
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!isLang(lang)) return {}
  return pageMeta(lang, '/search', COPY[lang].title, COPY[lang].meta)
}

export default async function SearchPage({ params }: Props) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  const d = getDictionary(lang)
  const c = await getCatalog()
  const es = lang === 'es'
  const de = lang === 'de'
  const people = artistMap(c)
  const sorted = sortedReleases(c)

  const releases: SearchRelease[] = sorted.map((r) => {
    const card = toCard(c, r, lang)
    const buy = primaryBuy(r)
    return {
      slug: r.slug,
      title: r.title,
      catalog: r.catalog,
      artists: card.artists,
      date: formatDate(r.releaseDate, lang),
      dateIso: r.releaseDate,
      genres: r.genres.map(chipGenre).join(' · '),
      series: r.series,
      artwork: artworkAt(r.artwork, 160),
      upcoming: isUpcoming(r),
      buy:
        buy && card.buy
          ? { href: buy.href, label: card.buy.label, platform: buy.platform.toLowerCase() }
          : null,
    }
  })

  // Artist genres from their credits, as on the artists page.
  const genreCounts = new Map<number, Map<string, { name: string; count: number }>>()
  const tracks: SearchTrack[] = []
  for (const r of sorted) {
    const ids = new Set([...r.artistIds, ...r.remixerIds])
    for (const t of tracksFor(c, r.id)) {
      t.artistIds.forEach((id) => ids.add(id))
      t.remixerIds.forEach((id) => ids.add(id))
      const names = (t.artistIds.length ? t.artistIds : r.artistIds)
        .map((id) => people.get(id)?.name)
        .filter((n): n is string => Boolean(n))
      tracks.push({
        id: t.id,
        title: t.title,
        mix: t.mix,
        artists: joinNames(names, lang),
        release: r.slug,
        bpm: t.bpm,
        key: t.key,
      })
    }
    for (const id of ids) {
      const m = genreCounts.get(id) || new Map<string, { name: string; count: number }>()
      for (const g of r.genres) {
        const slug = slugify(g)
        const cur = m.get(slug) || { name: chipGenre(g), count: 0 }
        cur.count++
        m.set(slug, cur)
      }
      genreCounts.set(id, m)
    }
  }

  const artists: SearchArtist[] = artistsWithCounts(c).map((a) => ({
    slug: a.slug,
    name: a.name,
    meta: d.artists.releasesCount(a.releaseCount),
    genres: [...(genreCounts.get(a.id)?.values() || [])]
      .sort((x, y) => y.count - x.count || x.name.localeCompare(y.name))
      .slice(0, 3)
      .map((g) => g.name)
      .join(' · '),
  }))

  return (
    <>
      <header className="page-head">
        <span className="kicker">
          {de
            ? `${releases.length} Veröffentlichungen · ${artists.length} Artists · ${tracks.length} Tracks`
            : es
              ? `${releases.length} lanzamientos · ${artists.length} artistas · ${tracks.length} temas`
              : `${releases.length} releases · ${artists.length} artists · ${tracks.length} tracks`}
        </span>
        <h1 className="page-title">{COPY[lang].title}</h1>
        <p className="lead">{COPY[lang].intro}</p>
      </header>
      {/* useSearchParams boundary, as the installed Next docs require. */}
      <Suspense fallback={<div className="empty">{COPY[lang].title}</div>}>
        <GlobalSearch lang={lang} releases={releases} artists={artists} tracks={tracks} />
      </Suspense>
    </>
  )
}
