import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { isLang } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { artistNames, getCatalog, latestRelease } from '@/lib/catalog'
import { joinNames } from '@/lib/format'
import { kitchenPassOpen } from '@/lib/funnel'
import { LINKS, SITE } from '@/lib/site'
import { pageMeta } from '@/lib/view'

export const revalidate = 3600

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!isLang(lang)) return {}
  const d = getDictionary(lang)
  return pageMeta(lang, '/links', d.links.title, d.links.description)
}

/** Replacement for the label's Linktree: the URL to put in the Instagram / TikTok bio. */
export default async function LinksPage({ params }: Props) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  const d = getDictionary(lang)
  const c = await getCatalog()
  const latest = latestRelease(c)
  const passOpen = kitchenPassOpen()

  const ext = [
    { label: 'Beatport', platform: 'beatport', sub: d.channels.beatport, href: LINKS.beatport },
    { label: 'Bandcamp', platform: 'bandcamp', sub: d.channels.bandcamp, href: LINKS.bandcamp },
    { label: 'Spotify', platform: 'spotify', sub: d.channels.spotify, href: LINKS.spotify },
    { label: 'SoundCloud', platform: 'soundcloud', sub: d.channels.soundcloud, href: LINKS.soundcloud },
    { label: 'Podcast', platform: 'apple_podcasts', sub: d.channels.podcast, href: LINKS.podcast },
    { label: 'Twitch', platform: 'twitch', sub: 'afghan_headspin', href: LINKS.twitch },
    { label: 'Discord', platform: 'discord', sub: d.channels.discord, href: LINKS.discord },
    { label: d.shop.merch, platform: 'fourthwall', sub: 'Fourthwall', href: LINKS.merch },
    { label: d.shop.eu, platform: 'deejayskin', sub: 'Deejayskin', href: LINKS.merchEu },
    { label: d.shop.vinyl, platform: 'elasticstage', sub: 'Elasticstage', href: LINKS.vinyl },
    { label: d.nav.demos, platform: 'labelradar', sub: 'LabelRadar', href: LINKS.demos },
    { label: 'Instagram', platform: 'instagram', sub: '@dirtykitchenrave', href: LINKS.instagram },
    { label: 'TikTok', platform: 'tiktok', sub: '@dirtykitchenrave', href: LINKS.tiktok },
    { label: 'YouTube', platform: 'youtube', sub: 'Dirty Kitchen Rave', href: LINKS.youtube },
    { label: 'Facebook', platform: 'facebook', sub: 'dirtykitchenrave', href: LINKS.facebook },
    { label: 'WhatsApp', platform: 'whatsapp', sub: '+44 7590 630773', href: LINKS.whatsapp },
    { label: lang === 'de' ? 'E-Mail' : lang === 'es' ? 'Correo' : 'Email', platform: 'email', sub: SITE.contactEmail, href: SITE.contactEmail ? `mailto:${SITE.contactEmail}` : '' },
  ].filter((l) => l.href)

  return (
    <section className="pad" style={{ background: 'var(--naranja)', borderBottom: 0 }}>
      <h1 className="page-title" style={{ textAlign: 'center', marginBottom: '2rem' }}>
        Dirty Kitchen Rave
      </h1>
      <nav className="linkstack" aria-label={d.links.title}>
        {latest && (
          <Link
            className="hot"
            href={`/${lang}/releases/${latest.slug}`}
            data-dkr-event="release_click"
            data-dkr-placement="links_hub_latest"
            data-dkr-catalogue={latest.catalog || undefined}
            data-dkr-release={latest.slug}
            data-dkr-language={lang}
          >
            <span>
              {latest.title}
              <br />
              <small>
                {d.links.latest}: {joinNames(artistNames(c, latest, lang), lang)}
              </small>
            </span>
            <span aria-hidden="true">→</span>
          </Link>
        )}
        {/* The Pass was missing from the bio hub entirely. It goes to the
            dedicated page, which is window-aware: closed means no buy link. */}
        <Link
          href={`/${lang}/kitchen-pass`}
          data-dkr-event="kitchen_pass_click"
          data-dkr-placement="links_hub"
          data-dkr-window={passOpen ? 'open' : 'closed'}
          data-dkr-language={lang}
        >
          <span>
            {d.pass.title}
            <br />
            <small>{passOpen ? d.pass.shopText : d.pass.closedShort}</small>
          </span>
          <span aria-hidden="true">→</span>
        </Link>
        <Link
          href={`/${lang}/releases`}
          data-dkr-event="nav_click"
          data-dkr-placement="links_hub_releases"
          data-dkr-language={lang}
        >
          <span>{d.nav.releases}</span>
          <span aria-hidden="true">→</span>
        </Link>
        <Link
          href={`/${lang}/search`}
          data-dkr-event="nav_click"
          data-dkr-placement="links_hub_search"
          data-dkr-language={lang}
        >
          <span>{lang === 'de' ? 'Suche' : lang === 'es' ? 'Buscar' : 'Search'}</span>
          <span aria-hidden="true">→</span>
        </Link>
        <Link
          href={`/${lang}/booking`}
          data-dkr-event="nav_click"
          data-dkr-placement="links_hub_booking"
          data-dkr-language={lang}
        >
          <span>
            {d.nav.booking}
            <br />
            <small>{d.booking.linksSub}</small>
          </span>
          <span aria-hidden="true">→</span>
        </Link>
        {ext.map((l) => (
          <a
            key={l.platform}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            data-dkr-event="outbound_click"
            data-dkr-placement="links_hub"
            data-dkr-platform={l.platform}
            data-dkr-language={lang}
          >
            <span>
              {l.label}
              <br />
              <small>{l.sub}</small>
            </span>
            <span aria-hidden="true">↗</span>
          </a>
        ))}
      </nav>
    </section>
  )
}
