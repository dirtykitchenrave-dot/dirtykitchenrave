import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import BookingForm from '@/components/BookingForm'
import { isLang } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { addMonths, calendarToday } from '@/lib/booking'
import { SITE } from '@/lib/site'
import { pageMeta } from '@/lib/view'
import '@/app/free-fixes-c.css'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!isLang(lang)) return {}
  const d = getDictionary(lang)
  return pageMeta(lang, '/booking', d.booking.title, d.booking.metaDescription)
}

export default async function BookingPage({ params }: Props) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  const d = getDictionary(lang)
  const today = calendarToday()
  const es = lang === 'es'
  const c = lang === 'de'
    ? {
        emailLead:
          'Du willst lieber kein Formular ausfüllen? Schreib dem Label die wichtigsten Infos: die Veranstaltung, das Datum, die Stadt und was du buchen möchtest.',
        emailCta: 'Dem Label schreiben',
        subject: 'Booking: DIRTY KITCHEN RAVE Labelnacht',
      }
    : es
    ? {
        emailLead:
          '¿Prefieres no rellenar el formulario? Escribe al sello con lo básico: la fiesta, la fecha, la ciudad y qué quieres reservar.',
        emailCta: 'Escribir al sello',
        subject: 'Booking: noche del sello DIRTY KITCHEN RAVE',
      }
    : {
        emailLead:
          'Rather not fill in the form? Email the label with the basics: the event, the date, the city and what you want to book.',
        emailCta: 'Email the label',
        subject: 'Booking: DIRTY KITCHEN RAVE label night',
      }

  return (
    <>
      <header className="page-head orange">
        <h1 className="page-title">{d.booking.title}</h1>
        <p className="lead book-lead">{d.booking.lead}</p>
      </header>
      <section className="pad">
        {SITE.contactEmail ? (
          <div className="c-book-email">
            <p>{c.emailLead}</p>
            <div className="btns">
              <a
                className="btn ghost"
                href={`mailto:${SITE.contactEmail}?subject=${encodeURIComponent(c.subject)}`}
                data-dkr-event="booking_email_click"
                data-dkr-placement="booking"
                data-dkr-platform="email"
              >
                {c.emailCta}: {SITE.contactEmail}
              </a>
            </div>
          </div>
        ) : null}
        <BookingForm lang={lang} t={d.booking} today={today} latest={addMonths(today, 18)} />
      </section>
    </>
  )
}
