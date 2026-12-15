import Link from 'next/link'
import type { Lang } from '@/i18n/config'
import Artwork from './Artwork'
import CardPlay from './CardPlay'
import type { PlayerTrack } from './Player'

export interface ReleaseCardData {
  slug: string
  title: string
  catalog: string | null
  artwork: string | null
  artists: string
  /** Each name links to its artist page. Empty for "Various Artists". */
  artistLinks: { name: string; slug: string }[]
  genre: string
  /** Internal genre page. Omit when `genre` is a stand-in label (upcoming date). */
  genreHref?: string
  /** Used to join artist names ("y" / "und" / "&"). */
  lang: Lang
  /** Formatted release date, e.g. "30 Sept 2026". */
  date: string
  /** ISO date (YYYY-MM-DD) for the <time> element. */
  dateIso: string
  upcoming: boolean
  /** First Beatport preview of the release (null if none). */
  preview?: PlayerTrack | null
  /** Date-aware primary buy, verified catalogue link only. */
  buy?: { href: string; label: string; platform?: string } | null
  /** Every genre the release belongs to (chip names). When present these
   * replace the single primary genre, so multi-genre membership never
   * looks like a wrong filter result. Optional: callers that only have
   * toCard() data keep the primary genre. */
  genres?: { name: string; slug: string; href?: string }[]
}

/** Platform slug for analytics when the caller did not name one. Read from
 * the verified href itself, never guessed into a link. */
function buyPlatform(buy: { href: string; platform?: string }): string {
  if (buy.platform) return buy.platform.toLowerCase()
  if (buy.href.includes('bandcamp.com')) return 'bandcamp'
  if (buy.href.includes('beatport.com')) return 'beatport'
  return 'other'
}

/**
 * Card from proposal 05 ("drop"): cover, catalogue/date row, title and artists.
 * The whole card links to the release; the round button on the cover plays the preview in place.
 */
export default function ReleaseCard({
  r,
  href,
  upcomingLabel,
  playLabel,
  placement = 'release_card',
  matchedGenreSlug,
}: {
  r: ReleaseCardData
  href: string
  upcomingLabel: string
  playLabel?: string
  /** Analytics placement, e.g. home_upcoming, releases_explorer. */
  placement?: string
  /** Genre filter currently applied, highlighted in the genre list. */
  matchedGenreSlug?: string
}) {
  // Callers pass the dictionary label; this only covers a caller that does not.
  const play = playLabel ?? (r.lang === 'de' ? 'Abspielen' : 'Play')
  return (
    <article className="drop">
      <Link className="drop-link" href={href} aria-label={`${r.title}, ${r.artists}`} />
      <div className="drop-art">
        <Artwork src={r.artwork} title={r.title} size={500} badge={r.upcoming ? upcomingLabel : undefined} />
        {r.preview ? <CardPlay track={r.preview} label={play} /> : null}
      </div>
      <div className="row">
        {r.upcoming ? <span className="pre">{upcomingLabel}</span> : null}
        {r.catalog ? <span>{r.catalog}</span> : <span />}
        {r.genres && r.genres.length > 0 ? (
          <span className="genre dkrb-card-genres">
            {r.genres.map((g, i) => (
              <span key={g.slug} className={g.slug === matchedGenreSlug ? 'dkrb-matched' : undefined}>
                {i > 0 ? ' · ' : null}
                {g.href ? <Link href={g.href}>{g.name}</Link> : g.name}
              </span>
            ))}
          </span>
        ) : r.genre ? (
          <span className="genre">{r.genreHref ? <Link href={r.genreHref}>{r.genre}</Link> : r.genre}</span>
        ) : null}
        <time dateTime={r.dateIso}>{r.date}</time>
      </div>
      <div>
        <p className="t">
          <Link href={href}>{r.title}</Link>
        </p>
        <h3>
          {r.artistLinks.length > 0
            ? r.artistLinks.map((a, i) => (
                <span key={`${a.slug}-${i}`}>
                  {i > 0 ? (i === r.artistLinks.length - 1 ? (r.lang === 'es' ? ' y ' : r.lang === 'de' ? ' und ' : ' & ') : ', ') : null}
                  <Link href={`/${r.lang}/artists/${a.slug}`}>{a.name}</Link>
                </span>
              ))
            : r.artists}
        </h3>
        {r.buy ? (
          <p className="drop-buy">
            <a
              className="btn"
              href={r.buy.href}
              target="_blank"
              rel="noopener noreferrer"
              data-dkr-event="buy_click"
              data-dkr-placement={placement}
              data-dkr-platform={buyPlatform(r.buy)}
              data-dkr-catalogue={r.catalog || undefined}
              data-dkr-release={r.slug}
            >
              {r.buy.label}
            </a>
          </p>
        ) : null}
      </div>
    </article>
  )
}
