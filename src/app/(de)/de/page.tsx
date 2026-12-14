import Link from 'next/link'
import ReleaseCard from '@/components/ReleaseCard'
import { findArtist, findReleaseByCatalog, genres, getCatalog, releasedReleases, releasesByArtist } from '@/lib/catalog'
import { isUpcoming, slugify, todayIso } from '@/lib/format'
import { kitchenPassOpen, primaryBuy } from '@/lib/funnel'
import { LINKS } from '@/lib/site'
import type { Catalog, Release } from '@/lib/types'
import { chipGenre, toCard } from '@/lib/view'

export const revalidate = 3600

function germanDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, d)))
}

/**
 * Catalogue card with German date and buy label. Artist, genre and release
 * routes stay in the English catalogue, which the page states plainly.
 * Buy links come only from primaryBuy: Beatport in the two-week exclusive,
 * a verified Bandcamp link from day 15, never a guessed URL.
 */
function germanCard(c: Catalog, r: Release) {
  const buy = primaryBuy(r)
  return {
    ...toCard(c, r, 'en'),
    date: germanDate(r.releaseDate),
    genres: r.genres.map((g) => ({ name: chipGenre(g), slug: slugify(g), href: `/en/genres/${slugify(g)}` })),
    buy: buy ? { href: buy.href, label: `Kaufen bei ${buy.platform}`, platform: buy.platform } : null,
  }
}

const LANES = [
  { label: 'Breaks', genre: 'Breaks / Breakbeat / UK Bass' },
  { label: 'Disco & House', genre: 'Nu Disco / Disco' },
  { label: 'UK Garage & Bassline', genre: 'UK Garage / Bassline' },
  { label: 'Drum & Bass', genre: 'Drum & Bass' },
  { label: '140', genre: '140 / Deep Dubstep / Grime' },
  { label: 'Electro', genre: 'Electro (Classic / Detroit / Modern)' },
  { label: 'Techno', genre: 'Techno (Peak Time / Driving)' },
]

