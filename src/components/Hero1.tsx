'use client'

import Link from 'next/link'
import { trackDkrEvent } from '@/lib/analytics'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Lang } from '@/i18n/config'
import { colourFor } from '@/lib/format'
import PlayButton from './PlayButton'
import type { PlayerTrack } from './Player'

export type Hero1Item = {
  slug: string
  catalog: string
  title: string
  artist: string
  date: string
  tracks: number
  art: string | null
  /** Still ahead of today in the catalogue. Shown, not selectable. */
  soon: boolean
  /** First catalogue preview, when the release has one. */
  preview: PlayerTrack | null
  /** Date-aware verified buy link from catalogue data, never guessed. */
  buy: { href: string; label: string } | null
}

export type Hero1Copy = {
  a: string
  em: string
  b: string
  lead: string
  jump: string
  search: string
  open: string
  hint: string
  empty: string
  prev: string
  next: string
  label: string
  of: string
  track: string
  tracks: string
  back10: string
  fwd10: string
  home: string
  end: string
  gDkr: string
  gAnth: string
  gEp: string
  gLp: string
  soon: string
  play: string
  pause: string
}

function groupOf(catalog: string): string {
  if (/^DKRLP/i.test(catalog)) return 'lp'
  if (/^DKREP/i.test(catalog)) return 'ep'
  if (/^DKRANTH/i.test(catalog)) return 'anth'
  if (/^DKR\d/i.test(catalog)) return 'dkr'
  return ''
}

/** Consent is handled by the layout's gtag defaults; this only names the event. */
function trackFlick(action: string, item: Hero1Item) {
  trackDkrEvent('flick_book', { placement: `flick_book_${action}`, catalogue: item.catalog || undefined, release: item.slug })
}

const SPAN = 4
const DRAG_PX = 78

function fill(template: string, vars: Record<string, number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ''))
}

