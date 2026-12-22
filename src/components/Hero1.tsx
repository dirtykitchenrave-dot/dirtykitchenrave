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
/** Sleeves are rendered a couple past the visible span on each side, so a
 * fast sweep never runs out of covers at the edges. */
const RENDER_SPAN = SPAN + 2
/** The spring that chases the crate target: stiffness and damping per
 * second. Damping sits just under critical, so the crate sweeps with
 * momentum and settles onto a cover with a soft stop, not a hard one. */
const SPRING_K = 72
const SPRING_C = 14.9
/** Hard ceiling on glide speed, in covers per second. Only the longest
 * jumps (Home, End, group chips) ever reach it; flicks stay well under. */
const MAX_GLIDE_V = 120
/** Seconds of release velocity projected ahead when a flick lands. */
const FLICK_PROJECT_S = 0.38
/** Fastest flick the crate will take, in covers per second. */
const MAX_FLICK_V = 90
/** Covers of travel per wheel pixel (line and page deltas scale up first). */
const WHEEL_RATE = 0.011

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
  const startPos = (() => {
    const exact = playable.indexOf(start)
    if (exact >= 0) return exact
    const before = playable.findLastIndex((i) => i <= start)
    return before >= 0 ? before : Math.max(0, playable.length - 1)
  })()
  // `pos` is the settled centre cover, an integer, and drives the details
  // panel, the slider and the deep link. All motion runs on a continuous
  // position in cover units (`xRef`): drag, flick, wheel and the controls
  // move a float target and a spring chases it with the current velocity,
  // so covers sweep past instead of stepping one by one. `pos` follows
  // whichever cover is passing the centre.
  const [pos, setPos] = useState(startPos)
  const [q, setQ] = useState('')
  const [hi, setHi] = useState(0)
  const posRef = useRef(pos)
  const lastRef = useRef(0)
  const stageRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<HTMLDivElement>(null)
  const jumpRef = useRef<HTMLDivElement>(null)
  const xRef = useRef(startPos)
  const vRef = useRef(0)
  const targetRef = useRef(startPos)
  const rafRef = useRef(0)
  const lastTickRef = useRef(0)
  const drag = useRef<{
    x: number
    startX: number
    moved: boolean
    pick: number | null
    samples: { t: number; x: number }[]
  } | null>(null)

  const last = Math.max(0, playable.length - 1)
  lastRef.current = last

  /** Slot of a catalogue index along the crate: released covers take their
   * position among `playable`; upcoming covers sit past the newest one. */
  const slotOf = useMemo(() => {
    const arr = new Array<number>(items.length).fill(0)
    playable.forEach((cat, p) => {
      arr[cat] = p
    })
    if (playable.length > 0) {
      const lastCat = playable[playable.length - 1]
      const lastP = playable.length - 1
      for (let i = 0; i < items.length; i++) if (items[i].soon) arr[i] = lastP + (i - lastCat)
    }
    return arr
  }, [items, playable])
  const slotRef = useRef(slotOf)
  slotRef.current = slotOf

  const reducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const commitPos = (p: number) => {
    if (p === posRef.current) return
    posRef.current = p
    setPos(p)
  }

  /** Write the continuous position onto the rendered sleeves. Transform and
   * z-index only, so a frame costs no layout. */
  const paint = () => {
    const scene = sceneRef.current
    if (!scene) return
    const x = xRef.current
    const slots = slotRef.current
    for (let n = 0; n < scene.children.length; n++) {
      const el = scene.children[n] as HTMLElement
      const off = slots[Number(el.dataset.i)] - x
      const rot = Math.max(-70, Math.min(70, -off * 28))
      const scale = Math.max(0.78, 1.06 - Math.abs(off) * 0.05)
      el.style.transform = `translate(-50%, -50%) translateX(${off * 54}%) rotateY(${rot}deg) scale(${scale})`
      el.style.zIndex = String(40 - Math.round(Math.abs(off)))
    }
  }

  const stopLoop = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = 0
    lastTickRef.current = 0
  }

  /** One physics frame: the spring chases the target carrying the current
   * velocity, so a flick keeps its momentum, the crate decelerates
   * naturally, and the last cover settles softly into the centre. */
  const tick = (now: number) => {
    rafRef.current = 0
    const dt = Math.min(0.033, lastTickRef.current ? (now - lastTickRef.current) / 1000 : 0.016)
    lastTickRef.current = now
    const steps = Math.max(1, Math.ceil(dt / (1 / 240)))
    const h = dt / steps
    for (let s = 0; s < steps; s++) {
      const acc = SPRING_K * (targetRef.current - xRef.current) - SPRING_C * vRef.current
      vRef.current += acc * h
      xRef.current += vRef.current * h
    }
    vRef.current = Math.max(-MAX_GLIDE_V, Math.min(MAX_GLIDE_V, vRef.current))
    if (xRef.current < 0) {
      xRef.current = 0
      if (vRef.current < 0) vRef.current = 0
    }
    if (xRef.current > lastRef.current) {
      xRef.current = lastRef.current
      if (vRef.current > 0) vRef.current = 0
    }
    paint()
    commitPos(Math.round(xRef.current))
    const settled = Math.abs(targetRef.current - xRef.current) < 0.002 && Math.abs(vRef.current) < 0.03
    if (settled) {
      xRef.current = targetRef.current
      vRef.current = 0
      paint()
      commitPos(Math.round(targetRef.current))
      lastTickRef.current = 0
      return
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  const startLoop = () => {
    if (!rafRef.current) rafRef.current = requestAnimationFrame(tick)
  }

  const reveal = () => {
    const well = stageRef.current
    if (!well) return
    const r = well.getBoundingClientRect()
    if (r.top < 72 || r.bottom > window.innerHeight - 8) {
      well.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }
  }

  /** Send the crate gliding to a position among released covers. */
  const go = (p: number, action?: string) => {
    const next = Math.max(0, Math.min(lastRef.current, Math.round(p)))
    if (action && next !== Math.round(targetRef.current)) trackFlick(action, items[playable[next]])
    targetRef.current = next
    if (reducedMotion()) {
      stopLoop()
      xRef.current = next
      vRef.current = 0
      paint()
      commitPos(next)
      return
    }
    startLoop()
  }

  const jump = (p: number) => {
    go(p)
    reveal()
  }

  /** The cover the crate is currently heading for. */
  const heading = () => Math.round(targetRef.current)

  /** Position of a catalogue index, or -1 when that cover is upcoming. */
  const posOf = (i: number) => playable.indexOf(i)

  // The wheel feeds the same float target as everything else: each notch
  // or trackpad push moves the target a little and the spring sweeps the
  // crate after it, instead of stepping one cover per notch. The wheel is
  // only taken while the crate can still move that way; at either end the
  // page scrolls on as usual. The motion helpers read only refs, so these
  // first-render closures stay valid for the life of the component.
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      if (delta === 0) return
      const canMove = delta > 0 ? targetRef.current < lastRef.current : targetRef.current > 0
      if (!canMove) return
      e.preventDefault()
      const unit = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 500 : 1
      targetRef.current = Math.max(
        0,
        Math.min(lastRef.current, targetRef.current + delta * unit * WHEEL_RATE),
      )
      if (reducedMotion()) {
        xRef.current = targetRef.current
        vRef.current = 0
        paint()
        commitPos(Math.round(targetRef.current))
        return
      }
      startLoop()
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => stopLoop, [])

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
  const from = Math.max(0, index - RENDER_SPAN)
  const to = Math.min(items.length - 1, index + RENDER_SPAN)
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
    // Grabbing the crate stops it dead, wherever it had swept to.
    stopLoop()
    vRef.current = 0
    targetRef.current = xRef.current
    drag.current = {
      x: e.clientX,
      startX: xRef.current,
      moved: false,
      pick: sleeve ? Number(sleeve.dataset.i) : null,
      samples: [{ t: performance.now(), x: e.clientX }],
    }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    if (Math.abs(e.clientX - d.x) > 6) d.moved = true
    // The crate follows the finger or mouse continuously, pixel for pixel,
    // with a rubber band past either end.
    const raw = d.startX - (e.clientX - d.x) / DRAG_PX
    const end = lastRef.current
    xRef.current = raw < 0 ? raw * 0.35 : raw > end ? end + (raw - end) * 0.35 : raw
    targetRef.current = xRef.current
    const now = performance.now()
    d.samples.push({ t: now, x: e.clientX })
    while (d.samples.length > 2 && now - d.samples[0].t > 120) d.samples.shift()
    paint()
    commitPos(Math.round(xRef.current))
  }

  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (!d.moved) {
      // A plain click: only a released cover answers. A grey one does nothing.
      const p = d.pick != null && !Number.isNaN(d.pick) ? posOf(d.pick) : -1
      if (p >= 0) go(p)
      return
    }
    if (reducedMotion()) {
      targetRef.current = Math.max(0, Math.min(lastRef.current, Math.round(xRef.current)))
      xRef.current = targetRef.current
      vRef.current = 0
      paint()
      commitPos(Math.round(xRef.current))
      return
    }
    // Flick: take the release velocity from the last stretch of the drag,
    // project where the crate would coast to, and hand both to the spring.
    // A hard flick skims a long way; a gentle one moves a cover or two.
    const first = d.samples[0]
    const lastS = d.samples[d.samples.length - 1]
    const dt = lastS.t - first.t
    const vPx = dt > 16 ? (lastS.x - first.x) / dt : 0
    const v = Math.max(-MAX_FLICK_V, Math.min(MAX_FLICK_V, (-vPx * 1000) / DRAG_PX))
    if (Math.abs(v) < 0.8) {
      targetRef.current = Math.max(0, Math.min(lastRef.current, Math.round(xRef.current)))
      vRef.current = 0
    } else {
      targetRef.current = Math.max(
        0,
        Math.min(lastRef.current, Math.round(xRef.current + v * FLICK_PROJECT_S)),
      )
      vRef.current = v
    }
    startLoop()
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
      go(heading() + dir * (e.shiftKey ? 10 : 1))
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
          <div className="hero1-scene" ref={sceneRef}>
          {visible.map((i) => {
            const offset = slotOf[i] - xRef.current
            const rot = Math.max(-70, Math.min(70, -offset * 28))
            const scale = Math.max(0.78, 1.06 - Math.abs(offset) * 0.05)
            const cover = items[i]
            const near = Math.abs(offset) <= 2
            return (
              <button
                key={cover.slug}
                type="button"
                className={`hero1-sleeve${i === index ? ' is-on' : ''}${cover.soon ? ' is-soon' : ''}`}
                data-i={i}
                aria-label={cover.soon ? `${cover.catalog} ${cover.title}. ${copy.soon}` : `${cover.catalog} ${cover.title}`}
                aria-disabled={cover.soon || undefined}
                aria-current={i === index ? 'true' : undefined}
                tabIndex={i === index ? 0 : -1}
                style={{
                  transform: `translate(-50%, -50%) translateX(${offset * 54}%) rotateY(${rot}deg) scale(${scale})`,
                  zIndex: 40 - Math.round(Math.abs(offset)),
                  // Motion is driven frame by frame by the spring loop;
                  // a CSS transition here would restart on every step and
                  // bring back the old click-by-click feel.
                  transition: 'none',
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
                    fetchPriority={i === index ? 'high' : 'low'}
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
        <button type="button" className="hero1-arrow" aria-label={copy.prev} disabled={pos <= 0} onClick={() => go(heading() - 1, 'flick')}>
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
          onChange={(e) => {
            // Scrubbing the slider moves the crate directly, no glide.
            const val = Number(e.target.value)
            stopLoop()
            vRef.current = 0
            targetRef.current = val
            xRef.current = val
            paint()
            commitPos(val)
          }}
        />
        <button type="button" className="hero1-arrow" aria-label={copy.next} disabled={pos >= last} onClick={() => go(heading() + 1, 'flick')}>
          ›
        </button>
      </div>
      <div className="hero1-ends" aria-hidden="true">
        <span>{items[playable[0]].date}</span>
        <span>{items[playable[last]].date}</span>
      </div>
      <div className="hero1-jumps" role="group" aria-label={copy.label}>
        <button type="button" className="hero1-chip" disabled={pos <= 0} onClick={() => jump(heading() - 10)}>
          <b>{copy.back10}</b>
        </button>
        <button type="button" className="hero1-chip" disabled={pos <= 0} onClick={() => jump(0)}>
          <b>{copy.home}</b>
        </button>
        <button type="button" className="hero1-chip" disabled={pos >= last} onClick={() => jump(last)}>
          <b>{copy.end}</b>
        </button>
        <button type="button" className="hero1-chip" disabled={pos >= last} onClick={() => jump(heading() + 10)}>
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
