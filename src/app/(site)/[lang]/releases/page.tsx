import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ReleasesExplorer, { type ReleasesExplorerItem } from '@/components/ReleasesExplorer'
import { isLang } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { genres, getCatalog, sortedReleases, tracksFor, upcomingReleases } from '@/lib/catalog'
import { bandcampEligible } from '@/lib/funnel'
import { artworkAt, slugify } from '@/lib/format'
import { chipGenre, pageMeta, toCard, toExplorerItem } from '@/lib/view'
import '@/app/free-fixes-b.css'

export const revalidate = 3600

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!isLang(lang)) return {}
  const d = getDictionary(lang)
  return pageMeta(lang, '/releases', d.releases.title, d.releases.metaDescription)
}

export default async function ReleasesPage({ params }: Props) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  const d = getDictionary(lang)
  const c = await getCatalog()
  const es = lang === 'es'
  const de = lang === 'de'

  // Track facts for the BPM/key filters, and every genre for the card, are
  // computed here so src/lib/view.ts keeps its existing shape.
  const items: ReleasesExplorerItem[] = sortedReleases(c).map((r) => {
    const tracks = tracksFor(c, r.id)
    const base = toExplorerItem(c, r, lang)
    return {
      ...base,
      genres: r.genres.map((g) => ({
        name: chipGenre(g),
        slug: slugify(g),
        href: `/${lang}/genres/${slugify(g)}`,
      })),
      // Series joins the search text so /releases?q=Universal+Breaks works.
      search: r.series ? `${base.search} ${r.series.toLowerCase()}` : base.search,
      bpms: [...new Set(tracks.map((t) => t.bpm).filter((b): b is number => typeof b === 'number'))].sort(
        (a, b) => a - b,
      ),
      keys: [...new Set(tracks.map((t) => t.key).filter((k): k is string => Boolean(k)))],
      bandcamp: Boolean(r.links.bandcamp) && bandcampEligible(r.releaseDate),
    }
  })
  // Every upcoming release in the catalogue, soonest first, never a slice.
  // Anything missing here is missing from the catalogue data itself.
  const upcoming = upcomingReleases(c)

  return (
    <>
      <header className="page-head">
        <span className="kicker">{d.releases.results(items.length)}</span>
        <h1 className="page-title">{d.releases.title}</h1>
        <p className="lead">{d.releases.intro}</p>
        <p className="dkrb-head-links">
          <Link className="btn ghost" href={`/${lang}/flick-book`}>
            {d.home.flickView}
          </Link>
          <Link className="btn ghost" href={`/${lang}/search`}>
            {de ? 'Den ganzen Katalog durchsuchen' : es ? 'Buscar en todo el catálogo' : 'Search the whole catalogue'}
          </Link>
          {upcoming.length > 0 && (
            <a className="btn ghost" href="#coming-soon">
              {de ? `Demnächst (${upcoming.length})` : es ? `Próximos lanzamientos (${upcoming.length})` : `Coming soon (${upcoming.length})`}
            </a>
          )}
        </p>
      </header>

      {upcoming.length > 0 && (
        <section id="coming-soon" className="dkrb-coming" aria-labelledby="coming-soon-title">
          <h2 id="coming-soon-title" className="dkrb-coming-title">
            {de ? 'Demnächst' : es ? 'Próximos lanzamientos' : 'Coming soon'}
            <span>{upcoming.length}</span>
          </h2>
          <ul className="dkrb-coming-list">
            {upcoming.map((r) => {
              const card = toCard(c, r, lang)
              const art = artworkAt(r.artwork, 160)
              return (
                <li key={r.id}>
                  {art ? <img src={art} alt="" width={64} height={64} loading="lazy" /> : <span aria-hidden="true" />}
                  <div className="dkrb-coming-meta">
                    <Link href={`/${lang}/releases/${r.slug}`}>{r.title}</Link>
                    <span>
                      {card.artists}
                      {r.catalog ? ` · ${r.catalog}` : ''}
                    </span>
                  </div>
                  <time dateTime={r.releaseDate}>{card.date}</time>
                  {card.buy ? (
                    <a
                      className="btn"
                      href={card.buy.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-dkr-event="buy_click"
                      data-dkr-placement="releases_coming_soon"
                      data-dkr-platform={card.buy.href.includes('bandcamp.com') ? 'bandcamp' : 'beatport'}
                      data-dkr-catalogue={r.catalog || undefined}
                      data-dkr-release={r.slug}
                    >
                      {card.buy.label}
                    </a>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {/* useSearchParams in the explorer needs this boundary on a prerendered
          route (installed Next docs: use-search-params, Prerendering). */}
      <Suspense fallback={<div className="empty">{d.releases.results(items.length)}</div>}>
        <ReleasesExplorer
          lang={lang}
          items={items}
          genres={genres(c).map((g) => ({ slug: g.slug, name: chipGenre(g.name), title: g.name, count: g.count }))}
          labels={{
            search: d.releases.search,
            allGenres: d.releases.allGenres,
            allYears: d.releases.allYears,
            allTypes: d.releases.allTypes,
            types: d.releases.types,
            one: de ? 'Veröffentlichung' : es ? 'lanzamiento' : 'release',
            many: de ? 'Veröffentlichungen' : es ? 'lanzamientos' : 'releases',
            empty: d.releases.empty,
            clear: d.releases.clear,
            upcoming: d.releases.upcoming,
            play: d.release.play,
            more: d.releases.more,
            views: d.views,
          }}
        />
      </Suspense>
    </>
  )
}
