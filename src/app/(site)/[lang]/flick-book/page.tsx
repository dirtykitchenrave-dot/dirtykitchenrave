import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Hero1 from '@/components/Hero1'
import { isLang } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { crateReleases, getCatalog, tracksFor } from '@/lib/catalog'
import { artworkAt, formatDate, isUpcoming } from '@/lib/format'
import { pageMeta, toCard } from '@/lib/view'

type Props = {
  params: Promise<{ lang: string }>
  searchParams: Promise<{ r?: string | string[] }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!isLang(lang)) return {}
  const d = getDictionary(lang)
  return pageMeta(lang, '/flick-book', d.home.flickTitle, d.home.flickMetaDescription)
}

/**
 * The catalogue flick book on its own page, not the homepage hero.
 * One source of truth: data/catalog.seed.json through getCatalog(), the same
 * catalogue as Releases. Covers stay on their catalogue CDN and only the
 * sleeves around the selected cover are drawn. Play and the date-aware Buy
 * come from toCard(), so Beatport leads during the two-week exclusive and a
 * verified per-release Bandcamp link leads from day 15. No link is guessed.
 * ?r=<slug or catalogue number> deep-links to a release.
 */
export default async function FlickBookPage({ params, searchParams }: Props) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  const d = getDictionary(lang)
  const c = await getCatalog()
  const crate = crateReleases(c)
  const upcoming = crate.filter((r) => isUpcoming(r)).length

  const items = crate.map((r) => {
    const card = toCard(c, r, lang)
    const soon = isUpcoming(r)
    return {
      slug: r.slug,
      catalog: r.catalog || '',
      title: r.title,
      artist: card.artists,
      date: formatDate(r.releaseDate, lang),
      tracks: tracksFor(c, r.id).length,
      art: artworkAt(r.artwork, 500),
      soon,
      // Upcoming covers are labelled and grey, not selectable, so they carry
      // no Play or Buy payload.
      preview: soon ? null : card.preview ?? null,
      buy: soon ? null : card.buy ?? null,
    }
  })

  const wanted = (await searchParams).r
  const key = (Array.isArray(wanted) ? wanted[0] : wanted || '').toLowerCase()
  const deep = key
    ? items.findIndex((i) => i.slug.toLowerCase() === key || i.catalog.toLowerCase() === key)
    : -1
  const newest = items.findLastIndex((i) => !i.soon)
  const start = deep >= 0 ? deep : Math.max(0, newest)

  return (
    <Hero1
      lang={lang}
      items={items}
      start={start}
      copy={{
        a: d.home.flickA,
        em: d.home.flickEm,
        b: d.home.flickB,
        lead: d.home.flickCounts(items.length - upcoming, items.length, upcoming),
        jump: d.home.flickJump,
        search: d.home.flickSearch,
        open: d.home.flickOpen,
        hint: d.home.flickHint,
        empty: d.home.flickEmpty,
        prev: d.home.flickPrev,
        next: d.home.flickNext,
        label: d.home.flickLabel,
        of: d.home.flickOf,
        track: d.home.flickTrack,
        tracks: d.home.flickTracks,
        back10: d.home.flickBack10,
        fwd10: d.home.flickFwd10,
        home: d.home.flickHome,
        end: d.home.flickEnd,
        gDkr: d.home.flickGDkr,
        gAnth: d.home.flickGAnth,
        gEp: d.home.flickGEp,
        gLp: d.home.flickGLp,
        soon: d.home.flickSoon,
        play: d.release.play,
        pause: d.release.pause,
      }}
    />
  )
}
