import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Artwork from '@/components/Artwork'
import ReleaseCard from '@/components/ReleaseCard'
import { isLang } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { findArtist, getCatalog, releasesByArtist, remixesByArtist, tracksByArtist } from '@/lib/catalog'
import { LABEL_MANAGER_SLUG, SITE, optimalBreaksArtistUrl } from '@/lib/site'
import TrackList from '@/components/TrackList'
import { primaryBuy } from '@/lib/funnel'
import { artworkAt, formatDate, isUpcoming, slugify } from '@/lib/format'
import { breadcrumbJsonLd, chipGenre, pageMeta, toCard, toTrackRow, trackListLabels } from '@/lib/view'
import '@/app/free-fixes-b.css'

export const revalidate = 3600

type Props = { params: Promise<{ lang: string; slug: string }> }

export async function generateStaticParams() {
  const c = await getCatalog()
  return c.artists.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params
  if (!isLang(lang)) return {}
  const c = await getCatalog()
  const a = findArtist(c, slug)
  if (!a) return {}
  const rels = releasesByArtist(c, a.id)
  const n = rels.length
  const genre = rels.find((r) => r.genres[0])?.genres[0]
  const description =
    a.bio?.[lang] ||
    (lang === 'de' ? a.bio?.en : undefined) ||
    (lang === 'de'
      ? `${a.name} auf Dirty Kitchen Rave${n ? `: ${n} ${n === 1 ? 'Veröffentlichung' : 'Veröffentlichungen'}` : ''}${genre ? `, ${genre}` : ''}. Previews und Tracklists vom Londoner Bass-Label.`
      : lang === 'es'
      ? `${a.name} en Dirty Kitchen Rave${n ? `: ${n} ${n === 1 ? 'lanzamiento' : 'lanzamientos'}` : ''}${genre ? `, ${genre}` : ''}. Previews y tracklists del sello de bass de Londres.`
      : `${a.name} on Dirty Kitchen Rave${n ? `: ${n} ${n === 1 ? 'release' : 'releases'}` : ''}${genre ? `, ${genre}` : ''}. Previews and tracklists from the London bass label.`)
  const image = artworkAt(a.image, 1000)
  return pageMeta(lang, `/artists/${a.slug}`, a.name, description, {
    type: 'profile',
    images: image ? [{ url: image, width: 1000, height: 1000, alt: a.name }] : undefined,
  })
}

