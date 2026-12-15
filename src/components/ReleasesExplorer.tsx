'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import type { Lang } from '@/i18n/config'
import type { ExplorerItem } from '@/lib/view'
import type { ReleaseType } from '@/lib/types'
import ReleaseCard, { type ReleaseCardData } from './ReleaseCard'
import ViewToggle, { useCatalogView, type ViewMode } from './ViewToggle'

const PAGE = 24
/** Genre chips shown before the expander. Genres arrive count-sorted. */
const TOP_GENRES = 8

/** Explorer item plus the track-level facts the filters need. Computed in
 * the releases page from existing catalogue tracks; src/lib/view.ts is not
 * involved. A release matches a BPM bucket / key when ANY of its tracks
 * does, which is how a DJ digging a compilation would expect it to work. */
export interface ReleasesExplorerItem extends ExplorerItem {
  /** Unique track BPMs, ascending. */
  bpms: number[]
  /** Unique track keys, e.g. "A Minor". */
  keys: string[]
  /** Verified Bandcamp link and past the Beatport exclusive (day 15). */
  bandcamp: boolean
}

type SortKey = 'newest' | 'oldest' | 'artist' | 'bpm' | 'bpm-desc'
const SORTS: SortKey[] = ['newest', 'oldest', 'artist', 'bpm', 'bpm-desc']

const BPM_BUCKETS = [
  { id: 'up-to-119', min: 0, max: 119, en: 'Up to 119 BPM', es: 'Hasta 119 BPM', de: 'Bis 119 BPM' },
  { id: '120-129', min: 120, max: 129, en: '120–129 BPM', es: '120–129 BPM', de: '120–129 BPM' },
  { id: '130-139', min: 130, max: 139, en: '130–139 BPM', es: '130–139 BPM', de: '130–139 BPM' },
  { id: '140-149', min: 140, max: 149, en: '140–149 BPM', es: '140–149 BPM', de: '140–149 BPM' },
  { id: '150-plus', min: 150, max: 999, en: '150+ BPM', es: '150+ BPM', de: '150+ BPM' },
]