export default async function GermanTestPage() {
  const c = await getCatalog()
  const today = todayIso()
  const passOpen = kitchenPassOpen(today)
  const released = releasedReleases(c)

  const noixArtist = findArtist(c, 'noix')
  const noix = findReleaseByCatalog(c, 'DKR0389') || (noixArtist ? releasesByArtist(c, noixArtist.id)[0] : null)
  // Evidence-led Kos lanes from the catalogue itself: disco/house, 140,
  // then the newer techno EP. Missing catalogue numbers simply drop out.
  const kos = ['DKR0344', 'DKR0355', 'DKR0377']
    .map((code) => findReleaseByCatalog(c, code))
    .filter((r): r is Release => Boolean(r))
  const latest = released.slice(0, 4)
  const catalogueGenres = new Map(genres(c).map((g) => [g.name, g]))
  const lanes = LANES.map((lane) => ({ ...lane, entry: catalogueGenres.get(lane.genre) })).filter((lane) => lane.entry)

  const channels = [
    { label: 'YouTube abonnieren', platform: 'youtube', href: LINKS.youtube },
    { label: 'SoundCloud folgen', platform: 'soundcloud', href: LINKS.soundcloud },
    { label: 'Instagram', platform: 'instagram', href: LINKS.instagram },
    { label: 'Beatport', platform: 'beatport', href: LINKS.beatport },
    { label: 'Bandcamp', platform: 'bandcamp', href: LINKS.bandcamp },
    { label: 'Spotify-Playlist', platform: 'spotify', href: LINKS.spotify },
  ].filter((channel) => channel.href)

  return (
    <>
      <section className="pad de-hero">
        <p className="de-kicker">Dirty Kitchen Rave · London</p>
        <h1 className="de-title">Breaks, Bass und Rave. Jetzt auch auf Deutsch.</h1>
        <p className="lead">
          Wir sind ein unabhängiges Label aus London für Breaks, Disco und House, UK Garage, Drum &amp; Bass, 140 und
          Electro. Diese Seite ist unser deutscher Test: direkt anhören, direkt kaufen, ohne Umwege.
        </p>
        <div className="btns de-hero-btns">
          <a className="btn" href="#anhoeren">
            Jetzt anhören
          </a>
          <a
            className="btn ghost"
            href="#kitchen-pass"
            data-dkr-event="kitchen_pass_click"
            data-dkr-placement="de_hero"
            data-dkr-platform="bandcamp"
            data-dkr-window={passOpen ? 'open' : 'closed'}
            data-dkr-language="de"
          >
            The Kitchen Pass
          </a>
          <Link className="btn ghost" href="/en/releases">
            Ganzer Katalog (Englisch)
          </Link>
        </div>
      </section>

      {noix ? (
        <section id="anhoeren">
          <div className="pad-top section-head">
            <h2 className="big">NOIX aus Stuttgart</h2>
            <Link href="/en/artists/noix">Artist-Seite (Englisch)</Link>
          </div>
          <div className="pad de-spotlight">
            <p className="lead">
              Maskierter Breakbeat-Producer aus Stuttgart. „{noix.title}“ ist sein Debüt auf Dirty Kitchen Rave
              {isUpcoming(noix) ? ` und erscheint am ${germanDate(noix.releaseDate)}` : ' und ist jetzt draußen'}.
              Stuttgart, hört mal rein.
            </p>
          </div>
          <div className="drops de-drops-one">
            <ReleaseCard
              r={germanCard(c, noix)}
              href={`/en/releases/${noix.slug}`}
              upcomingLabel="Demnächst"
              playLabel="Abspielen"
              placement="de_noix"
            />
          </div>
        </section>
      ) : null}

      {kos.length > 0 ? (
        <section>
          <div className="pad-top section-head">
            <h2 className="big">DJ Kos</h2>
            <Link href="/en/artists/dj-kos-us">Alle DJ-Kos-Releases</Link>
          </div>
          <div className="pad de-spotlight">
            <p className="lead">
              Disco und House, 140 und neuerdings auch Techno. Techno ist bei DKR noch ein junges Feld, also hört selbst,
              wohin die Reise geht.
            </p>
          </div>
          <div className="drops">
            {kos.map((r) => (
              <ReleaseCard
                key={r.id}
                r={germanCard(c, r)}
                href={`/en/releases/${r.slug}`}
                upcomingLabel="Demnächst"
                playLabel="Abspielen"
                placement="de_dj_kos"
              />
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <div className="pad-top section-head">
          <h2 className="big">Neu im Katalog</h2>
          <Link href="/en/releases">Alle Releases (Englisch)</Link>
        </div>
        <div className="drops">
          {latest.map((r) => (
            <ReleaseCard
              key={r.id}
              r={germanCard(c, r)}
              href={`/en/releases/${r.slug}`}
              upcomingLabel="Demnächst"
              playLabel="Abspielen"
              placement="de_latest"
            />
          ))}
        </div>
      </section>

      <section className="pad">
        <h2 className="big">Dein Sound</h2>
        <p className="lead">
          Breaks sind unser Zuhause, aber die Küche kann mehr. Die Genre-Seiten führen in den englischen Katalog, die
          Musik braucht keine Übersetzung.
        </p>
        <div className="tags">
          {lanes.map((lane) => (
            <Link
              key={lane.genre}
              href={`/en/genres/${lane.entry!.slug}`}
              data-dkr-event="nav_click"
              data-dkr-placement="de_genres"
              data-dkr-language="de"
            >
              {lane.label} ({lane.entry!.count})
            </Link>
          ))}
        </div>
      </section>

      <section className="pad" id="kitchen-pass">
        <h2 className="big">The Kitchen Pass</h2>
        {passOpen ? (
          <p className="lead">
            10 £ im Monat. Jedes neue Dirty-Kitchen-Rave-Release, direkt vom Label auf Bandcamp.
            {today <= '2026-12-24' ? ' Diese erste Runde schließt am 24. Dezember 2026.' : ''}
          </p>
        ) : (
          <p className="lead">
            The Kitchen Pass ist gerade für neue Abonnentinnen und Abonnenten geschlossen. Er öffnet wieder am 5.
            Februar 2027.
          </p>
        )}
        <p className="de-smallprint">
          Nur monatlich. Der Back-Katalog ist nicht enthalten, mit einer Ausnahme: das komplette Album „Universal
          Breaks Vol. 1“ ist dabei.
        </p>
        <div className="btns" style={{ marginTop: '1.2rem' }}>
          {passOpen ? (
            <a
              className="btn"
              href={LINKS.kitchenPass}
              target="_blank"
              rel="noopener noreferrer"
              data-dkr-event="kitchen_pass_subscribe_click"
              data-dkr-placement="de_kitchen_pass"
              data-dkr-platform="bandcamp"
              data-dkr-window="open"
              data-dkr-language="de"
            >
              Kitchen Pass holen
            </a>
          ) : null}
          <Link
            className={passOpen ? 'btn ghost' : 'btn'}
            href="/en/kitchen-pass"
            data-dkr-event="kitchen_pass_click"
            data-dkr-placement="de_kitchen_pass"
            data-dkr-platform="bandcamp"
            data-dkr-window={passOpen ? 'open' : 'closed'}
            data-dkr-language="de"
          >
            So funktioniert er (Englisch)
          </Link>
        </div>
      </section>

      <section className="pad">
        <h2 className="big">Bleib dran</h2>
        <p className="lead">Neue Tracks, Live-Sets und alles aus der Küche, direkt von uns.</p>
        <div className="btns" style={{ marginTop: '1.2rem' }}>
          {channels.map((channel) => (
            <a
              key={channel.platform}
              className="btn ghost"
              href={channel.href}
              target="_blank"
              rel="noopener noreferrer"
              data-dkr-event="channel_click"
              data-dkr-placement="de_channels"
              data-dkr-platform={channel.platform}
              data-dkr-language="de"
            >
              {channel.label}
            </a>
          ))}
        </div>
      </section>
    </>
  )
}