export default async function ArtistPage({ params }: Props) {
  const { lang, slug } = await params
  if (!isLang(lang)) notFound()
  const d = getDictionary(lang)
  const c = await getCatalog()
  const a = findArtist(c, slug)
  if (!a) notFound()

  const releases = releasesByArtist(c, a.id)
  const remixes = remixesByArtist(c, a.id)
  const rows = tracksByArtist(c, a.id).map(({ track, release }, i) => ({
    ...toTrackRow(c, track, release, lang, true),
    position: i + 1,
  }))
  const bioHref = optimalBreaksArtistUrl(a.slug, lang)
  const links = [
    { label: 'Beatport', href: a.links.beatport, platform: 'beatport' },
    { label: d.artists.bioLink, href: bioHref, platform: 'optimal-breaks' },
    { label: 'Bandcamp', href: a.links.bandcamp, platform: 'bandcamp' },
    { label: 'Spotify', href: a.links.spotify, platform: 'spotify' },
    { label: 'SoundCloud', href: a.links.soundcloud, platform: 'soundcloud' },
    { label: 'Instagram', href: a.links.instagram, platform: 'instagram' },
  ].filter((l) => l.href)

  const es = lang === 'es'
  const de = lang === 'de'
  // Bios have no German text yet, so German pages fall back to the English bio.
  const bio = a.bio?.[lang] || (de ? a.bio?.en : undefined)
  const card = (x: (typeof releases)[number]) => ({
    ...toCard(c, x, lang),
    genres: x.genres.map((g) => ({ name: chipGenre(g), slug: slugify(g), href: `/${lang}/genres/${slugify(g)}` })),
  })
  // Latest release and its Buy high on the page, plus the genres this
  // artist actually releases in. Derived from credits; no invented bio,
  // country or socials.
  const latest = releases[0] || remixes[0]
  const latestBuy = latest ? primaryBuy(latest) : null
  const latestCover = latest ? artworkAt(latest.artwork, 250) : null
  const genreCounts = new Map<string, { slug: string; name: string; count: number }>()
  for (const r of [...releases, ...remixes]) {
    for (const g of r.genres) {
      const slug = slugify(g)
      const cur = genreCounts.get(slug) || { slug, name: chipGenre(g), count: 0 }
      cur.count++
      genreCounts.set(slug, cur)
    }
  }
  const artistGenres = [...genreCounts.values()].sort((x, y) => y.count - x.count || x.name.localeCompare(y.name))

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MusicGroup',
        name: a.name,
        url: `${SITE.url}/${lang}/artists/${a.slug}`,
        image: artworkAt(a.image, 1000) || undefined,
        description: bio || undefined,
        sameAs: links.map((l) => l.href).filter(Boolean),
      },
      breadcrumbJsonLd(lang, [
        { name: SITE.name, path: '' },
        { name: d.artists.title, path: '/artists' },
        { name: a.name, path: `/artists/${a.slug}` },
      ]),
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="artist-hero">
        <div className="l">
          <span className="kicker" style={{ fontWeight: 800, textTransform: 'uppercase' }}>
            {a.slug === LABEL_MANAGER_SLUG ? `${d.artists.labelManager}, ` : ''}
            {d.artists.releasesCount(releases.length)}
          </span>
          <h1>{a.name}</h1>
          {/* A real bio or the Optimal Breaks route only: no placeholder
              biography as the lead of the page. */}
          {(bio || bioHref) && (
            <p className="lead">{bio || d.artists.bioElsewhere}</p>
          )}
          {(artistGenres.length > 0 || links.length > 0) && (
            <div className="artist-tags">
              {artistGenres.length > 0 && (
                <div className="tags" aria-label={d.release.genre}>
                  {artistGenres.slice(0, 6).map((g) => (
                    <Link key={g.slug} href={`/${lang}/genres/${g.slug}`}>
                      {g.name}
                    </Link>
                  ))}
                </div>
              )}
              {links.length > 0 && (
                <div className="tags out" aria-label={d.artists.links}>
                  {links.map((l) => (
                    <a
                      key={l.label}
                      href={l.href!}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-dkr-event="outbound_click"
                      data-dkr-placement="artist_page"
                      data-dkr-platform={l.platform}
                    >
                      {l.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="r">
          {/* The photo leads. The latest release is its plinth: cover, title
              and Buy under the artist, not a panel above their own genres. */}
          <div className="artist-plate">
            <Artwork src={a.image} title={a.name} size={800} eager />
            {latest && (
              <aside className={latestCover ? 'artist-latest' : 'artist-latest no-cover'}>
                {latestCover ? (
                  <Link className="artist-latest-cover" href={`/${lang}/releases/${latest.slug}`} tabIndex={-1} aria-hidden="true">
                    <img src={latestCover} alt="" width={250} height={250} loading="lazy" />
                  </Link>
                ) : null}
                <div className="artist-latest-meta">
                  <span className="artist-latest-kicker">
                    {isUpcoming(latest) ? (de ? 'Demnächst' : es ? 'Próximamente' : 'Coming soon') : de ? 'Neuestes Release' : es ? 'Último lanzamiento' : 'Latest release'}
                  </span>
                  <Link className="artist-latest-title" href={`/${lang}/releases/${latest.slug}`}>
                    {latest.title}
                  </Link>
                  <span className="artist-latest-date">
                    {latest.catalog ? `${latest.catalog} · ` : ''}
                    {formatDate(latest.releaseDate, lang)}
                  </span>
                  {latestBuy && (
                    <a
                      className="btn"
                      href={latestBuy.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-dkr-event="buy_click"
                      data-dkr-placement="artist_latest"
                      data-dkr-platform={latestBuy.platform.toLowerCase()}
                      data-dkr-catalogue={latest.catalog || undefined}
                      data-dkr-release={latest.slug}
                    >
                      {latestBuy.platform === 'Bandcamp' ? d.release.buyBandcamp : d.release.buy}
                    </a>
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>

      {rows.length > 0 && (
        <section className="pad" id="listen">
          <h2 className="big">{d.artists.tracksTitle}</h2>
          <TrackList
            tracks={rows}
            queueKey={`artist:${a.id}`}
            sharePath={`/${lang}/artists/${a.slug}`}
            showArtwork
            lang={lang}
            labels={trackListLabels(d, rows.length)}
          />
        </section>
      )}

      {releases.length > 0 && (
        <section>
          <div className="pad-top">
            <h2 className="big">{d.artists.releasesOn}</h2>
          </div>
          <div className="drops">
            {releases.map((r) => (
              <ReleaseCard key={r.id} r={card(r)} href={`/${lang}/releases/${r.slug}`} upcomingLabel={d.releases.upcoming} playLabel={d.release.play} placement="artist_releases" />
            ))}
          </div>
        </section>
      )}

      {remixes.length > 0 && (
        <section>
          <div className="pad-top">
            <h2 className="big">{d.artists.remixesOn}</h2>
          </div>
          <div className="drops">
            {remixes.map((r) => (
              <ReleaseCard key={r.id} r={card(r)} href={`/${lang}/releases/${r.slug}`} upcomingLabel={d.releases.upcoming} playLabel={d.release.play} placement="artist_remixes" />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
