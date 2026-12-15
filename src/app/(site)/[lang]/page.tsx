import Link from 'next/link'
import { notFound } from 'next/navigation'
import Channels from '@/components/Channels'
import DemoCta from '@/components/DemoCta'
import KitchenPass from '@/components/KitchenPass'
import HeroDrop from '@/components/HeroDrop'
import Marquee from '@/components/Marquee'
import ReleaseCard from '@/components/ReleaseCard'
import ShopGrid from '@/components/ShopGrid'
import { isLang } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import {
  artistsByIds,
  artistsWithCounts,
  genres,
  tracksFor,
  getCatalog,
  latestRelease,
  releasedReleases,
  upcomingReleases,
} from '@/lib/catalog'
import { kitchenPassOpen } from '@/lib/funnel'
import { artworkAt, slugify } from '@/lib/format'
import { GENRE_MARQUEE, LINKS, SITE } from '@/lib/site'
import { TAGLINE } from '@/lib/tagline'
import { chipGenre, toCard, toPlayerTrack } from '@/lib/view'
import '@/app/free-fixes-b.css'

export const revalidate = 3600

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  const d = getDictionary(lang)
  const c = await getCatalog()

  const latest = latestRelease(c)
  // Every upcoming release in the catalogue. Slicing this to four hid
  // DKR0391; anything still missing is missing from the data, not the page.
  const upcoming = upcomingReleases(c)
  const es = lang === 'es'
  const de = lang === 'de'
  const passOpen = kitchenPassOpen()
  const card = (r: (typeof upcoming)[number]) => ({
    ...toCard(c, r, lang),
    genres: r.genres.map((g) => ({ name: chipGenre(g), slug: slugify(g), href: `/${lang}/genres/${slugify(g)}` })),
  })
  const released = releasedReleases(c)
  const drops = [
    ...(latest && released.some((r) => r.id === latest.id) ? [latest] : []),
    ...released.filter((r) => r.id !== latest?.id),
  ].slice(0, 8)
  const crew = artistsWithCounts(c).slice(0, 24)
  const latestTracks = latest ? tracksFor(c, latest.id) : []
  const firstTrack = latestTracks.find((t) => t.sampleUrl) || latestTracks[0]
  const latestPreview = latest && firstTrack ? toPlayerTrack(c, firstTrack, latest, lang) : null
  const latestMeta = [latest?.genres[0], firstTrack?.bpm ? `${firstTrack.bpm} BPM` : null, firstTrack?.key]
    .filter(Boolean)
    .join(' · ')

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'RecordLabel',
        '@id': `${SITE.url}/#label`,
        name: SITE.name,
        alternateName: SITE.short,
        url: `${SITE.url}/${lang}`,
        logo: `${SITE.url}/logo.png`,
        description: d.meta.description,
        slogan: TAGLINE,
        foundingDate: '2023',
        founder: { '@type': 'Person', name: 'Jason', alternateName: 'Afghan Headspin' },
        genre: ['Breaks', 'Breakbeat', 'UK Garage', 'Bassline', 'Jungle', 'Drum and Bass', 'Electro', '140', 'Deep Dubstep'],
        email: SITE.contactEmail || undefined,
        address: { '@type': 'PostalAddress', addressLocality: 'London', addressCountry: 'GB' },
        sameAs: [
          LINKS.beatport,
          LINKS.bandcamp,
          LINKS.instagram,
          LINKS.tiktok,
          LINKS.youtube,
          LINKS.facebook,
          LINKS.soundcloud,
          LINKS.twitch,
        ].filter(Boolean),
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE.url}/#website`,
        name: SITE.name,
        url: `${SITE.url}/${lang}`,
        inLanguage: lang,
        publisher: { '@id': `${SITE.url}/#label` },
      },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HeroDrop lang={lang} d={d} release={latest} artists={latest ? artistsByIds(c, latest.artistIds) : []} preview={latestPreview} meta={latestMeta || undefined} />
      <section className="pad dkrb-home-strip">
        <div>
          <p className="lead">{d.meta.description}</p>
          <p>{d.pass.releasesInCatalogue(c.releases.length)}</p>
        </div>
        <p className="dkrb-head-links">
          <Link className="btn ghost" href={`/${lang}/search`}>
            {de ? 'Den ganzen Katalog durchsuchen' : es ? 'Buscar en todo el catálogo' : 'Search the whole catalogue'}
          </Link>
          <Link
            className="btn ghost"
            href={`/${lang}/kitchen-pass`}
            data-dkr-event="kitchen_pass_click"
            data-dkr-placement="home_strip"
            data-dkr-platform="bandcamp"
            data-dkr-window={passOpen ? 'open' : 'closed'}
          >
            {passOpen ? d.pass.title : `${d.pass.title} · ${d.pass.closedShort}`}
          </Link>
        </p>
      </section>

      <Marquee items={GENRE_MARQUEE} />


      {upcoming.length > 0 && (
        <section id="coming-soon">
          <div className="pad-top section-head">
            <h2 className="big">{d.home.upcomingTitle}</h2>
            <Link href={`/${lang}/releases#coming-soon`}>
              {de ? `Alle kommenden Releases (${upcoming.length})` : es ? `Todos los próximos (${upcoming.length})` : `All coming soon (${upcoming.length})`}
            </Link>
          </div>
          <div className="drops">
            {upcoming.map((r) => (
              <ReleaseCard
                key={r.id}
                r={card(r)}
                href={`/${lang}/releases/${r.slug}`}
                upcomingLabel={d.releases.upcoming}
                playLabel={d.release.play}
                placement="home_upcoming"
              />
            ))}
          </div>
        </section>
      )}

      <section id="drops">
        <div className="pad-top section-head">
          <h2 className="big">{d.home.dropsTitle}</h2>
          <Link href={`/${lang}/releases`}>{d.home.allDrops}</Link>
        </div>
        <div className="drops">
          {drops.map((r) => (
            <ReleaseCard
              key={r.id}
              r={card(r)}
              href={`/${lang}/releases/${r.slug}`}
              upcomingLabel={d.releases.upcoming}
              playLabel={d.release.play}
              placement="home_latest"
            />
          ))}
        </div>
      </section>

      <KitchenPass d={d} />

      <section className="pad">
        <div className="section-head">
          <h2 className="big">{d.genres.indexTitle}</h2>
          <Link href={`/${lang}/genres`}>{d.releases.allGenres}</Link>
        </div>
        <div className="tags">
          {genres(c).slice(0, 10).map((g) => (
            <Link key={g.slug} href={`/${lang}/genres/${g.slug}`}>{g.name}</Link>
          ))}
        </div>
      </section>

      <section className="flick-teaser">
        <div>
          <h2 className="big">{d.nav.flickBook}</h2>
          <p className="lead">{d.home.flickTeaser}</p>
          <p style={{ marginTop: '1.2rem' }}>
            <Link className="btn" href={`/${lang}/flick-book`}>
              {d.home.flickCta}
            </Link>
          </p>
        </div>
        <div className="flick-teaser-covers" aria-hidden="true">
          {drops.slice(0, 5).map((r) => {
            const art = artworkAt(r.artwork, 250)
            return art ? <img key={r.id} src={art} alt="" width={250} height={250} loading="lazy" /> : null
          })}
        </div>
      </section>

      <Channels d={d} />

      <section id="shop">
        <div className="pad-top section-head">
          <h2 className="big">{d.home.shopTitle}</h2>
          <Link href={`/${lang}/shop`}>{d.nav.shop}</Link>
        </div>
        <ShopGrid d={d} />
      </section>

      <section id="crew" className="pad">
        <div className="section-head">
          <h2 className="big">{d.home.crewTitle}</h2>
          <Link href={`/${lang}/artists`}>{d.home.allArtists}</Link>
        </div>
        <p className="crew">
          {crew.map((a) => (
            <Link key={a.id} className={a.roster ? 'boss' : undefined} href={`/${lang}/artists/${a.slug}`}>
              {a.name}
            </Link>
          ))}
        </p>
      </section>

      <section className="mani" id="label">
        <div>
          <p className="quote">{d.home.quote}</p>
        </div>
        <div>
          <p>{d.home.about1}</p>
          <p>{d.home.about2}</p>
          <div className="tags">
            {d.home.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <p style={{ marginTop: '1.5rem' }}>
            <Link className="btn ghost" href={`/${lang}/about`}>
              {d.nav.about}
            </Link>
          </p>
        </div>
      </section>
      <DemoCta d={d} />
    </>
  )
}
