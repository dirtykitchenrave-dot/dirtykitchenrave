'use client'

import { useEffect } from 'react'
import { ANALYTICS_FIELDS, trackDkrEvent, type AnalyticsFields } from '@/lib/analytics'

/**
 * One global listener for every funnel event on the site, so server
 * components only need data attributes:
 *
 *   data-dkr-event="buy_click"            (required, on the clickable)
 *   data-dkr-placement="sticky_player"    (optional, all of these)
 *   data-dkr-platform="bandcamp"
 *   data-dkr-catalogue="DKR0380"
 *   data-dkr-release="<release-slug>"
 *   data-dkr-window="open"
 *   data-dkr-language="en"
 *
 * Forms use data-dkr-form-event="booking_submit" on the <form> itself,
 * with the same optional fields. Field VALUES are never read.
 *
 * Client code that has no element to hang attributes on (search, filters)
 * can dispatch:
 *   window.dispatchEvent(new CustomEvent('dkr:analytics', {
 *     detail: { event: 'filter_change', placement: 'releases' },
 *   }))
 * Only `event` plus the allowlisted string fields are read from the
 * detail; everything else is ignored.
 *
 * Consent, the allowlist and the no-personal-data rules all live in
 * trackDkrEvent (src/lib/analytics.ts). This component never calls
 * preventDefault: measurement rides along with the click, it does not
 * gate navigation.
 */

function fieldsFromElement(el: Element): AnalyticsFields {
  const fields: AnalyticsFields = {}
  for (const key of ANALYTICS_FIELDS) {
    const value = el.getAttribute(`data-dkr-${key}`)
    if (value) fields[key] = value
  }
  return withLanguage(fields)
}

function withLanguage(fields: AnalyticsFields): AnalyticsFields {
  if (fields.language) return fields
  const lang = document.documentElement.lang
  return lang === 'en' || lang === 'es' || lang === 'de' ? { ...fields, language: lang } : fields
}

export default function AnalyticsEvents() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target
      if (!(target instanceof Element)) return
      const el = target.closest('[data-dkr-event]')
      const event = el?.getAttribute('data-dkr-event')
      if (el && event) trackDkrEvent(event, fieldsFromElement(el))
    }

    const onSubmit = (e: SubmitEvent) => {
      const form = e.target
      if (!(form instanceof HTMLFormElement)) return
      const event = form.getAttribute('data-dkr-form-event')
      // Attributes only. The form's field values are never touched.
      if (event) trackDkrEvent(event, fieldsFromElement(form))
    }

    const onCustom = (e: Event) => {
      const detail = (e as CustomEvent<unknown>).detail
      if (!detail || typeof detail !== 'object') return
      const record = detail as Record<string, unknown>
      if (typeof record.event !== 'string') return
      const fields: AnalyticsFields = {}
      for (const key of ANALYTICS_FIELDS) {
        const value = record[key]
        if (typeof value === 'string') fields[key] = value
      }
      trackDkrEvent(record.event, withLanguage(fields))
    }

    document.addEventListener('click', onClick)
    document.addEventListener('submit', onSubmit)
    window.addEventListener('dkr:analytics', onCustom)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('submit', onSubmit)
      window.removeEventListener('dkr:analytics', onCustom)
    }
  }, [])

  return null
}
