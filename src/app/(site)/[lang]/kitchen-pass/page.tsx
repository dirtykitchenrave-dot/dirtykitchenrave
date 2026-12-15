import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { isLang, type Lang } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { todayIso } from '@/lib/format'
import { LINKS } from '@/lib/site'
import { pageMeta } from '@/lib/view'

export const revalidate = 3600

type Props = { params: Promise<{ lang: string }> }

/**
 * The Kitchen Pass windows (lib/funnel kitchenPassOpen, with the dates
 * kept visible here): open until 24 Dec 2026, closed to new subscribers
 * after that, reopening 5 Feb 2027. A closed Pass renders no buy link
 * and no email form — there is no mailing-list provider yet, so there
 * is nothing honest to collect an address into.
 */
type WindowState = 'december' | 'closed' | 'reopened'

function windowState(today = todayIso()): WindowState {
  if (today <= '2026-12-24') return 'december'
  if (today < '2027-02-05') return 'closed'
  return 'reopened'
}

const COPY: Record<
  Lang,
  {
    description: string
    lead: string
    status: Record<WindowState, string>
    priceTitle: string
    price: string
    priceText: string
    includedTitle: string
    included: string[]
    excludedTitle: string
    excluded: string[]
    timingTitle: string
    timing: string
    browse: string
  }
> = {
  en: {
    description:
      "The Kitchen Pass is Dirty Kitchen Rave's £10-a-month Bandcamp subscription: every new release, monthly only, Universal Breaks Vol. 1 the sole back-catalogue inclusion.",
    lead: 'Every new Dirty Kitchen Rave release, direct from the label on Bandcamp, for £10 a month.',
    status: {
      december:
        'Soft launch: open to new subscribers from 8 to 24 December 2026. It then closes to new subscribers and reopens on 5 February 2027.',
      closed: 'Closed to new subscribers right now. It reopens on 5 February 2027.',
      reopened: 'Open to new subscribers. The Kitchen Pass reopened on 5 February 2027.',
    },
    priceTitle: 'The price',
    price: '£10 a month',
    priceText: 'Monthly only, through Bandcamp. One subscription, one monthly price.',
    includedTitle: 'What is included',
    included: [
      'All new Dirty Kitchen Rave releases.',
      'The complete Universal Breaks Vol. 1 — the sole back-catalogue release included.',
    ],
    excludedTitle: 'What is not included',
    excluded: [
      'The rest of the back catalogue. Older releases are sold separately, release by release.',
      'Day-one Bandcamp delivery while a release is in its Beatport exclusive (see timing below).',
    ],
    timingTitle: 'When each release arrives',
    timing:
      'New releases run a two-week Beatport exclusive first. Where applicable, the Bandcamp and Kitchen Pass route follows from day 15, when that exclusive lifts. So the Pass means every new release — not a promise that Bandcamp has it on Beatport day one.',
    browse: 'Browse the releases',
  },
  es: {
    description:
      'The Kitchen Pass es la suscripción de Dirty Kitchen Rave en Bandcamp por 10 £ al mes: todos los lanzamientos nuevos, solo mensual, con Universal Breaks Vol. 1 como único disco anterior incluido.',
    lead: 'Todos los lanzamientos nuevos de Dirty Kitchen Rave, directos del sello en Bandcamp, por 10 £ al mes.',
    status: {
      december:
        'Lanzamiento suave: abierto a nuevas suscripciones del 8 al 24 de diciembre de 2026. Después se cierra a nuevas suscripciones y reabre el 5 de febrero de 2027.',
      closed: 'Cerrado a nuevas suscripciones ahora mismo. Reabre el 5 de febrero de 2027.',
      reopened: 'Abierto a nuevas suscripciones. The Kitchen Pass reabrió el 5 de febrero de 2027.',
    },
    priceTitle: 'El precio',
    price: '10 £ al mes',
    priceText: 'Solo mensual, a través de Bandcamp. Una suscripción, un precio mensual.',
    includedTitle: 'Qué incluye',
    included: [
      'Todos los lanzamientos nuevos de Dirty Kitchen Rave.',
      'Universal Breaks Vol. 1 completo, el único disco del catálogo anterior incluido.',
    ],
    excludedTitle: 'Qué no incluye',
    excluded: [
      'El resto del catálogo anterior. Los lanzamientos antiguos se venden por separado, disco a disco.',
      'La entrega en Bandcamp el primer día mientras un lanzamiento está en su exclusiva de Beatport (mira los tiempos abajo).',
    ],
    timingTitle: 'Cuándo llega cada lanzamiento',
    timing:
      'Los lanzamientos nuevos pasan primero por dos semanas de exclusiva en Beatport. Cuando corresponde, la ruta de Bandcamp y The Kitchen Pass llega a partir del día 15, al terminar esa exclusiva. Es decir: el Pass incluye todos los lanzamientos nuevos, pero no promete que Bandcamp lo tenga el primer día de Beatport.',
    browse: 'Ver los lanzamientos',
  },
  de: {
    description:
      'The Kitchen Pass ist das Bandcamp-Abo von Dirty Kitchen Rave für £10 im Monat: jedes neue Release, nur monatlich, mit Universal Breaks Vol. 1 als einziger Veröffentlichung aus dem Backkatalog.',
    lead: 'Jedes neue Release von Dirty Kitchen Rave, direkt vom Label auf Bandcamp, für £10 im Monat.',
    status: {
      december:
        'Soft Launch: für neue Abonnentinnen und Abonnenten vom 8. bis zum 24. Dezember 2026 geöffnet. Danach schließt er für neue Abos und öffnet am 5. Februar 2027 wieder.',
      closed: 'Gerade für neue Abos geschlossen. Er öffnet am 5. Februar 2027 wieder.',
      reopened: 'Für neue Abos geöffnet. The Kitchen Pass hat am 5. Februar 2027 wieder geöffnet.',
    },
    priceTitle: 'Der Preis',
    price: '£10 im Monat',
    priceText: 'Nur monatlich, über Bandcamp. Ein Abo, ein Monatspreis.',
    includedTitle: 'Was enthalten ist',
    included: [
      'Alle neuen Releases von Dirty Kitchen Rave.',
      'Universal Breaks Vol. 1 komplett, die einzige enthaltene Veröffentlichung aus dem Backkatalog.',
    ],
    excludedTitle: 'Was nicht enthalten ist',
    excluded: [
      'Der Rest des Backkatalogs. Ältere Releases werden einzeln verkauft, Release für Release.',
      'Die Bereitstellung auf Bandcamp am ersten Tag, solange ein Release in der Beatport-Exklusivphase ist (siehe Zeitablauf unten).',
    ],
    timingTitle: 'Wann jedes Release ankommt',
    timing:
      'Neue Releases laufen zuerst zwei Wochen exklusiv auf Beatport. Wo es zutrifft, folgt der Weg über Bandcamp und The Kitchen Pass ab Tag 15, wenn diese Exklusivphase endet. Der Pass bedeutet also jedes neue Release, aber kein Versprechen, dass Bandcamp es schon am ersten Beatport-Tag hat.',
    browse: 'Die Releases ansehen',
  },
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!isLang(lang)) return {}
  const d = getDictionary(lang)
  return pageMeta(lang, '/kitchen-pass', d.pass.title, COPY[lang].description)
}

