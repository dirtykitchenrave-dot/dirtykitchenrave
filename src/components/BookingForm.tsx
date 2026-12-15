'use client'

import { useActionState, useEffect, useState } from 'react'
import type { Lang } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import type { BookingState } from '@/lib/booking'
import { submitBooking } from '@/lib/booking-action'

const idle: BookingState = { status: 'idle' }

/**
 * Progressive disclosure only. The backend contract is unchanged:
 * readBooking() in lib/booking.ts requires every field below, and the stored
 * BookingRow (lib/admin-data.ts, not owned here) has no nullable booking
 * fields, so nothing is made optional or filled with a placeholder. Step one
 * is the basics; step two holds the remaining required detail, the privacy
 * tick and the submit button, and a server error reopens it.
 */
export default function BookingForm({
  lang,
  t,
  today,
  latest,
}: {
  lang: Lang
  t: Dictionary['booking']
  today: string
  latest: string
}) {
  const [state, action, pending] = useActionState(submitBooking, idle)
  const [detailOpen, setDetailOpen] = useState(false)
  const es = lang === 'es'
  const c =
    lang === 'de'
      ? {
          step1: 'Schritt 1: das Wichtigste',
          step1Note: 'Wer du bist, das Event und wann und wo es stattfindet.',
          step2: 'Schritt 2: Details zum Event',
          step2Note:
            'Das Formular braucht diese Angaben, bevor es abgeschickt werden kann. Wenn du sie jetzt lieber nicht ausfüllen möchtest, schreib dem Label stattdessen eine E-Mail mit den wichtigsten Infos.',
          city: t.city,
        }
      : es
        ? {
            step1: 'Paso 1: lo básico',
            step1Note: 'Quién eres, la fiesta y cuándo y dónde es.',
            step2: 'Paso 2: datos del evento',
            step2Note:
              'El formulario necesita estos datos para poder enviarse. Si prefieres no rellenarlos ahora, escribe al sello por email con lo básico.',
            city: 'Ciudad',
          }
        : {
            step1: 'Step 1: the basics',
            step1Note: 'Who you are, the event, and when and where it is.',
            step2: 'Step 2: event details',
            step2Note:
              'The form needs these details before it can be sent. If you would rather not fill them in now, email the label with the basics instead.',
            city: t.city,
          }

  useEffect(() => {
    if (state.status === 'error') setDetailOpen(true)
  }, [state])

  if (state.status === 'ok') {
    return (
      <div className="book-done" role="status">
        <h2>{t.successTitle}</h2>
        <p>{t.success}</p>
      </div>
    )
  }

  return (
    <form
      className="book-form"
      action={action}
      noValidate
      data-dkr-form-event="booking_submit"
      data-dkr-placement="booking"
    >
      <input type="hidden" name="lang" value={lang} />
      <p className="hp" aria-hidden="true">
        <label>
          {es ? 'Empresa' : lang === 'de' ? 'Firma' : 'Company'}
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </p>

      {state.status === 'error' ? (
        <p className="book-error" role="alert">
          {t.errors[state.code]}
        </p>
      ) : null}

      <h2 className="c-book-step-title">{c.step1}</h2>
      <p className="c-book-step-note">{c.step1Note}</p>

      <div className="pair">
        <label>
          <span className="cap">{t.name}</span>
          <input name="contact_name" type="text" required maxLength={80} autoComplete="name" />
        </label>
        <label>
          <span className="cap">{t.email}</span>
          <input name="contact_email" type="email" required maxLength={160} autoComplete="email" />
        </label>
      </div>

      <div className="pair">
        <label>
          <span className="cap">{t.eventName}</span>
          <input name="event_name" type="text" required maxLength={160} autoComplete="off" />
        </label>
        <label>
          <span className="cap">{t.date}</span>
          <input name="event_date" type="date" required min={today} max={latest} />
        </label>
      </div>

      <div className="pair">
        <label>
          <span className="cap">{c.city}</span>
          <input name="city" type="text" required maxLength={80} autoComplete="address-level2" />
        </label>
        <label>
          <span className="cap">{t.country}</span>
          <input name="country" type="text" required maxLength={80} autoComplete="country-name" />
        </label>
      </div>

      <details
        className="c-book-step"
        open={detailOpen}
        onToggle={(e) => setDetailOpen(e.currentTarget.open)}
      >
        <summary>{c.step2}</summary>
        <div className="c-book-step-fields">
          <p className="c-book-step-note">{c.step2Note}</p>

          <div className="pair">
            <label>
              <span className="cap">{t.phone}</span>
              <input name="contact_phone" type="tel" required maxLength={40} autoComplete="tel" />
            </label>
            <label>
              <span className="cap">{t.organisation}</span>
              <input name="organisation" type="text" required maxLength={120} autoComplete="organization" />
            </label>
          </div>

          <div className="pair">
            <label>
              <span className="cap">{t.venue}</span>
              <input name="venue" type="text" required maxLength={120} autoComplete="off" />
            </label>
            <label>
              <span className="cap">{t.setMinutes}</span>
              <input name="set_minutes" type="number" required min={15} max={480} inputMode="numeric" />
            </label>
          </div>

          <label>
            <span className="cap">{t.fee}</span>
            <input name="fee_offer" type="text" required maxLength={80} placeholder={t.feeHint} autoComplete="off" />
          </label>

          <label>
            <span className="cap">{t.message}</span>
            <textarea name="message" required rows={4} maxLength={1200} placeholder={t.messageHint} />
          </label>

          <label className="check">
            <input name="privacy" type="checkbox" required />
            <span>{t.privacy}</span>
          </label>

          <div className="book-send">
            <button className="btn" type="submit" disabled={pending}>
              {pending ? t.sending : t.submit}
            </button>
          </div>
        </div>
      </details>
    </form>
  )
}