function fold(s: string) {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

/** Analytics without the query text or anything personal: the global
 * listener (part A) picks up data-dkr-* clicks; search/filter state has no
 * click to hang off, so it is announced as a CustomEvent with the same
 * field names. Controls deliberately carry no data-dkr-event, or the
 * click listener would double-count them. */
function emit(detail: Record<string, string>) {
  window.dispatchEvent(new CustomEvent('dkr:analytics', { detail }))
}

/** Renders a slice of the catalogue and grows it. Used by the explorer and genre pages. */
export function PagedReleases({
  items,
  lang,
  upcomingLabel,
  playLabel,
  moreLabel,
  view,
  placement,
  matchedGenreSlug,
}: {
  items: ReleaseCardData[]
  lang: Lang
  upcomingLabel: string
  playLabel: string
  moreLabel: string
  /** Omit on genre pages so they keep the regular four-column grid. */
  view?: ViewMode
  placement?: string
  matchedGenreSlug?: string
}) {
  const [limit, setLimit] = useState(PAGE)
  useEffect(() => setLimit(PAGE), [items])

  const visible = items.slice(0, limit)
  return (
    <>
      <div className={view ? `drops view-${view}` : 'drops'} style={{ borderTop: 0 }}>
        {visible.map((r) => (
          <ReleaseCard
            key={r.slug}
            r={r}
            href={`/${lang}/releases/${r.slug}`}
            upcomingLabel={upcomingLabel}
            playLabel={playLabel}
            placement={placement}
            matchedGenreSlug={matchedGenreSlug}
          />
        ))}
      </div>
      {items.length > limit && (
        <div className="more">
          <button className="btn" onClick={() => setLimit((n) => n + PAGE)}>
            {moreLabel}
          </button>
        </div>
      )}
    </>
  )
}

interface Labels {
  search: string
  allGenres: string
  allYears: string
  allTypes: string
  types: Record<ReleaseType, string>
  one: string
  many: string
  empty: string
  clear: string
  upcoming: string
  play: string
  more: string
  views: { label: string; large: string; compact: string; list: string }
}

/**
 * Full catalogue with client-side search and compact filters.
 * State is shareable: read once from the URL (useSearchParams, so the page
 * must wrap this in <Suspense>) and written back with history.replaceState,
 * which keeps typing and filtering off the router and out of the back
 * button. Unknown params (utm_* etc.) and the hash are preserved.
 * URL: ?q=&genre=&year=&type=&bpm=&key=&bandcamp=1&sort=
 */
export default function ReleasesExplorer({
  lang,
  items,
  genres,
  labels,
}: {
  lang: Lang
  items: ReleasesExplorerItem[]
  genres: { slug: string; name: string; title?: string; count?: number }[]
  labels: Labels
}) {
  const es = lang === 'es'
  const params = useSearchParams()
  const years = useMemo(() => [...new Set(items.map((i) => i.year))].sort().reverse(), [items])
  const types = useMemo(() => [...new Set(items.map((i) => i.type))], [items])
  const keys = useMemo(() => [...new Set(items.flatMap((i) => i.keys))].sort(), [items])

  // Initial state only: later URL writes are ours, so params are not re-read.
  const [q, setQ] = useState(() => params.get('q') || '')
  const [genre, setGenre] = useState(() => {
    const v = params.get('genre') || ''
    return genres.some((g) => g.slug === v) ? v : ''
  })
  const [year, setYear] = useState(() => {
    const v = params.get('year') || ''
    return years.includes(v) ? v : ''
  })
  const [type, setType] = useState(() => {
    const v = params.get('type') || ''
    return (types as string[]).includes(v) ? v : ''
  })
  const [bpm, setBpm] = useState(() => {
    const v = params.get('bpm') || ''
    return BPM_BUCKETS.some((b) => b.id === v) ? v : ''
  })
  const [key, setKey] = useState(() => {
    const v = params.get('key') || ''
    return keys.includes(v) ? v : ''
  })
  const [bandcamp, setBandcamp] = useState(() => params.get('bandcamp') === '1')
  const [sort, setSort] = useState<SortKey>(() => {
    const v = params.get('sort') as SortKey | null
    return v && SORTS.includes(v) ? v : 'newest'
  })
  const [allGenresShown, setAllGenresShown] = useState(false)
  const [view, setView] = useCatalogView()

  useEffect(() => {
    const next = new URLSearchParams(window.location.search)
    const put = (name: string, value: string) => (value ? next.set(name, value) : next.delete(name))
    put('q', q.trim())
    put('genre', genre)
    put('year', year)
    put('type', type)
    put('bpm', bpm)
    put('key', key)
    put('bandcamp', bandcamp ? '1' : '')
    put('sort', sort === 'newest' ? '' : sort)
    const qs = next.toString()
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`)
  }, [q, genre, year, type, bpm, key, bandcamp, sort])

  // One search event per settled query, never the text itself, and not for
  // the query a shared link arrived with.
  const firstQuery = useRef(true)
  useEffect(() => {
    if (firstQuery.current) {
      firstQuery.current = false
      return
    }
    if (!q.trim()) return
    const t = setTimeout(
      () => emit({ event: 'search', placement: 'releases_explorer', language: lang }),
      600,
    )
    return () => clearTimeout(t)
  }, [q, lang])

  const filter = (name: string, value: string) =>
    emit({ event: 'filter_change', placement: `releases_explorer_${name}`, language: lang, ...(name === 'bandcamp' && value ? { platform: 'bandcamp' } : {}) })

  const shown = useMemo(() => {
    const tokens = fold(q.trim()).split(/\s+/).filter(Boolean)
    const bucket = BPM_BUCKETS.find((b) => b.id === bpm)
    const list = items.filter((i) => {
      if (tokens.length) {
        const hay = fold(i.search)
        if (!tokens.every((t) => hay.includes(t))) return false
      }
      return (
        (!genre || i.genreSlugs.includes(genre)) &&
        (!year || i.year === year) &&
        (!type || i.type === type) &&
        (!bucket || i.bpms.some((b) => b >= bucket.min && b <= bucket.max)) &&
        (!key || i.keys.includes(key)) &&
        (!bandcamp || i.bandcamp)
      )
    })
    // Items arrive newest first; every other order is derived from that, so
    // ties keep the catalogue order. BPM ascending uses the slowest track,
    // descending the fastest; releases with no BPM sink to the end.
    const byDate = (a: ReleasesExplorerItem, b: ReleasesExplorerItem) =>
      a.dateIso === b.dateIso ? 0 : a.dateIso < b.dateIso ? 1 : -1
    switch (sort) {
      case 'oldest':
        return [...list].sort((a, b) => -byDate(a, b))
      case 'artist':
        return [...list].sort((a, b) => a.artists.localeCompare(b.artists, lang) || byDate(a, b))
      case 'bpm':
        return [...list].sort((a, b) => (a.bpms[0] ?? Infinity) - (b.bpms[0] ?? Infinity) || byDate(a, b))
      case 'bpm-desc':
        return [...list].sort(
          (a, b) => (b.bpms[b.bpms.length - 1] ?? -Infinity) - (a.bpms[a.bpms.length - 1] ?? -Infinity) || byDate(a, b),
        )
      default:
        return list
    }
  }, [items, q, genre, year, type, bpm, key, bandcamp, sort, lang])

  const active = Boolean(q.trim() || genre || year || type || bpm || key || bandcamp || sort !== 'newest')
  const clear = () => {
    setQ('')
    setGenre('')
    setYear('')
    setType('')
    setBpm('')
    setKey('')
    setBandcamp(false)
    setSort('newest')
    filter('clear', 'all')
  }

  // Top genres plus the selected one if it lives past the fold, so the
  // applied filter is never invisible.
  const visibleGenres = useMemo(() => {
    if (allGenresShown) return genres
    const top = genres.slice(0, TOP_GENRES)
    const selected = genres.find((g) => g.slug === genre)
    return selected && !top.some((g) => g.slug === genre) ? [...top, selected] : top
  }, [genres, genre, allGenresShown])

  const t =
    lang === 'de'
      ? {
          sort: 'Sortieren',
          newest: 'Neueste zuerst',
          oldest: 'Älteste zuerst',
          artist: 'Artist A–Z',
          bpm: 'BPM aufsteigend',
          bpmDesc: 'BPM absteigend',
          anyBpm: 'Alle BPM',
          bpmLabel: 'BPM, beliebiger Track des Releases',
          anyKey: 'Alle Tonarten',
          keyLabel: 'Tonart, beliebiger Track des Releases',
          bandcamp: 'Jetzt auf Bandcamp',
          moreGenres: (n: number) => `Mehr Genres (${n})`,
          fewerGenres: 'Weniger Genres',
        }
      : es
        ? {
            sort: 'Ordenar',
            newest: 'Más recientes',
            oldest: 'Más antiguos',
            artist: 'Artista A–Z',
            bpm: 'BPM: de menor a mayor',
            bpmDesc: 'BPM: de mayor a menor',
            anyBpm: 'Cualquier BPM',
            bpmLabel: 'BPM, cualquier tema del lanzamiento',
            anyKey: 'Cualquier tonalidad',
            keyLabel: 'Tonalidad, cualquier tema del lanzamiento',
            bandcamp: 'En Bandcamp ahora',
            moreGenres: (n: number) => `Más géneros (${n})`,
            fewerGenres: 'Menos géneros',
          }
        : {
            sort: 'Sort',
            newest: 'Newest first',
            oldest: 'Oldest first',
            artist: 'Artist A–Z',
            bpm: 'BPM: low to high',
            bpmDesc: 'BPM: high to low',
            anyBpm: 'Any BPM',
            bpmLabel: 'BPM, any track on the release',
            anyKey: 'Any key',
            keyLabel: 'Key, any track on the release',
            bandcamp: 'On Bandcamp now',
            moreGenres: (n: number) => `More genres (${n})`,
            fewerGenres: 'Fewer genres',
          }

  return (
    <>
      <div className="filters dkrb-filters">
        <div className="row1">
          <label className="sr-only" htmlFor="rel-search">
            {labels.search}
          </label>
          <input
            id="rel-search"
            type="search"
            placeholder={labels.search}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            data-dkr-placement="releases_explorer"
          />
          <select
            aria-label={t.sort}
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as SortKey)
              filter('sort', e.target.value)
            }}
            data-dkr-placement="releases_explorer"
          >
            <option value="newest">{t.newest}</option>
            <option value="oldest">{t.oldest}</option>
            <option value="artist">{t.artist}</option>
            <option value="bpm">{t.bpm}</option>
            <option value="bpm-desc">{t.bpmDesc}</option>
          </select>
          <div className="filter-tools">
            <span className="count" aria-live="polite">
              {shown.length} {shown.length === 1 ? labels.one : labels.many}
            </span>
            <ViewToggle view={view} setView={setView} labels={labels.views} />
          </div>
        </div>
        <div className="dkrb-filter-row">
          {genres.length > 0 && (
            <div className="chips" role="group" aria-label={labels.allGenres}>
              <button
                aria-pressed={genre === ''}
                onClick={() => {
                  setGenre('')
                  filter('genre', '')
                }}
              >
                {labels.allGenres}
              </button>
              {visibleGenres.map((g) => (
                <button
                  key={g.slug}
                  title={g.title || g.name}
                  aria-pressed={genre === g.slug}
                  onClick={() => {
                    setGenre(genre === g.slug ? '' : g.slug)
                    filter('genre', genre === g.slug ? '' : g.slug)
                  }}
                  data-dkr-placement="releases_explorer"
                >
                  {g.name}
                  {g.count ? <span className="dkrb-chip-count"> {g.count}</span> : null}
                </button>
              ))}
              {genres.length > TOP_GENRES && (
                <button
                  className="dkrb-expander"
                  aria-expanded={allGenresShown}
                  onClick={() => setAllGenresShown((v) => !v)}
                >
                  {allGenresShown ? t.fewerGenres : t.moreGenres(genres.length - TOP_GENRES)}
                </button>
              )}
            </div>
          )}
          <div className="dkrb-selects">
            {years.length > 1 && (
              <select
                aria-label={labels.allYears}
                value={year}
                onChange={(e) => {
                  setYear(e.target.value)
                  filter('year', e.target.value)
                }}
                data-dkr-placement="releases_explorer"
              >
                <option value="">{labels.allYears}</option>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            )}
            {types.length > 1 && (
              <select
                aria-label={labels.allTypes}
                value={type}
                onChange={(e) => {
                  setType(e.target.value)
                  filter('type', e.target.value)
                }}
                data-dkr-placement="releases_explorer"
              >
                <option value="">{labels.allTypes}</option>
                {types.map((x) => (
                  <option key={x} value={x}>
                    {labels.types[x]}
                  </option>
                ))}
              </select>
            )}
            <select
              aria-label={t.bpmLabel}
              value={bpm}
              onChange={(e) => {
                setBpm(e.target.value)
                filter('bpm', e.target.value)
              }}
              data-dkr-placement="releases_explorer"
            >
              <option value="">{t.anyBpm}</option>
              {BPM_BUCKETS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b[lang]}
                </option>
              ))}
            </select>
            {keys.length > 0 && (
              <select
                aria-label={t.keyLabel}
                value={key}
                onChange={(e) => {
                  setKey(e.target.value)
                  filter('key', e.target.value)
                }}
                data-dkr-placement="releases_explorer"
              >
                <option value="">{t.anyKey}</option>
                {keys.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              className="dkrb-toggle"
              aria-pressed={bandcamp}
              onClick={() => {
                setBandcamp(!bandcamp)
                filter('bandcamp', bandcamp ? '' : '1')
              }}
              data-dkr-placement="releases_explorer"
              data-dkr-platform="bandcamp"
            >
              {t.bandcamp}
            </button>
            {active && (
              <button type="button" className="dkrb-clear" onClick={clear}>
                {labels.clear}
              </button>
            )}
          </div>
        </div>
      </div>

      {shown.length ? (
        <PagedReleases
          items={shown}
          lang={lang}
          upcomingLabel={labels.upcoming}
          playLabel={labels.play}
          moreLabel={labels.more}
          view={view}
          placement="releases_explorer"
          matchedGenreSlug={genre || undefined}
        />
      ) : (
        <div className="empty">
          <p>{labels.empty}</p>
          <button className="btn" onClick={clear}>
            {labels.clear}
          </button>
        </div>
      )}
    </>
  )
}
