import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import KitchenPass from '@/components/KitchenPass'
import { PagedReleases } from '@/components/ReleasesExplorer'
import { isLang } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { genres, getCatalog, releasesByGenre } from '@/lib/catalog'
import { SITE } from '@/lib/site'
import { slugify, todayIso } from '@/lib/format'
import { kitchenPassOpen } from '@/lib/funnel'
import { GENRE_LANDINGS } from '@/lib/tagline'
import { breadcrumbJsonLd, chipGenre, pageMeta, toCard } from '@/lib/view'

export const revalidate = 3600

type Props = { params: Promise<{ lang: string; slug: string }> }

export async function generateStaticParams() {
  const c = await getCatalog()
  return genres(c).map((g) => ({ slug: g.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params
  if (!isLang(lang)) return {}
  const c = await getCatalog()
  const g = genres(c).find((x) => x.slug === slug)
  if (!g) return {}
  const d = getDictionary(lang)
  // English search landing for the five core genres; every other genre and
  // the Spanish pages keep the existing catalogue name and description.
  const landing = lang === 'en' ? GENRE_LANDINGS[g.slug] : undefined
  if (landing) return pageMeta(lang, `/genres/${g.slug}`, landing.title, landing.meta(g.count))
  return pageMeta(lang, `/genres/${g.slug}`, g.name, d.genres.metaDescription(g.name, g.count))
}

export default async function GenrePage({ params }: Props) {
  const { lang, slug } = await params
  if (!isLang(lang)) notFound()
  const d = getDictionary(lang)
  const c = await getCatalog()
  const g = genres(c).find((x) => x.slug === slug)
  if (!g) notFound()
  const list = releasesByGenre(c, slug)
  const landing = lang === 'en' ? GENRE_LANDINGS[g.slug] : undefined
  const heading = landing ? landing.title : g.name
  const description = landing ? landing.meta(g.count) : d.genres.metaDescription(g.name, g.count)
  const today = todayIso()
  const passOpen = kitchenPassOpen(today)
  const passLine = passOpen
    ? today <= '2026-12-24'
      ? 'The Kitchen Pass is £10 a month for every new release, open until 24 December 2026. The back catalogue is not included, apart from Universal Breaks Vol. 1.'
      : 'The Kitchen Pass is £10 a month for every new release. The back catalogue is not included, apart from Universal Breaks Vol. 1.'
    : 'The Kitchen Pass, £10 a month for every new release, reopens on 5 February 2027. The back catalogue is not included, apart from Universal Breaks Vol. 1.'
  const otherLandings = landing
    ? Object.entries(GENRE_LANDINGS).filter(([s]) => s !== g.slug && genres(c).some((x) => x.slug === s))
    : []
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: heading,
        url: `${SITE.url}/${lang}/genres/${g.slug}`,
        description,
        inLanguage: lang,
        isPartOf: { '@type': 'WebSite', name: SITE.name, url: `${SITE.url}/${lang}` },
      },
      breadcrumbJsonLd(lang, [
        { name: SITE.name, path: '' },
        { name: d.genres.indexTitle, path: '/genres' },
        { name: heading, path: `/genres/${g.slug}` },
      ]),
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="page-head orange">
        <span className="kicker">{d.genres.intro(list.length)}</span>
        <h1 className="page-title">{heading}</h1>
        {landing ? (
          <div className="prose">
            {landing.intro(list.length).map((p) => (
              <p key={p}>{p}</p>
            ))}
            <p>
              Listen below, download from Beatport during the two-week exclusive or from a verified Bandcamp listing
              from day 15 where one exists, or {passOpen ? 'join' : 'see'} <Link href={`/${lang}/kitchen-pass`}>The Kitchen Pass</Link>.{' '}
              {passLine}
            </p>
          </div>
        ) : null}
      </header>
      <PagedReleases
        items={list.map((r) => ({ ...toCard(c, r, lang), genres: r.genres.map((n) => ({ name: chipGenre(n), slug: slugify(n), href: `/${lang}/genres/${slugify(n)}` })) }))}
        placement="genre_page"
        matchedGenreSlug={slug}
        lang={lang}
        upcomingLabel={d.releases.upcoming}
        playLabel={d.release.play}
        moreLabel={d.releases.more}
      />
      {landing ? (
        <>
          <section className="pad">
            <h2 className="big">More bass music</h2>
            <div className="tags">
              {otherLandings.map(([s, l]) => (
                <Link key={s} href={`/${lang}/genres/${s}`}>
                  {l.short}
                </Link>
              ))}
              <Link href={`/${lang}/genres`}>All genres</Link>
              <Link href={`/${lang}/releases`}>All releases</Link>
              <Link href={`/${lang}/about`}>About the label</Link>
            </div>
          </section>
          <KitchenPass d={d} lang={lang} />
        </>
      ) : null}
    </>
  )
}
