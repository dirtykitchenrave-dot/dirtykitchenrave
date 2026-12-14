import { todayIso } from './format'
import type { Release } from './types'

/** The Kitchen Pass windows (Jason, Dec 2026): open to 24 Dec 2026, closed to
 * new subscribers after that, reopening 5 Feb 2027. Never sell a closed Pass. */
export function kitchenPassOpen(today = todayIso()): boolean {
  return today <= '2026-12-24' || today >= '2027-02-05'
}

/** Day 15 = release date + 14 days, when the Beatport two-week exclusive lifts. */
export function bandcampEligible(releaseDate: string, today = todayIso()): boolean {
  const [y, m, d] = releaseDate.split('-').map(Number)
  if (!y || !m || !d) return false
  const day15 = new Date(Date.UTC(y, m - 1, d + 14)).toISOString().slice(0, 10)
  return today >= day15
}

export interface BuyLink {
  platform: 'Bandcamp' | 'Beatport'
  href: string
}

/** Date-aware primary buy: verified Bandcamp leads from day 15, Beatport
 * during the exclusive. Links come only from catalogue data, never guessed. */
export function primaryBuy(r: Pick<Release, 'releaseDate' | 'links'>): BuyLink | null {
  if (bandcampEligible(r.releaseDate) && r.links.bandcamp) {
    return { platform: 'Bandcamp', href: r.links.bandcamp }
  }
  if (r.links.beatport) return { platform: 'Beatport', href: r.links.beatport }
  return null
}
