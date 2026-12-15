'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import type { Lang } from '@/i18n/config'
import Artwork from './Artwork'
import ViewToggle, { useCatalogView } from './ViewToggle'

export interface ArtistCardItem {
  id: number
  slug: string
  name: string
  image: string | null
  /** Already translated, e.g. "Label manager, 12 lanzamientos". */
  meta: string
  /** Genres of the artist's DKR releases, most frequent first (chip names). */
  genres?: { slug: string; name: string }[]
  /** Newest DKR release date, YYYY-MM-DD. */
  latestDate?: string
  /** Already translated, e.g. "Latest: 10 Dec 2026". */
  latestLabel?: string
  releaseCount?: number
}

interface Labels {
  search: string
  one: string
  many: string
  empty: string
  clear: string
  views: { label: string; large: string; compact: string; list: string }
}

type SortKey = 'featured' | 'az' | 'latest' | 'releases'
const SORTS: SortKey[] = ['featured', 'az', 'latest', 'releases']

function fold(s: string) {
  return s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

/** First letter for the A–Z filter; names starting with a digit or symbol
 * group under "#". */
function letterOf(name: string) {
  const first = fold(name.trim()).charAt(0).toUpperCase()
  return /[A-Z]/.test(first) ? first : '#'
}

function emit(detail: Record<string, string>) {
  window.dispatchEvent(new CustomEvent('dkr:analytics', { detail }))
}

/**
 * Artist grid with name/genre search, A–Z letters, genre filter and
 * featured / A–Z / latest / most-releases sorting. Shareable URL state
 * (?q=&genre=&letter=&sort=), read once via useSearchParams — the page
 * wraps this in <Suspense> — and written with history.replaceState.
 */
export default function ArtistsExplorer({
  lang,
  artists,
  labels,
}: {
  lang: Lang
  artists: ArtistCardItem[]
  labels: Labels
}) {
  const es = lang === 'es'
  const params = useSearchParams()
  const genreOptions = useMemo(() => {
    const m = new Map<string, { slug: string; name: string; count: number }>()
    for (const a of artists) {
      for (const g of a.genres || []) {
        const cur = m.get(g.slug) || { ...g, count: 0 }
        cur.count++
        m.set(g.slug, cur)
      }
    }
    return [...m.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
  }, [artists])
  const letters = useMemo(
    () => [...new Set(artists.map((a) => letterOf(a.name)))].sort((a, b) => (a === '#' ? 1 : b === '#' ? -1 : a.localeCompare(b))),
    [artists],
  )

  const [q, setQ] = useState(() => params.get('q') || '')
  const [genre, setGenre] = useState(() => {
    const v = params.get('genre') || ''
    return genreOptions.some((g) => g.slug === v) ? v : ''
  })
  const [letter, setLetter] = useState(() => {
    const v = (params.get('letter') || '').toUpperCase()
    return letters.includes(v) ? v : ''
  })
  const [sort, setSort] = useState<SortKey>(() => {
    const v = params.get('sort') as SortKey | null
    return v && SORTS.includes(v) ? v : 'featured'
  })
  const [view, setView] = useCatalogView()

  useEffect(() => {
    const next = new URLSearchParams(window.location.search)
    const put = (name: string, value: string) => (value ? next.set(name, value) : next.delete(name))
    put('q', q.trim())
    put('genre', genre)
    put('letter', letter)
    put('sort', sort === 'featured' ? '' : sort)
    const qs = next.toString()
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`)
  }, [q, genre, letter, sort])

  const firstQuery = useRef(true)
  useEffect(() => {
    if (firstQuery.current) {
      firstQuery.current = false
      return
    }
    if (!q.trim()) return
    const t = setTimeout(() => emit({ event: 'search', placement: 'artists_explorer', language: lang }), 600)
    return () => clearTimeout(t)
  }, [q, lang])

  const filter = (name: string, _value?: string) =>
    emit({ event: 'filter_change', placement: `artists_explorer_${name}`, language: lang })

  const shown = useMemo(() => {
    const tokens = fold(q.trim()).split(/\s+/).filter(Boolean)
    const list = artists.filter((a) => {
      if (genre && !(a.genres || []).some((g) => g.slug === genre)) return false
      if (letter && letterOf(a.name) !== letter) return false
      if (!tokens.length) return true
      const hay = fold(`${a.name} ${(a.genres || []).map((g) => g.name).join(' ')}`)
      return tokens.every((t) => hay.includes(t))
    })
    switch (sort) {
      case 'az':
        return [...list].sort((a, b) => a.name.localeCompare(b.name, lang))
      case 'latest':
        return [...list].sort(
          (a, b) => (b.latestDate || '').localeCompare(a.latestDate || '') || a.name.localeCompare(b.name, lang),
        )
      case 'releases':
        return [...list].sort(
          (a, b) => (b.releaseCount || 0) - (a.releaseCount || 0) || a.name.localeCompare(b.name, lang),
        )
      default:
        // Server order: roster first, then release count.
        return list
    }
  }, [artists, q, genre, letter, sort, lang])

  const clear = () => {
    setQ('')
    setGenre('')
    setLetter('')
    setSort('featured')
    filter('clear', 'all')
  }
  const active = Boolean(q.trim() || genre || letter || sort !== 'featured')

  const t =
    lang === 'de'
      ? {
          allGenres: 'Alle Genres',
          sort: 'Sortieren',
          featured: 'Empfohlene zuerst',
          az: 'Name A–Z',
          latest: 'Neuester Release',
          releases: 'Meiste Releases',
          letters: 'Nach Buchstabe filtern',
          all: 'Alle',
          clearFilters: 'Filter zurücksetzen',
        }
      : es
        ? {
            allGenres: 'Todos los géneros',
            sort: 'Ordenar',
            featured: 'Destacados primero',
            az: 'Nombre A–Z',
            latest: 'Lanzamiento más reciente',
            releases: 'Más lanzamientos',
            letters: 'Filtrar por letra',
            all: 'Todos',
            clearFilters: 'Borrar filtros',
          }
        : {
            allGenres: 'All genres',
            sort: 'Sort',
            featured: 'Featured first',
            az: 'Name A–Z',
            latest: 'Latest release',
            releases: 'Most releases',
            letters: 'Filter by letter',
            all: 'All',
            clearFilters: 'Clear filters',
          }

  return (
    <>
      <div className="filters dkrb-filters">
        <div className="row1">
          <label className="sr-only" htmlFor="art-search">
            {labels.search}
          </label>
          <input
            id="art-search"
            type="search"
            placeholder={labels.search}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            data-dkr-placement="artists_explorer"
          />
          <select
            aria-label={t.allGenres}
            value={genre}
            onChange={(e) => {
              setGenre(e.target.value)
              filter('genre', e.target.value)
            }}
            data-dkr-placement="artists_explorer"
          >
            <option value="">{t.allGenres}</option>
            {genreOptions.map((g) => (
              <option key={g.slug} value={g.slug}>
                {g.name} ({g.count})
              </option>
            ))}
          </select>
          <select
            aria-label={t.sort}
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as SortKey)
              filter('sort', e.target.value)
            }}
            data-dkr-placement="artists_explorer"
          >
            <option value="featured">{t.featured}</option>
            <option value="az">{t.az}</option>
            <option value="latest">{t.latest}</option>
            <option value="releases">{t.releases}</option>
          </select>
          <div className="filter-tools">
            <span className="count" aria-live="polite">
              {shown.length} {shown.length === 1 ? labels.one : labels.many}
            </span>
            <ViewToggle view={view} setView={setView} labels={labels.views} />
          </div>
        </div>
        <div className="chips dkrb-letters" role="group" aria-label={t.letters}>
          <button
            aria-pressed={letter === ''}
            onClick={() => {
              setLetter('')
              filter('letter', '')
            }}
          >
            {t.all}
          </button>
          {letters.map((l) => (
            <button
              key={l}
              aria-pressed={letter === l}
              onClick={() => {
                setLetter(letter === l ? '' : l)
                filter('letter', letter === l ? '' : l)
              }}
              data-dkr-placement="artists_explorer"
            >
              {l}
            </button>
          ))}
          {active && (
            <button type="button" className="dkrb-clear" onClick={clear}>
              {t.clearFilters}
            </button>
          )}
        </div>
      </div>

      {shown.length ? (
        <div className={`artist-grid view-${view}`} style={{ borderTop: 0 }}>
          {shown.map((a) => (
            <Link key={a.id} className="artist-card" href={`/${lang}/artists/${a.slug}`}>
              <Artwork src={a.image} title={a.name} size={500} />
              <h3>{a.name}</h3>
              <span>{a.meta}</span>
              {a.genres && a.genres.length > 0 && (
                <span className="dkrb-artist-genres">{a.genres.slice(0, 3).map((g) => g.name).join(' · ')}</span>
              )}
              {a.latestLabel && <span className="dkrb-artist-latest">{a.latestLabel}</span>}
            </Link>
          ))}
        </div>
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
