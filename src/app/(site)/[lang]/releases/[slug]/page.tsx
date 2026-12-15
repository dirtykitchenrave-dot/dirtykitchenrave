import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Artwork from '@/components/Artwork'
import PlayButton from '@/components/PlayButton'
import ReleaseCard from '@/components/ReleaseCard'
import TrackList, { type TrackRow } from '@/components/TrackList'
import { isLang } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import {
  artistNames,
  artistsByIds,
  findRelease,
  getCatalog,
  releasesByArtist,
  sortedReleases,
  tracksFor,
} from '@/lib/catalog'
import { kitchenPassOpen, primaryBuy } from '@/lib/funnel'
import { artworkAt, catalogNumber, formatDate, isUpcoming, joinNames, slugify } from '@/lib/format'
import { SITE } from '@/lib/site'
import { breadcrumbJsonLd, chipGenre, pageMeta, toCard, toPlayerTrack, toTrackRow, trackListLabels } from '@/lib/view'
import '@/app/free-fixes-b.css'

export const revalidate = 3600

type Props = { params: Promise<{ lang: string; slug: string }> }

export async function generateStaticParams() {
  const c = await getCatalog()
  return c.releases.map((r) => ({ slug: r.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params
  if (!isLang(lang)) return {}
  const c = await getCatalog()
  const r = findRelease(c, slug)
  if (!r) return {}
  const d = getDictionary(lang)
  const by = joinNames(artistNames(c, r, lang), lang)
  const title = `${r.title} – ${by}${r.catalog ? ` [${r.catalog}]` : ''}`
  const kind = d.releases.types[r.type]
  const when = formatDate(r.releaseDate, lang, 'long')
  const genre = r.genres[0]
  const description =
    lang === 'de'
      ? `${r.title} von ${by}. ${kind}${r.catalog ? ` ${r.catalog}` : ''} auf Dirty Kitchen Rave${genre ? `, ${genre}` : ''}. Veröffentlichung: ${when}. Preview und Kauf-Links.`
      : lang === 'es'
        ? `${r.title} de ${by}. ${kind}${r.catalog ? ` ${r.catalog}` : ''} en Dirty Kitchen Rave${genre ? `, ${genre}` : ''}. Sale el ${when}. Preview y compra.`
      : `${r.title} by ${by}. ${kind}${r.catalog ? ` ${r.catalog}` : ''} on Dirty Kitchen Rave${genre ? `, ${genre}` : ''}. Out ${when}. Preview and buy links.`
  const image = artworkAt(r.artwork, 1000)
  return pageMeta(lang, `/releases/${r.slug}`, title, description, {
    type: 'music.album',
    images: image ? [{ url: image, width: 1000, height: 1000, alt: `${r.title} – ${by}` }] : undefined,
  })
}

export default async function ReleasePage({ params }: Props) {
  const { lang, slug } = await params
  if (!isLang(lang)) notFound()
  const d = getDictionary(lang)
  const c = await getCatalog()
  const r = findRelease(c, slug)
  if (!r) notFound()

  const artists = artistsByIds(c, r.artistIds)
  const remixers = artistsByIds(c, r.remixerIds)
  const tracks = tracksFor(c, r.id)
  const upcoming = isUpcoming(r)
  const nameOf = (ids: number[]) => joinNames(artistsByIds(c, ids).map((a) => a.name), lang)

  const rows: TrackRow[] = tracks.map((t) => toTrackRow(c, t, r, lang))

  const more = artists[0]
    ? releasesByArtist(c, artists[0].id)
        .filter((x) => x.id !== r.id)
        .slice(0, 4)
    : []

  // Routes onward for every release, including the compilations with no main
  // artist: same series first, then shared genres (most shared, primary
  // genre weighted, newest first). Catalogue facts only, nothing invented.
  const card = (x: typeof r) => ({
    ...toCard(c, x, lang),
    genres: x.genres.map((g) => ({ name: chipGenre(g), slug: slugify(g), href: `/${lang}/genres/${slugify(g)}` })),
  })
  const seriesReleases = r.series
    ? sortedReleases(c).filter((x) => x.series === r.series && x.id !== r.id)
    : []
  const shownIds = new Set([r.id, ...more.map((x) => x.id), ...seriesReleases.slice(0, 4).map((x) => x.id)])
  const related = sortedReleases(c)
    .filter((x) => !shownIds.has(x.id))
    .map((x) => ({
      x,
      score:
        x.genres.filter((g) => r.genres.includes(g)).length +
        (r.genres[0] && x.genres[0] === r.genres[0] ? 1 : 0),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((x) => x.x)
  const passOpen = kitchenPassOpen()
  const es = lang === 'es'
  const de = lang === 'de'
  // Notes have no German text yet, so German pages fall back to the English note.
  const note = r.note?.[lang] || (de ? r.note?.en : undefined)

  const onlyTrack = tracks.length === 1 ? tracks[0] : undefined
  const primary = primaryBuy(r)
  const firstPreview = tracks.find((t) => t.sampleUrl)
  const preview = firstPreview ? toPlayerTrack(c, firstPreview, r, lang) : null
  // Verified links only: primary first, then the other store and direct streaming.
  const buy = [
    primary
      ? {
          label: primary.platform === 'Bandcamp' ? d.release.buyBandcamp : d.release.buy,
          href: primary.href,
          platform: primary.platform.toLowerCase(),
          event: 'buy_click',
          main: true,
        }
      : null,
    primary?.platform === 'Bandcamp' && r.links.beatport
      ? { label: d.release.buy, href: r.links.beatport, platform: 'beatport', event: 'buy_click' }
      : null,
    r.links.spotify || onlyTrack?.spotifyUrl
      ? { label: d.release.listenSpotify, href: r.links.spotify || onlyTrack?.spotifyUrl, platform: 'spotify', event: 'outbound_click' }
      : null,
    r.links.apple ? { label: 'Apple Music', href: r.links.apple, platform: 'apple', event: 'outbound_click' } : null,
    r.links.soundcloud
      ? { label: 'SoundCloud', href: r.links.soundcloud, platform: 'soundcloud', event: 'outbound_click' }
      : null,
    r.links.tidal || onlyTrack?.tidalUrl
      ? { label: d.release.buyTidal, href: r.links.tidal || onlyTrack?.tidalUrl, platform: 'tidal', event: 'buy_click' }
      : null,
  ].filter(
    (b): b is { label: string; href: string; platform: string; event: string; main?: boolean } => Boolean(b?.href),
  )

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MusicAlbum',
        name: r.title,
        url: `${SITE.url}/${lang}/releases/${r.slug}`,
        image: artworkAt(r.artwork, 1000) || undefined,
        datePublished: r.releaseDate,
        genre: r.genres,
        inLanguage: lang,
        catalogNumber: r.catalog || undefined,
        recordLabel: { '@type': 'Organization', name: SITE.name, url: `${SITE.url}/${lang}` },
        byArtist: artists.map((a) => ({ '@type': 'MusicGroup', name: a.name, url: `${SITE.url}/${lang}/artists/${a.slug}` })),
        numTracks: tracks.length || undefined,
        track: tracks.map((t) => ({
          '@type': 'MusicRecording',
          name: t.mix ? `${t.title} (${t.mix})` : t.title,
          isrcCode: t.isrc || undefined,
          url: t.beatportUrl || undefined,
        })),
      },
      breadcrumbJsonLd(lang, [
        { name: SITE.name, path: '' },
        { name: d.releases.title, path: '/releases' },
        { name: r.title, path: `/releases/${r.slug}` },
      ]),
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="rel-hero">
        <div className="cover">
          <Artwork src={r.artwork} title={r.title} size={1000} eager badge={upcoming ? d.release.preorder : undefined} />
        </div>
        <div className="info">
          <div className="cat">{catalogNumber(r.catalog)}</div>
          <div>
            <h1>{r.title}</h1>
            <p className="by">
              {artists.length
                ? artists.map((a, i) => (
                    <span key={a.id}>
                      {i > 0 && (i === artists.length - 1 ? (de ? ' und ' : lang === 'es' ? ' y ' : ' & ') : ', ')}
                      <Link href={`/${lang}/artists/${a.slug}`}>{a.name}</Link>
                    </span>
                  ))
                : de
                  ? 'Verschiedene Artists'
                  : 'Various Artists'}
            </p>
          </div>
          <div className="btns" style={{ marginTop: '1rem' }}>
            {preview ? <PlayButton track={preview} playLabel={d.release.play} pauseLabel={d.release.pause} /> : null}
            {buy.map((b) => (
              <a
                key={b.label}
                className={`btn${b.main ? '' : ' ghost'}`}
                href={b.href}
                target="_blank"
                rel="noopener noreferrer"
                data-dkr-event={b.event}
                data-dkr-placement="release_page"
                data-dkr-platform={b.platform}
                data-dkr-catalogue={r.catalog || undefined}
                data-dkr-release={r.slug}
              >
                {b.label}
              </a>
            ))}
          </div>
          {/* Decision placement, next to Buy. Truthful about scope: the Pass
              is for new releases, the back catalogue is not included, and a
              closed window gets no buy call to action. */}
          <aside className="dkrb-pass-decision">
            <p>
              <strong>{d.pass.title}.</strong>{' '}
              {passOpen
                ? de
                  ? '£10 im Monat für jedes neue DKR-Release auf Bandcamp. Der Backkatalog ist nicht enthalten.'
                  : es
                    ? '10 £ al mes por todos los lanzamientos nuevos de DKR en Bandcamp. El catálogo anterior no está incluido.'
                    : '£10 a month for every new DKR release on Bandcamp. The back catalogue is not included.'
                : d.pass.closedText}
            </p>
            <Link
              className="btn ghost"
              href={`/${lang}/kitchen-pass`}
              data-dkr-event="kitchen_pass_click"
              data-dkr-placement="release_page"
              data-dkr-platform="bandcamp"
              data-dkr-catalogue={r.catalog || undefined}
              data-dkr-release={r.slug}
              data-dkr-window={passOpen ? 'open' : 'closed'}
            >
              {passOpen
                ? de
                  ? 'The Kitchen Pass ansehen'
                  : es
                    ? 'Ver The Kitchen Pass'
                    : 'See The Kitchen Pass'
                : de
                  ? 'Wann er wieder öffnet'
                  : es
                    ? 'Cuándo reabre'
                    : 'When it reopens'}
            </Link>
          </aside>
          <dl className="spec">
            {r.catalog && (
              <div>
                <dt>{d.release.catalog}</dt>
                <dd>{r.catalog}</dd>
              </div>
            )}
            <div>
              <dt>{d.release.date}</dt>
              <dd>{formatDate(r.releaseDate, lang)}</dd>
            </div>
            {r.genres.length > 0 && (
              <div>
                <dt>{d.release.genre}</dt>
                <dd>
                  {r.genres.map((g, i) => (
                    <span key={g}>
                      {i > 0 && ' · '}
                      <Link href={`/${lang}/genres/${slugify(g)}`}>{g}</Link>
                    </span>
                  ))}
                </dd>
              </div>
            )}
            {r.series && (
              <div>
                <dt>{de ? 'Serie' : es ? 'Serie' : 'Series'}</dt>
                <dd>
                  <Link href={`/${lang}/releases?q=${encodeURIComponent(r.series)}`}>{r.series}</Link>
                </dd>
              </div>
            )}
            <div>
              <dt>{d.release.format}</dt>
              <dd>{d.releases.types[r.type]}</dd>
            </div>
            {tracks.length > 0 && (
              <div>
                <dt>{d.release.tracks}</dt>
                <dd>{tracks.length}</dd>
              </div>
            )}
          </dl>
          {note && <p className="note">{note}</p>}
          {remixers.length > 0 && (
            <p>
              <strong>{d.release.remixers}: </strong>
              {remixers.map((a, i) => (
                <span key={a.id}>
                  {i > 0 && ', '}
                  <Link href={`/${lang}/artists/${a.slug}`}>{a.name}</Link>
                </span>
              ))}
            </p>
          )}
        </div>
      </section>

      <section className="pad" id="tracklist">
        <h2 className="big">{d.release.tracklist}</h2>
        {rows.length ? (
          <TrackList
            tracks={rows}
            queueKey={`release:${r.id}`}
            sharePath={`/${lang}/releases/${r.slug}`}
            videoKicker={[r.catalog, r.genres[0]].filter(Boolean).join(' · ') || r.title}
            lang={lang}
            labels={trackListLabels(d, rows.length)}
          />
        ) : (
          <p className="lead">{d.release.noTracks}</p>
        )}
      </section>

      {more.length > 0 && artists[0] && (
        <section>
          <div className="pad-top section-head">
            <h2 className="big">
              {d.release.moreFrom}{' '}
              <Link href={`/${lang}/artists/${artists[0].slug}`}>{artists[0].name}</Link>
            </h2>
          </div>
          <div className="drops">
            {more.map((x) => (
              <ReleaseCard
                key={x.id}
                r={card(x)}
                href={`/${lang}/releases/${x.slug}`}
                upcomingLabel={d.releases.upcoming}
                playLabel={d.release.play}
                placement="release_more_from_artist"
              />
            ))}
          </div>
        </section>
      )}
      {seriesReleases.length > 0 && r.series && (
        <section>
          <div className="pad-top section-head">
            <h2 className="big">{r.series}</h2>
            <Link href={`/${lang}/releases?q=${encodeURIComponent(r.series)}`}>
              {de ? `Die ganze Serie (${seriesReleases.length + 1})` : es ? `Toda la serie (${seriesReleases.length + 1})` : `The whole series (${seriesReleases.length + 1})`}
            </Link>
          </div>
          <div className="drops">
            {seriesReleases.slice(0, 4).map((x) => (
              <ReleaseCard
                key={x.id}
                r={card(x)}
                href={`/${lang}/releases/${x.slug}`}
                upcomingLabel={d.releases.upcoming}
                playLabel={d.release.play}
                placement="release_series"
              />
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section>
          <div className="pad-top section-head">
            <h2 className="big">{de ? 'Ähnliche Releases' : es ? 'También te puede gustar' : 'More like this'}</h2>
            {r.genres[0] && (
              <Link href={`/${lang}/genres/${slugify(r.genres[0])}`}>{chipGenre(r.genres[0])}</Link>
            )}
          </div>
          <div className="drops">
            {related.map((x) => (
              <ReleaseCard
                key={x.id}
                r={card(x)}
                href={`/${lang}/releases/${x.slug}`}
                upcomingLabel={d.releases.upcoming}
                playLabel={d.release.play}
                placement="release_related_genre"
                matchedGenreSlug={r.genres[0] ? slugify(r.genres[0]) : undefined}
              />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
