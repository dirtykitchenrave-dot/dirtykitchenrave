import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Channels from '@/components/Channels'
import PlayCharts from '@/components/PlayCharts'
import { isLang } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { artistsWithCounts, getCatalog, releasedReleases, upcomingReleases } from '@/lib/catalog'
import { todayIso } from '@/lib/format'
import { kitchenPassOpen } from '@/lib/funnel'
import { LABEL_MANAGER_SLUG, LINKS, SITE } from '@/lib/site'
import { TAGLINE } from '@/lib/tagline'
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
  const today = todayIso()
  const passOpen = kitchenPassOpen(today)
  // English entity FAQ from the verified label boilerplate. Counts are live
  // from the catalogue and the Kitchen Pass answer follows the real window,
  // so this can never sell a closed Pass or quote a stale catalogue size.
  // The Best of 2026 track list, the Spotify playlist URL and the sister
  // label line from the source file are left out: the playlist URL there
  // differs from the one the site links to, and the rest needs Jason's word
  // before it becomes public copy.
  const faq: { q: string; a: string }[] = es
    ? []
    : [
        {
          q: 'What is Dirty Kitchen Rave?',
          a: `${TAGLINE} Dirty Kitchen Rave is an independent electronic music label based in London, founded in 2023. The catalogue lists ${catalog.releases.length} releases, ${released} of them out now.`,
        },
        {
          q: 'Who runs Dirty Kitchen Rave?',
          a: 'Jason, who also records and DJs as Afghan Headspin, runs the label alongside his wife Kate.',
        },
        {
          q: 'What kind of music does Dirty Kitchen Rave release?',
          a: 'Breaks and breakbeat, UK garage and bassline, jungle and drum and bass, electro, and 140 and deep dubstep, with the label moving deeper into house and techno. The sound is built for the floor: chopped, heavy and bass-led.',
        },
        {
          q: 'Who are the main Dirty Kitchen Rave artists?',
          a: 'DJ Kos, DJ Brownie, OnDaMiKe, J-Break, WeZ WhaTevR, HOLLO (UK), Kid Ellipsis, Gruv42, Danny Phr3ntic, SL 83, NOIX, Xana, DexterBeat, agentCopy, Ivan Oaks, Lucas and Baktrax, plus label boss Afghan Headspin himself.',
        },
        {
          q: 'Where can I listen to Dirty Kitchen Rave?',
          a: 'On Spotify, Apple Music, YouTube Music, SoundCloud and Beatport, with previews of every catalogue release on this site.',
        },
        {
          q: 'Where can I buy Dirty Kitchen Rave music?',
          a: 'Downloads start on Beatport for a two-week exclusive, then a verified Bandcamp listing leads from day 15 where one exists. Each release page on this site links to the right shop for that release.',
        },
        {
          q: 'What is The Kitchen Pass?',
          a: passOpen
            ? today <= '2026-12-24'
              ? 'The Kitchen Pass is £10 a month on Bandcamp for every new Dirty Kitchen Rave release. The December window is open until 24 December 2026, and it reopens on 5 February 2027. The back catalogue is not included, apart from Universal Breaks Vol. 1.'
              : 'The Kitchen Pass is £10 a month on Bandcamp for every new Dirty Kitchen Rave release. The back catalogue is not included, apart from Universal Breaks Vol. 1.'
            : 'The Kitchen Pass is £10 a month on Bandcamp for every new Dirty Kitchen Rave release. It is closed to new subscribers right now and reopens on 5 February 2027. The back catalogue is not included, apart from Universal Breaks Vol. 1.',
        },
        {
          q: 'How do I send a demo to Dirty Kitchen Rave?',
          a: 'Demos are open through LabelRadar. Find the label there and submit your track.',
        },
        {
          q: 'How do I keep up with new Dirty Kitchen Rave releases?',
          a: 'Follow the label on Instagram (@dirtykitchenrave) and check dirtykitchenrave.com, where new music lands every week.',
        },
      ]
  const faqJsonLd = faq.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faq.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      }
    : null

  return (
    <>
      {faqJsonLd ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      ) : null}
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
      {faq.length ? (
        <section className="pad">
          <h2 className="big">Dirty Kitchen Rave, in short</h2>
          <div className="prose">
            {faq.map((f) => (
              <div key={f.q}>
                <h3>{f.q}</h3>
                <p>{f.a}</p>
              </div>
            ))}
          </div>
          <div className="tags">
            <Link href={`/${lang}/genres/breaks-breakbeat-uk-bass`}>Breaks</Link>
            <Link href={`/${lang}/genres/uk-garage-bassline`}>UK Garage</Link>
            <Link href={`/${lang}/genres/drum-and-bass`}>Jungle and Drum and Bass</Link>
            <Link href={`/${lang}/genres/electro-classic-detroit-modern`}>Electro</Link>
            <Link href={`/${lang}/genres/140-deep-dubstep-grime`}>140</Link>
            <Link href={`/${lang}/kitchen-pass`}>The Kitchen Pass</Link>
            <Link href={`/${lang}/demos`}>Demos</Link>
          </div>
        </section>
      ) : null}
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
