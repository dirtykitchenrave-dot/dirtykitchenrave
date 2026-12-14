import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Channels from '@/components/Channels'
import PlayCharts from '@/components/PlayCharts'
import { isLang } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { artistsWithCounts, getCatalog, releasedReleases, upcomingReleases } from '@/lib/catalog'
import { LABEL_MANAGER_SLUG, LINKS, SITE } from '@/lib/site'
import { pageMeta } from '@/lib/view'
import '@/app/free-fixes-c.css'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!isLang(lang)) return {}
  const d = getDictionary(lang)
  return pageMeta(lang, '/about', d.about.title, d.about.metaDescription)
}

export default async function AboutPage({ params }: Props) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  const d = getDictionary(lang)
  const es = lang === 'es'
  // Computed from catalogue data on every render. The catalogue updatedAt is
  // stale, so it is never shown as a freshness date.
  const catalog = await getCatalog()
  const released = releasedReleases(catalog).length
  const upcoming = upcomingReleases(catalog).length
  const artistCount = artistsWithCounts(catalog).length
  const counts = es
    ? [
        `${released} lanzamientos publicados`,
        ...(upcoming ? [`${upcoming} próximamente`] : []),
        `${artistCount} artistas`,
      ]
    : [
        `${released} releases out`,
        ...(upcoming ? [`${upcoming} coming soon`] : []),
        `${artistCount} artists`,
      ]
  const syncLabel = es ? 'Sync y licencias' : 'Sync & licensing'

  return (
    <>
      <section className="mani">
        <div>
          <p className="quote">{d.about.lead}</p>
        </div>
        <div>
          <h1 className="page-title" style={{ marginBottom: '1.5rem' }}>
            {d.about.title}
          </h1>
          <div className="prose">
            {d.about.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className="tags">
            <Link href={`/${lang}/artists/${LABEL_MANAGER_SLUG}`}>Afghan Headspin</Link>
            <Link href={`/${lang}/releases`}>{d.nav.releases}</Link>
            <Link href={`/${lang}/channels`}>{d.nav.channels}</Link>
            <Link href={`/${lang}/sync`}>{syncLabel}</Link>
          </div>
          <p className="c-counts">
            {counts.map((count) => (
              <span key={count}>{count}</span>
            ))}
          </p>
        </div>
      </section>
      <PlayCharts
        lang={lang}
        labels={{ topArtists: d.about.topArtists, topTracks: d.about.topTracks, noPlays: d.about.noPlays }}
      />
      <section className="pad">
        <h2 className="big">{d.about.contact}</h2>
        <p className="lead" style={{ marginBottom: '1.5rem' }}>
          {d.about.contactText}
        </p>
        <div className="btns">
          <Link className="btn" href={`/${lang}/booking`} data-dkr-event="booking_click" data-dkr-placement="about">
            {d.booking.cta}
          </Link>
          {SITE.contactEmail && (
            <a
              className="btn"
              href={`mailto:${SITE.contactEmail}`}
              data-dkr-event="contact_email_click"
              data-dkr-placement="about"
              data-dkr-platform="email"
            >
              {SITE.contactEmail}
            </a>
          )}
          <a
            className="btn ghost"
            href={LINKS.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            data-dkr-event="channel_click"
            data-dkr-placement="about"
            data-dkr-platform="whatsapp"
          >
            WhatsApp
          </a>
          <a
            className="btn ghost"
            href={LINKS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            data-dkr-event="channel_click"
            data-dkr-placement="about"
            data-dkr-platform="instagram"
          >
            Instagram
          </a>
          <a
            className="btn ghost"
            href={LINKS.discord}
            target="_blank"
            rel="noopener noreferrer"
            data-dkr-event="channel_click"
            data-dkr-placement="about"
            data-dkr-platform="discord"
          >
            Discord
          </a>
        </div>
      </section>
      <Channels d={d} />
    </>
  )
}
