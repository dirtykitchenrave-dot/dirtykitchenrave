import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { isLang, type Lang } from '@/i18n/config'
import { getCatalog, releasedReleases } from '@/lib/catalog'
import { SITE } from '@/lib/site'
import { pageMeta } from '@/lib/view'
import '@/app/free-fixes-c.css'

type Props = { params: Promise<{ lang: string }> }

/**
 * Sync and licensing enquiries only. This page makes no clearance claim:
 * not every track in the catalogue is one-stop, and rights and clearance
 * are confirmed per track before any licence is agreed.
 */
function copy(lang: Lang) {
  return lang === 'de'
    ? {
        title: 'Sync und Lizenzen',
        metaDescription:
          'Sync- und Lizenzanfragen für Tracks von Dirty Kitchen Rave. Rechte und Freigaben werden vor jeder Lizenz für jeden Track einzeln bestätigt.',
        lead: 'Du möchtest einen Track von Dirty Kitchen Rave lizenzieren? Anfragen sind willkommen.',
        body: [
          'Schreib dem Label, welcher Track dich interessiert und wofür du ihn nutzen möchtest. Wir sagen dir, ob genau dieser Track lizenziert werden kann und zu welchen Bedingungen.',
          'Rechte und Freigaben werden vor jeder Lizenz für jeden Track einzeln bestätigt. Nicht der ganze Katalog ist one-stop. Bitte geh bei keinem Track von einer Freigabe aus, bis das Label sie schriftlich bestätigt hat.',
        ],
        boxTitle: 'Was du schicken solltest',
        boxLead: 'Je klarer die erste E-Mail, desto schneller kann das Label antworten:',
        items: [
          'Den Track und, falls du sie hast, die Katalognummer des Releases',
          'Das Projekt und wie du den Track nutzen möchtest',
          'Das Gebiet und die Lizenzdauer, die du brauchst',
          'Bis wann du ihn brauchst',
        ],
        emailCta: 'Dem Label schreiben',
        subject: 'Sync- / Lizenzanfrage: Dirty Kitchen Rave',
        browse: 'Die Releases ansehen',
        released: (n: number) => `${n} erschienene Veröffentlichungen im Katalog`,
      }
    : lang === 'es'
    ? {
        title: 'Sync y licencias',
        metaDescription:
          'Consultas de sync y licencias para temas de Dirty Kitchen Rave. Los derechos y la autorización se confirman tema a tema antes de cualquier licencia.',
        lead: '¿Quieres licenciar un tema de Dirty Kitchen Rave? Las consultas son bienvenidas.',
        body: [
          'Escribe al sello con el tema que te interesa y para qué lo quieres usar. Te diremos si ese tema concreto se puede licenciar y en qué condiciones.',
          'Los derechos y la autorización se confirman tema a tema antes de cualquier licencia. No todo el catálogo es one-stop, así que no des por hecha la autorización de ningún tema hasta que el sello la confirme por escrito.',
        ],
        boxTitle: 'Qué enviar',
        boxLead: 'Cuanto más claro sea el primer email, más rápido podrá responder el sello:',
        items: [
          'El tema y, si lo tienes, el número de catálogo del lanzamiento',
          'El proyecto y el uso que quieres hacer del tema',
          'Territorio y duración de la licencia que necesitas',
          'Cuándo lo necesitas',
        ],
        emailCta: 'Escribir al sello',
        subject: 'Consulta de sync / licencia: Dirty Kitchen Rave',
        browse: 'Ver los lanzamientos',
        released: (n: number) => `${n} lanzamientos publicados en el catálogo`,
      }
    : {
        title: 'Sync & licensing',
        metaDescription:
          'Sync and licensing enquiries for Dirty Kitchen Rave tracks. Rights and clearance are confirmed per track before any licence.',
        lead: 'Want to license a Dirty Kitchen Rave track? Enquiries are welcome.',
        body: [
          'Email the label with the track you are interested in and what you want to use it for. We will tell you whether that specific track can be licensed, and on what terms.',
          'Rights and clearance are confirmed per track before any licence is agreed. Not all of the catalogue is one-stop, so please do not treat any track as cleared until the label has confirmed it in writing.',
        ],
        boxTitle: 'What to send',
        boxLead: 'The clearer the first email, the faster the label can answer:',
        items: [
          'The track, and the release catalogue number if you have it',
          'The project and how you want to use the track',
          'The territory and licence term you need',
          'When you need it by',
        ],
        emailCta: 'Email the label',
        subject: 'Sync / licensing enquiry: Dirty Kitchen Rave',
        browse: 'Browse the releases',
        released: (n: number) => `${n} releases out in the catalogue`,
      }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!isLang(lang)) return {}
  const c = copy(lang)
  return pageMeta(lang, '/sync', c.title, c.metaDescription)
}

export default async function SyncPage({ params }: Props) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  const c = copy(lang)
  const catalog = await getCatalog()
  const released = releasedReleases(catalog).length

  return (
    <>
      <header className="page-head orange">
        <h1 className="page-title">{c.title}</h1>
        <p className="lead">{c.lead}</p>
      </header>
      <section className="pad c-split">
        <div className="prose c-split-body">
          {c.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className="c-counts">
            <span>{c.released(released)}</span>
          </p>
        </div>
        <div className="c-box">
          <h2>{c.boxTitle}</h2>
          <p>{c.boxLead}</p>
          <ul>
            {c.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="btns c-split-actions">
          {SITE.contactEmail ? (
            <a
              className="btn"
              href={`mailto:${SITE.contactEmail}?subject=${encodeURIComponent(c.subject)}`}
              data-dkr-event="sync_email_click"
              data-dkr-placement="sync"
              data-dkr-platform="email"
            >
              {c.emailCta}: {SITE.contactEmail}
            </a>
          ) : null}
          <Link
            className="btn ghost"
            href={`/${lang}/releases`}
            data-dkr-event="nav_click"
            data-dkr-placement="sync"
          >
            {c.browse}
          </Link>
        </div>
      </section>
    </>
  )
}
