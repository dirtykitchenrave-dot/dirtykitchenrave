'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { Lang } from '@/i18n/config'
import { joinNames } from '@/lib/format'
import type { ChartArtist, ChartTrack } from '@/lib/plays'

interface Labels {
  topArtists: string
  topTracks: string
  noPlays: string
}

/** One read of /api/charts. The list is the morning snapshot.
 * Internal site play numbers are deliberately not shown: they are small,
 * they only count previews on this site, and they read as proof they are not.
 * An empty snapshot hides the section rather than announcing no plays. */
export default function PlayCharts({ lang, labels }: { lang: Lang; labels: Labels }) {
  const [artists, setArtists] = useState<ChartArtist[] | null>(null)
  const [tracks, setTracks] = useState<ChartTrack[] | null>(null)

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const res = await fetch('/api/charts')
        if (!res.ok) return
        const json = (await res.json()) as { artists?: ChartArtist[]; tracks?: ChartTrack[] }
        if (cancelled) return
        setArtists(json.artists || [])
        setTracks(json.tracks || [])
      } catch {
        /* leave the empty state */
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  if (artists === null || tracks === null) return null
  if (!artists.length && !tracks.length) return null
  const note =
    lang === 'es'
      ? 'Según las escuchas de previews en esta web. Es una forma de descubrir el catálogo, no una lista de ventas.'
      : lang === 'de'
        ? 'Nach den Preview-Plays auf dieser Seite. Ein Weg in den Katalog, keine Verkaufscharts.'
        : 'Based on preview plays on this site. A way into the catalogue, not a sales chart.'

  return (
    <section className="pad">
      <p className="c-charts-note">{note}</p>
      <div className="charts">
        {artists.length ? (
          <div>
            <h2>{labels.topArtists}</h2>
            <ol className="chart">
              {artists.map((row, i) => (
                <li key={row.id}>
                  <span className="n">{i + 1}</span>
                  <Link href={`/${lang}/artists/${row.slug}`}>{row.name}</Link>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
        {tracks.length ? (
          <div>
            <h2>{labels.topTracks}</h2>
            <ol className="chart">
              {tracks.map((row, i) => (
                <li key={row.id}>
                  <span className="n">{i + 1}</span>
                  <span>
                    <Link href={`/${lang}/releases/${row.releaseSlug}#t-${row.id}`}>
                      {row.mix ? `${row.title} (${row.mix})` : row.title}
                    </Link>
                    {row.artistNames.length ? <span className="who">{joinNames(row.artistNames, lang)}</span> : null}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
      </div>
    </section>
  )
}