/** Dedicated flick book: flick the site catalogue. Upcoming covers stay grey and cannot be selected. */
export default function Hero1({
  lang,
  items,
  start,
  copy,
}: {
  lang: Lang
  items: Hero1Item[]
  start: number
  copy: Hero1Copy
}) {
  // `items` come oldest first. Every control moves along `playable` (released
  // covers only). Upcoming covers are drawn past the newest one, in grey, and
  // have no position of their own.
  const playable = useMemo(() => {
    const out: number[] = []
    for (let i = 0; i < items.length; i++) if (!items[i].soon) out.push(i)
    return out
  }, [items])
  const [pos, setPos] = useState(() => {
    const exact = playable.indexOf(start)
    if (exact >= 0) return exact
    const before = playable.findLastIndex((i) => i <= start)
    return before >= 0 ? before : Math.max(0, playable.length - 1)
  })
  const [q, setQ] = useState('')
  const [hi, setHi] = useState(0)
  const [dragging, setDragging] = useState(false)
  const posRef = useRef(pos)
  const lastRef = useRef(0)
  const stageRef = useRef<HTMLDivElement>(null)
  const jumpRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; startPos: number; lastX: number; lastT: number; vx: number; moved: boolean; pick: number | null } | null>(null)

  const last = Math.max(0, playable.length - 1)
  lastRef.current = last

  const reveal = () => {
    const well = stageRef.current
    if (!well) return
    const r = well.getBoundingClientRect()
    if (r.top < 72 || r.bottom > window.innerHeight - 8) {
      well.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }
  }

  /** Move to a position among released covers. */
  const go = (p: number, action?: string) => {
    const next = Math.max(0, Math.min(lastRef.current, p))
    if (action && next !== posRef.current) trackFlick(action, items[playable[next]])
    posRef.current = next
    setPos(next)
  }

  const jump = (p: number) => {
    go(p)
    reveal()
  }

  /** Position of a catalogue index, or -1 when that cover is upcoming. */
  const posOf = (i: number) => playable.indexOf(i)

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    let acc = 0
    const onWheel = (e: WheelEvent) => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      if (delta === 0) return
      const atStart = posRef.current <= 0 && delta < 0
      const atEnd = posRef.current >= lastRef.current && delta > 0
      if (atStart || atEnd) return
      e.preventDefault()
      acc += delta
      const step = 70
      while (acc >= step) {
        acc -= step
        go(posRef.current + 1)
      }
      while (acc <= -step) {
        acc += step
        go(posRef.current - 1)
      }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const hits = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return []
    const starts: number[] = []
    const rest: number[] = []
    for (let i = 0; i < items.length; i++) {
      const it = items[i]
      if (it.soon) continue
      const blob = `${it.catalog} ${it.title} ${it.artist}`.toLowerCase()
      if (!blob.includes(s)) continue
      if (it.catalog.toLowerCase().startsWith(s)) starts.push(i)
      else rest.push(i)
    }
    return [...starts, ...rest.reverse()].slice(0, 8)
  }, [q, items])

  useEffect(() => {
    setHi(0)
  }, [q])

  useEffect(() => {
    if (!q) return
    const close = (e: MouseEvent) => {
      if (!jumpRef.current?.contains(e.target as Node)) setQ('')
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [q])

  // Shareable deep link (?r=slug), debounced so dragging does not hammer history.
  useEffect(() => {
    const item = items[playable[Math.min(pos, lastRef.current)]]
    if (!item) return
    const id = window.setTimeout(() => {
      window.history.replaceState(null, '', `${window.location.pathname}?r=${encodeURIComponent(item.slug)}`)
    }, 400)
    return () => window.clearTimeout(id)
  }, [pos, items, playable])

  if (playable.length === 0) return null

  const index = playable[Math.min(pos, last)]
  const item = items[index]
  const from = Math.max(0, index - SPAN)
  const to = Math.min(items.length - 1, index + SPAN)
  const visible: number[] = []
  for (let i = from; i <= to; i++) visible.push(i)

  const choose = (i: number) => {
    const p = posOf(i)
    if (p >= 0) go(p, 'search')
    setQ('')
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    const sleeve = (e.target as HTMLElement).closest<HTMLElement>('[data-i]')
    stageRef.current?.setPointerCapture(e.pointerId)
    drag.current = {
      x: e.clientX,
      startPos: posRef.current,
      lastX: e.clientX,
      lastT: performance.now(),
      vx: 0,
      moved: false,
      pick: sleeve ? Number(sleeve.dataset.i) : null,
    }
    setDragging(true)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    const now = performance.now()
    const dt = now - d.lastT
    if (dt > 0) d.vx = (e.clientX - d.lastX) / dt
    d.lastX = e.clientX
    d.lastT = now
    if (Math.abs(e.clientX - d.x) > 6) d.moved = true
    go(d.startPos - Math.round((e.clientX - d.x) / DRAG_PX))
  }

  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    setDragging(false)
    if (!d) return
    if (!d.moved) {
      // A plain click: only a released cover answers. A grey one does nothing.
      const p = d.pick != null && !Number.isNaN(d.pick) ? posOf(d.pick) : -1
      if (p >= 0) go(p)
      return
    }
    if (Math.abs(d.vx) > 0.4) {
      const extra = Math.max(-12, Math.min(12, Math.round(-d.vx * 200)))
      if (extra !== 0) go(posRef.current + extra)
    }
  }

  const onSearchKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHi((n) => Math.min(hits.length - 1, n + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHi((n) => Math.max(0, n - 1))
    } else if (e.key === 'Enter' && hits.length) {
      e.preventDefault()
      choose(hits[Math.min(hi, hits.length - 1)])
    } else if (e.key === 'Escape') {
      setQ('')
    }
  }

  const groups = [
    { id: 'dkr', name: copy.gDkr, code: 'DKR' },
    { id: 'anth', name: copy.gAnth, code: 'DKRANTH' },
    { id: 'ep', name: copy.gEp, code: 'DKREP' },
    { id: 'lp', name: copy.gLp, code: 'DKRLP' },
  ].filter((g) => playable.some((i) => groupOf(items[i].catalog) === g.id))

  /** The crate runs by date, so a section chip goes to the newest cover of that series. */
  const jumpGroup = (id: string) => {
    const p = playable.findLastIndex((i) => groupOf(items[i].catalog) === id)
    if (p >= 0) jump(p)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const el = e.target as HTMLElement
    if (el.tagName === 'INPUT' && (el as HTMLInputElement).type !== 'range') return
    const onRange = el.tagName === 'INPUT'
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      if (onRange && !e.shiftKey) return
      e.preventDefault()
      const dir = e.key === 'ArrowRight' ? 1 : -1
      go(posRef.current + dir * (e.shiftKey ? 10 : 1))
    } else if (e.key === 'Home') {
      e.preventDefault()
      go(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      go(lastRef.current)
    }
  }

  return (
    <section className="hero1" aria-label={copy.label} onKeyDown={onKeyDown}>
      <div className="hero1-head">
        <div>
          <h1>
            {copy.a} <em>{copy.em}</em> {copy.b}
          </h1>
          <p className="hero1-lead">{copy.lead}</p>
        </div>
        <div className="hero1-jump" ref={jumpRef}>
          <label htmlFor="hero1-q">{copy.jump}</label>
          <input
            id="hero1-q"
            value={q}
            placeholder={copy.search}
            autoComplete="off"
            role="combobox"
            aria-expanded={hits.length > 0}
            aria-controls="hero1-hits"
            aria-autocomplete="list"
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onSearchKey}
          />
          {q.trim() && (
            <ul className="hero1-hits" id="hero1-hits" role="listbox">
              {hits.length === 0 ? (
                <li>
                  <button type="button" disabled>
                    {copy.empty}
                  </button>
                </li>
              ) : (
                hits.map((i, n) => (
                  <li key={items[i].slug}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={n === hi}
                      onMouseEnter={() => setHi(n)}
                      onMouseDown={(e) => {
                        e.preventDefault()
                        choose(i)
                      }}
                    >
                      <b>{items[i].catalog}</b> {items[i].title}
                      <small>{items[i].artist}</small>
                    </button>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
      </div>

      <div className="hero1-well">
        <p className="hero1-hint">{copy.hint}</p>
        <div
          className="hero1-stage"
          ref={stageRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="hero1-scene">
          {visible.map((i) => {
            const offset = i - index
            const rot = Math.max(-70, Math.min(70, -offset * 28))
            const scale = Math.max(0.78, 1.06 - Math.abs(offset) * 0.05)
            const cover = items[i]
            const near = Math.abs(offset) <= 2
            return (
              <button
                key={cover.slug}
                type="button"
                className={`hero1-sleeve${offset === 0 ? ' is-on' : ''}${cover.soon ? ' is-soon' : ''}`}
                data-i={i}
                aria-label={cover.soon ? `${cover.catalog} ${cover.title}. ${copy.soon}` : `${cover.catalog} ${cover.title}`}
                aria-disabled={cover.soon || undefined}
                aria-current={offset === 0 ? 'true' : undefined}
                tabIndex={offset === 0 ? 0 : -1}
                style={{
                  transform: `translate(-50%, -50%) translateX(${offset * 54}%) rotateY(${rot}deg) scale(${scale})`,
                  zIndex: 40 - Math.abs(offset),
                  transition: dragging ? 'none' : 'transform 0.34s cubic-bezier(.22,.8,.3,1)',
                }}
              >
                {cover.art ? (
                  <img
                    src={cover.art}
                    alt=""
                    draggable={false}
                    width={480}
                    height={480}
                    loading={near ? 'eager' : 'lazy'}
                    fetchPriority={offset === 0 ? 'high' : 'low'}
                  />
                ) : (
                  <span className="fallback" style={{ background: colourFor(cover.title) }}>
                    {cover.catalog}
                  </span>
                )}
                {cover.soon ? <span className="hero1-soon">{copy.soon}</span> : null}
              </button>
            )
          })}
          </div>
        </div>
      </div>

      <div className="hero1-foot">
        <div>
          <p>
            {item.catalog ? <span className="hero1-cat">{item.catalog}</span> : null}
            <span className="hero1-pos">{fill(copy.of, { n: pos + 1, total: playable.length })}</span>
          </p>
          <p className="hero1-title">{item.title}</p>
          <p className="hero1-by">{item.artist}</p>
          <p className="hero1-line">
            {item.date}
            {item.tracks > 0 ? ` · ${fill(item.tracks === 1 ? copy.track : copy.tracks, { n: item.tracks })}` : ''}
            {' · '}Dirty Kitchen Rave
          </p>
        </div>
        <div className="hero1-actions">
          {item.preview ? (
            <span onClick={() => trackFlick('play', item)}>
              <PlayButton track={item.preview} playLabel={copy.play} pauseLabel={copy.pause} />
            </span>
          ) : null}
          {item.buy ? (
            <a
              className="btn"
              href={item.buy.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackFlick('buy', item)}
            >
              {item.buy.label}
            </a>
          ) : null}
          <Link className="btn ghost" href={`/${lang}/releases/${item.slug}`} onClick={() => trackFlick('release_page', item)}>
            {copy.open}
          </Link>
        </div>
      </div>

      <div className="hero1-bar">
        <button type="button" className="hero1-arrow" aria-label={copy.prev} disabled={pos <= 0} onClick={() => go(pos - 1, 'flick')}>
          ‹
        </button>
        <input
          className="hero1-range"
          type="range"
          min={0}
          max={last}
          step={1}
          value={pos}
          style={{ '--p': `${last > 0 ? (pos / last) * 100 : 0}%` } as React.CSSProperties}
          aria-label={copy.label}
          aria-valuetext={`${item.catalog} ${item.title}`}
          onChange={(e) => go(Number(e.target.value))}
        />
        <button type="button" className="hero1-arrow" aria-label={copy.next} disabled={pos >= last} onClick={() => go(pos + 1, 'flick')}>
          ›
        </button>
      </div>
      <div className="hero1-ends" aria-hidden="true">
        <span>{items[playable[0]].date}</span>
        <span>{items[playable[last]].date}</span>
      </div>
      <div className="hero1-jumps" role="group" aria-label={copy.label}>
        <button type="button" className="hero1-chip" disabled={pos <= 0} onClick={() => jump(pos - 10)}>
          <b>{copy.back10}</b>
        </button>
        <button type="button" className="hero1-chip" disabled={pos <= 0} onClick={() => jump(0)}>
          <b>{copy.home}</b>
        </button>
        <button type="button" className="hero1-chip" disabled={pos >= last} onClick={() => jump(last)}>
          <b>{copy.end}</b>
        </button>
        <button type="button" className="hero1-chip" disabled={pos >= last} onClick={() => jump(pos + 10)}>
          <b>{copy.fwd10}</b>
        </button>
        {groups.map((g) => (
          <button
            key={g.id}
            type="button"
            className={`hero1-chip${groupOf(item.catalog) === g.id ? ' is-on' : ''}`}
            onClick={() => jumpGroup(g.id)}
          >
            <small>{g.name}</small>
            <b>{g.code}</b>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {item.catalog} {item.title}. {item.artist}
      </p>
    </section>
  )
}
