'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import type { Lang } from '@/i18n/config'

/** Compact, public catalogue index built by the search page. Tracks point
 * at their release by slug instead of repeating its title and links; no
 * previews, ISRCs, UPCs or anything private travels to the client. */
export interface SearchRelease {
  slug: string
  title: string
  catalog: string | null
  artists: string
  date: string
  dateIso: string
  genres: string
  series: string | null
  artwork: string | null
  upcoming: boolean
  buy: { href: string; label: string; platform: string } | null
}
export interface SearchArtist {
  slug: string
  name: string
  meta: string
  genres: string
}
export interface SearchTrack {
  id: number
  title: string
  mix: string
  artists: string
  release: string
  bpm: number | null
  key: string | null
}

type Kind = 'all' | 'releases' | 'artists' | 'tracks'
const KINDS: Kind[] = ['all', 'releases', 'artists', 'tracks']
const LIMITS = { releases: 24, artists: 12, tracks: 24 }

function fold(s: string) {
  return s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

function emit(detail: Record<string, string>) {
  window.dispatchEvent(new CustomEvent('dkr:analytics', { detail }))
}

/** Every token must appear; an exact catalogue number or a title that
 * starts with the query outranks a passing mention. */
function matches(tokens: string[], haystack: string) {
  const hay = fold(haystack)
  return tokens.every((t) => hay.includes(t))
}
function rank(query: string, title: string, catalog?: string | null) {
  const q = fold(query.trim())
  if (catalog && fold(catalog) === q) return 3
  if (fold(title).startsWith(q)) return 2
  if (fold(title).includes(q)) return 1
  return 0
}

/**
 * One search over releases, artists and tracks. Shareable URL state
 * (?q=&type=), read once via useSearchParams — the page wraps this in
 * <Suspense> — and written with history.replaceState. The query text goes
 * in the visitor's own URL only, never to analytics.
 */
export default function GlobalSearch({
  lang,
  releases,
  artists,
  tracks,
}: {
  lang: Lang
  releases: SearchRelease[]
  artists: SearchArtist[]
  tracks: SearchTrack[]
}) {
  const es = lang === 'es'
  const params = useSearchParams()
  const [q, setQ] = useState(() => params.get('q') || '')
  const [kind, setKind] = useState<Kind>(() => {
    const v = params.get('type') as Kind | null
    return v && KINDS.includes(v) ? v : 'all'
  })

  useEffect(() => {
    const next = new URLSearchParams(window.location.search)
    if (q.trim()) next.set('q', q.trim())
    else next.delete('q')
    if (kind === 'all') next.delete('type')
    else next.set('type', kind)
    const qs = next.toString()
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`)
  }, [q, kind])

  const firstQuery = useRef(true)
  useEffect(() => {
    if (firstQuery.current) {
      firstQuery.current = false
      return
    }
    if (!q.trim()) return
    const t = setTimeout(() => emit({ event: 'search', placement: 'global_search', language: lang }), 600)
    return () => clearTimeout(t)
  }, [q, lang])

  const bySlug = useMemo(() => new Map(releases.map((r) => [r.slug, r])), [releases])
  const tokens = useMemo(() => fold(q.trim()).split(/\s+/).filter(Boolean), [q])

  const found = useMemo(() => {
    if (!tokens.length) return { releases: [], artists: [], tracks: [] }
    const rel = releases
      .filter((r) => matches(tokens, `${r.title} ${r.catalog || ''} ${r.artists} ${r.genres} ${r.series || ''}`))
      .sort((a, b) => rank(q, b.title, b.catalog) - rank(q, a.title, a.catalog))
    const art = artists
      .filter((a) => matches(tokens, `${a.name} ${a.genres}`))
      .sort((a, b) => rank(q, b.name) - rank(q, a.name))
    const trk = tracks
      .filter((t) => {
        const r = bySlug.get(t.release)
        return matches(tokens, `${t.title} ${t.mix} ${t.artists} ${r?.catalog || ''} ${r?.title || ''}`)
      })
      .sort((a, b) => rank(q, b.title) - rank(q, a.title))
    return { releases: rel, artists: art, tracks: trk }
  }, [tokens, q, releases, artists, tracks, bySlug])

  const t =
    lang === 'de'
      ? {
          label: 'Releases, Artists und Tracks suchen',
          placeholder: 'Titel, Artist, Katalognummer, Genre…',
          all: 'Alles',
          releases: 'Releases',
          artists: 'Artists',
          tracks: 'Tracks',
          upcoming: 'Demnächst',
          empty: 'Dazu gibt es keine Treffer. Versuch es mit einem Artist, einem Titel oder einer Katalognummer wie DKR0380.',
          showing: (n: number, total: number) => `${n} von ${total} angezeigt. Grenz die Suche ein, um den Rest zu sehen.`,
          results: (n: number) => `${n} ${n === 1 ? 'Ergebnis' : 'Ergebnisse'}`,
          browse: 'Oder stöber im Katalog:',
          comingSoon: 'Kommende Releases',
          genres: 'Genres',
          flick: 'Flick Book',
        }
      : es
        ? {
            label: 'Buscar lanzamientos, artistas y temas',
            placeholder: 'Título, artista, número de catálogo, género…',
            all: 'Todo',
            releases: 'Lanzamientos',
            artists: 'Artistas',
            tracks: 'Temas',
            upcoming: 'Próximamente',
            empty: 'Nada coincide con esa búsqueda. Prueba con un artista, un título o un número de catálogo como DKR0380.',
            showing: (n: number, total: number) => `Mostrando ${n} de ${total}. Afina la búsqueda para ver el resto.`,
            results: (n: number) => `${n} ${n === 1 ? 'resultado' : 'resultados'}`,
            browse: 'O explora el catálogo:',
            comingSoon: 'Próximos lanzamientos',
            genres: 'Géneros',
            flick: 'Flick book',
          }
        : {
            label: 'Search releases, artists and tracks',
            placeholder: 'Title, artist, catalogue number, genre…',
            all: 'All',
            releases: 'Releases',
            artists: 'Artists',
            tracks: 'Tracks',
            upcoming: 'Coming soon',
            empty: 'Nothing matches that search. Try an artist, a title or a catalogue number like DKR0380.',
            showing: (n: number, total: number) => `Showing ${n} of ${total}. Narrow the search to see the rest.`,
            results: (n: number) => `${n} ${n === 1 ? 'result' : 'results'}`,
            browse: 'Or browse the catalogue:',
            comingSoon: 'Coming soon',
            genres: 'Genres',
            flick: 'Flick book',
          }
  const tabs: { id: Kind; label: string; count: number }[] = [
    { id: 'all', label: t.all, count: found.releases.length + found.artists.length + found.tracks.length },
    { id: 'releases', label: t.releases, count: found.releases.length },
    { id: 'artists', label: t.artists, count: found.artists.length },
    { id: 'tracks', label: t.tracks, count: found.tracks.length },
  ]
  const total = tabs[0].count

  return (
    <>
      <div className="filters dkrb-filters">
        <div className="row1">
          <label className="sr-only" htmlFor="global-search">
            {t.label}
          </label>
          <input
            id="global-search"
            type="search"
            placeholder={t.placeholder}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            data-dkr-placement="global_search"
          />
          {tokens.length > 0 && (
            <span className="count" aria-live="polite">
              {t.results(total)}
            </span>
          )}
        </div>
        <div className="chips" role="group" aria-label={t.label}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              aria-pressed={kind === tab.id}
              onClick={() => {
                setKind(tab.id)
                emit({ event: 'filter_change', placement: 'global_search_type', language: lang })
              }}
              data-dkr-placement="global_search"
            >
              {tab.label}
              {tokens.length > 0 ? <span className="dkrb-chip-count"> {tab.count}</span> : null}
            </button>
          ))}
        </div>
      </div>

      {tokens.length === 0 ? (
        <section className="pad dkrb-search-browse">
          <p className="lead">{t.browse}</p>
          <p className="dkrb-head-links">
            <Link className="btn ghost" href={`/${lang}/releases`}>
              {t.releases}
            </Link>
            <Link className="btn ghost" href={`/${lang}/releases#coming-soon`}>
              {t.comingSoon}
            </Link>
            <Link className="btn ghost" href={`/${lang}/artists`}>
              {t.artists}
            </Link>
            <Link className="btn ghost" href={`/${lang}/genres`}>
              {t.genres}
            </Link>
            <Link className="btn ghost" href={`/${lang}/flick-book`}>
              {t.flick}
            </Link>
          </p>
        </section>
      ) : total === 0 ? (
        <div className="empty">
          <p>{t.empty}</p>
        </div>
      ) : (
        <>
          {(kind === 'all' || kind === 'releases') && found.releases.length > 0 && (
            <section className="dkrb-results" aria-labelledby="search-releases">
              <h2 id="search-releases" className="dkrb-results-title">
                {t.releases} <span>{found.releases.length}</span>
              </h2>
              <ul className="dkrb-coming-list">
                {found.releases.slice(0, LIMITS.releases).map((r) => (
                  <li key={r.slug}>
                    {r.artwork ? <img src={r.artwork} alt="" width={64} height={64} loading="lazy" /> : <span aria-hidden="true" />}
                    <div className="dkrb-coming-meta">
                      <Link href={`/${lang}/releases/${r.slug}`}>{r.title}</Link>
                      <span>
                        {r.artists}
                        {r.catalog ? ` · ${r.catalog}` : ''} · {r.genres}
                        {r.upcoming ? ` · ${t.upcoming}` : ''}
                      </span>
                    </div>
                    <time dateTime={r.dateIso}>{r.date}</time>
                    {r.buy ? (
                      <a
                        className="btn"
                        href={r.buy.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-dkr-event="buy_click"
                        data-dkr-placement="global_search"
                        data-dkr-platform={r.buy.platform}
                        data-dkr-catalogue={r.catalog || undefined}
                        data-dkr-release={r.slug}
                      >
                        {r.buy.label}
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
              {found.releases.length > LIMITS.releases && (
                <p className="dkrb-more-note">{t.showing(LIMITS.releases, found.releases.length)}</p>
              )}
            </section>
          )}

          {(kind === 'all' || kind === 'artists') && found.artists.length > 0 && (
            <section className="dkrb-results" aria-labelledby="search-artists">
              <h2 id="search-artists" className="dkrb-results-title">
                {t.artists} <span>{found.artists.length}</span>
              </h2>
              <ul className="dkrb-result-links">
                {found.artists.slice(0, LIMITS.artists).map((a) => (
                  <li key={a.slug}>
                    <Link href={`/${lang}/artists/${a.slug}`}>{a.name}</Link>
                    <span>
                      {a.meta}
                      {a.genres ? ` · ${a.genres}` : ''}
                    </span>
                  </li>
                ))}
              </ul>
              {found.artists.length > LIMITS.artists && (
                <p className="dkrb-more-note">{t.showing(LIMITS.artists, found.artists.length)}</p>
              )}
            </section>
          )}

          {(kind === 'all' || kind === 'tracks') && found.tracks.length > 0 && (
            <section className="dkrb-results" aria-labelledby="search-tracks">
              <h2 id="search-tracks" className="dkrb-results-title">
                {t.tracks} <span>{found.tracks.length}</span>
              </h2>
              <ul className="dkrb-result-links">
                {found.tracks.slice(0, LIMITS.tracks).map((track) => {
                  const r = bySlug.get(track.release)
                  return (
                    <li key={`${track.release}-${track.id}`}>
                      <Link href={`/${lang}/releases/${track.release}#t-${track.id}`}>
                        {track.title}
                        {track.mix ? ` (${track.mix})` : ''}
                      </Link>
                      <span>
                        {[
                          track.artists,
                          track.bpm ? `${track.bpm} BPM` : null,
                          track.key,
                          r ? `${r.title}${r.catalog ? ` · ${r.catalog}` : ''}` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </li>
                  )
                })}
              </ul>
              {found.tracks.length > LIMITS.tracks && (
                <p className="dkrb-more-note">{t.showing(LIMITS.tracks, found.tracks.length)}</p>
              )}
            </section>
          )}
        </>
      )}
    </>
  )
}
