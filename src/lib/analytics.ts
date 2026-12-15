/**
 * Consent-aware Google Analytics events for the DKR funnel.
 *
 * Privacy rules (do not weaken these):
 * - Nothing is sent unless `dkr_cookie_preferences` in localStorage parses
 *   and its `analytics` flag is exactly `true` — the same key CookieBanner
 *   writes. gtag Consent Mode is a second gate, not a substitute: we only
 *   re-assert `analytics_storage: 'granted'` after that check has passed.
 * - Only the allowlisted string fields below can ever be sent. No email
 *   addresses, names, phone numbers, form values, search terms, URLs or
 *   any other personal data. A click is a click, never a sale.
 *
 * Canonical event names (lowercase snake_case, reuse these):
 *   buy_click, kitchen_pass_click (to the dedicated page),
 *   kitchen_pass_subscribe_click (out to Bandcamp), release_click,
 *   outbound_click, nav_click, search, filter_change, booking_submit,
 *   demo_click, channel_click, shop_click
 * `placement` says where on the site it happened (e.g. `sticky_player`,
 * `links_hub`, `footer`); `platform` is a lowercase token (`bandcamp`,
 * `beatport`, `youtube`, …); `catalogue` is the catalogue number,
 * `release` the release slug, `window` the Kitchen Pass window state
 * (`open` / `closed`) and `language` is `en`, `es` or `de`.
 *
 * UTM convention for links TO this site (socials, Shorts descriptions,
 * Bandcamp messages, email — never on internal links, which would
 * overwrite the session source; use `data-dkr-placement` for those):
 *   utm_source   = where the link lives, lowercase: youtube, instagram,
 *                  bandcamp, discord, email, twitch, soundcloud
 *   utm_medium   = the format: shorts, reel, post, description, bio,
 *                  message, newsletter
 *   utm_campaign = catalogue number lowercase for a release push
 *                  (e.g. the release's own catalogue number), otherwise
 *                  the push itself: kitchen-pass, bandcamp-friday, vinyl
 *   utm_content  = the exact spot when one campaign has several links:
 *                  pinned-comment, end-card, header, footer
 * Lowercase and hyphens only, no spaces, no personal data, and one
 * spelling per thing forever (always `youtube`, never `yt` / `YouTube`).
 * Example shape:
 *   /en/kitchen-pass?utm_source=youtube&utm_medium=shorts&utm_campaign=kitchen-pass&utm_content=pinned-comment
 */

export interface AnalyticsFields {
  placement?: string
  platform?: string
  catalogue?: string
  release?: string
  window?: string
  language?: string
}

/** The only fields an event may carry, whatever a caller passes in. */
export const ANALYTICS_FIELDS = ['placement', 'platform', 'catalogue', 'release', 'window', 'language'] as const

const PREFS_KEY = 'dkr_cookie_preferences'
/** GA4 event names: start with a letter, letters/digits/underscores, max 40. */
const EVENT_NAME = /^[a-zA-Z][a-zA-Z0-9_]{0,39}$/

function analyticsConsented(): boolean {
  try {
    const raw = localStorage.getItem(PREFS_KEY)
    if (!raw) return false
    const prefs = JSON.parse(raw) as { analytics?: unknown } | null
    return prefs?.analytics === true
  } catch {
    return false
  }
}

/**
 * One allowlisted field value, or undefined. Strings only, trimmed and
 * capped at GA4's 100-character parameter limit; anything that looks
 * like an email address or a URL is dropped rather than sent.
 */
function cleanField(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const text = value.trim().slice(0, 100)
  if (!text || text.includes('@') || text.includes('://')) return undefined
  return text
}

/** Pick only the allowlisted string fields out of an untrusted object. */
export function allowlistedFields(input: Record<string, unknown>): AnalyticsFields {
  const fields: AnalyticsFields = {}
  for (const key of ANALYTICS_FIELDS) {
    const value = cleanField(input[key])
    if (value) fields[key] = value
  }
  return fields
}

/**
 * Send one funnel event, if — and only if — analytics consent is on.
 * Silently does nothing without consent, without gtag (no GA id, dev),
 * or for a malformed event name. Never throws into the click that
 * triggered it.
 */
export function trackDkrEvent(event: string, fields: AnalyticsFields = {}): void {
  try {
    if (typeof window === 'undefined' || !EVENT_NAME.test(event)) return
    if (!analyticsConsented()) return
    const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag
    if (!gtag) return
    // Second gate: Consent Mode agrees with the stored preference we just
    // checked. Ad storage is CookieBanner's business and is not touched.
    gtag('consent', 'update', { analytics_storage: 'granted' })
    gtag('event', event, allowlistedFields(fields as Record<string, unknown>))
  } catch {
    /* measurement must never break the page */
  }
}