export default async function KitchenPassPage({ params }: Props) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  const d = getDictionary(lang)
  const t = COPY[lang]
  const state = windowState()
  const open = state !== 'closed'

  return (
    <>
      <section className="pad ffa-pass-hero">
        <h1 className="page-title">{d.pass.title}</h1>
        <p className="lead" style={{ marginTop: '1.5rem' }}>
          {t.lead}
        </p>
        <p className="ffa-pass-status" data-window={state}>
          {t.status[state]}
        </p>
        <div className="btns" style={{ marginTop: '1.5rem' }}>
          {open ? (
            <a
              className="btn dark"
              href={LINKS.kitchenPass}
              target="_blank"
              rel="noopener noreferrer"
              data-dkr-event="kitchen_pass_subscribe_click"
              data-dkr-placement="kitchen_pass_page"
              data-dkr-platform="bandcamp"
              data-dkr-window="open"
              data-dkr-language={lang}
            >
              {d.pass.cta}
            </a>
          ) : null}
          <Link
            className={open ? 'btn ghost' : 'btn dark'}
            href={`/${lang}/releases`}
            data-dkr-event="nav_click"
            data-dkr-placement="kitchen_pass_page_releases"
            data-dkr-window={open ? 'open' : 'closed'}
            data-dkr-language={lang}
          >
            {t.browse}
          </Link>
        </div>
      </section>
      <section className="pad ffa-pass-grid">
        <div>
          <h2 className="ffa-pass-h">{t.priceTitle}</h2>
          <p className="ffa-pass-price">{t.price}</p>
          <p>{t.priceText}</p>
        </div>
        <div>
          <h2 className="ffa-pass-h">{t.includedTitle}</h2>
          <ul className="ffa-pass-list">
            {t.included.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="ffa-pass-h">{t.excludedTitle}</h2>
          <ul className="ffa-pass-list">
            {t.excluded.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="ffa-pass-h">{t.timingTitle}</h2>
          <p>{t.timing}</p>
        </div>
      </section>
      {open ? (
        <section className="pad">
          <p className="lead">{t.status[state]}</p>
          <p style={{ marginTop: '1.2rem' }}>
            <a
              className="btn"
              href={LINKS.kitchenPass}
              target="_blank"
              rel="noopener noreferrer"
              data-dkr-event="kitchen_pass_subscribe_click"
              data-dkr-placement="kitchen_pass_page_footer"
              data-dkr-platform="bandcamp"
              data-dkr-window="open"
              data-dkr-language={lang}
            >
              {d.pass.cta}
            </a>
          </p>
        </section>
      ) : null}
    </>
  )
}
