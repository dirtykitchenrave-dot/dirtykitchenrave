import '@fontsource-variable/archivo/wdth.css'
import '../../globals.css'
import '../../free-fixes-a.css'
import '../../free-fixes-b.css'
import '../../free-fixes-c.css'
import '../../german-test.css'
import { GoogleAnalytics } from '@next/third-parties/google'
import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import AnalyticsEvents from '@/components/AnalyticsEvents'
import CookieBanner, { CookieSettingsButton } from '@/components/CookieBanner'
import { PlayerProvider } from '@/components/Player'
import { LINKS, SITE } from '@/lib/site'

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID

// Same consent-first gate as the English/Spanish layout: analytics stays
// denied unless the visitor has already opted in.
const GA_CONSENT_DEFAULT_SCRIPT = `(function(){window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;var a='denied',m='denied';try{var p=JSON.parse(localStorage.getItem('dkr_cookie_preferences')||'null');if(p){if(p.analytics===true)a='granted';if(p.marketing===true)m='granted'}}catch(e){}gtag('consent','default',{analytics_storage:a,ad_storage:m,ad_user_data:m,ad_personalization:m,wait_for_update:500});})();`

export const viewport: Viewport = {
  themeColor: '#c7c5c0',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { absolute: 'Dirty Kitchen Rave auf Deutsch | Breaks, Bass und Rave aus London' },
  description:
    'Dirty Kitchen Rave auf Deutsch: Breaks, Disco und House, UK Garage, Drum & Bass, 140 und Electro. Anhören, kaufen und dem Label folgen.',
  applicationName: SITE.name,
  // One German test page, not a full German site, so no hreflang set that
  // would promise German versions of pages that do not exist.
  alternates: { canonical: '/de' },
  robots: SITE.indexable
    ? {
        index: true,
        follow: true,
        googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
      }
    : { index: false, follow: false },
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    locale: 'de_DE',
    url: '/de',
    title: { absolute: 'Dirty Kitchen Rave auf Deutsch' },
    description: 'Breaks, Bass und Rave aus London. NOIX, DJ Kos, neue Releases und The Kitchen Pass.',
  },
  twitter: {
    card: 'summary_large_image',
    title: { absolute: 'Dirty Kitchen Rave auf Deutsch' },
    description: 'Breaks, Bass und Rave aus London. Anhören, kaufen, folgen.',
  },
}

const playerLabels = {
  play: 'Abspielen',
  pause: 'Pause',
  close: 'Player schließen',
  buy: 'Kaufen',
  share: 'Link kopieren',
  copied: 'Link kopiert',
  openSpotify: 'Auf Spotify öffnen',
  searchSpotify: 'Auf Spotify suchen',
  openTidal: 'Auf TIDAL öffnen',
  searchTidal: 'Auf TIDAL suchen',
  openBeatport: 'Auf Beatport ansehen',
  fullTrack: 'Ganzen Track anhören',
  nowPlaying: 'Läuft gerade',
  next: 'Nächster Track',
  prev: 'Vorheriger Track',
}

const cookieLabels = {
  bannerLabel: 'Cookie-Hinweis',
  title: 'Wir nutzen Cookies',
  text: 'Wir nutzen eigene Cookies, damit die Seite funktioniert und sich deine Sprache merkt. Mit deiner Einwilligung nutzen wir außerdem Google Analytics. Du kannst sie akzeptieren, ablehnen oder selbst auswählen.',
  policy: 'Cookie-Richtlinie (Englisch)',
  configure: 'Einstellungen',
  rejectAll: 'Alle ablehnen',
  acceptAll: 'Alle akzeptieren',
  save: 'Auswahl speichern',
  close: 'Schließen',
  settingsTitle: 'Cookie-Einstellungen',
  settingsIntro:
    'Wähle, welche Cookies du akzeptierst. Notwendige Cookies lassen sich nicht abschalten, weil die Seite sie zum Funktionieren braucht.',
  alwaysOn: 'Immer aktiv',
  necessary: 'Notwendige Cookies',
  necessaryText: 'Unverzichtbar für die Seite: deine Sprache und diese Cookie-Auswahl.',
  analytics: 'Analyse-Cookies',
  analyticsText:
    'Google Analytics zählt Besuche und zeigt, wie die Seite genutzt wird, damit wir sie verbessern können. Läuft nur, wenn du es einschaltest.',
  functional: 'Funktionale Cookies',
  functionalText: 'Merken sich deine Einstellungen für ein persönlicheres Erlebnis.',
  marketing: 'Marketing-Cookies',
  marketingText: 'Für relevante Werbung und die Messung von Kampagnen.',
  moreInfo: 'Mehr Informationen in unserer',
}

/**
 * Standalone German test page. Its own root layout so German never becomes
 * a half-translated third site: the catalogue itself stays English, and
 * every route out of here says so where it matters.
 */
export default function GermanLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <head>
        <link rel="alternate" type="application/rss+xml" title="Dirty Kitchen Rave releases" href="/feed.xml" />
        {GA_ID ? <script id="ga-consent-default" dangerouslySetInnerHTML={{ __html: GA_CONSENT_DEFAULT_SCRIPT }} /> : null}
      </head>
      <body>
        <a className="skip" href="#main">
          Zum Inhalt springen
        </a>
        <PlayerProvider lang="de" labels={playerLabels}>
          <header className="de-nav">
            <nav className="de-nav-links" aria-label="Hauptnavigation">
              <Link href="/en/releases">Releases</Link>
              <Link href="/en/artists">Artists</Link>
              <a href="#kitchen-pass">Kitchen Pass</a>
            </nav>
            <Link className="de-logo" href="/de" aria-label="Dirty Kitchen Rave, deutsche Seite">
              {/* Real DKR logo only. */}
              <img src="/logo.png" alt="" width={64} height={64} />
              <span>DKR</span>
            </Link>
            <div className="de-nav-right">
              <div className="lang" aria-label="Sprache">
                <Link href="/en" hrefLang="en">
                  EN
                </Link>
                <Link href="/es" hrefLang="es">
                  ES
                </Link>
                <Link href="/de" hrefLang="de" aria-current="true">
                  DE
                </Link>
              </div>
            </div>
          </header>
          <main id="main">{children}</main>
          <footer className="foot">
            <p className="wordmark" aria-hidden="true">
              Dirty Kitchen Rave
            </p>
            <div>
              <p>DIRTY KITCHEN RAVE, London, UK</p>
              <p className="de-foot-note">
                Diese Seite ist unser deutscher Test. Der vollständige Katalog ist auf Englisch und Spanisch verfügbar.
              </p>
              <nav aria-label="Fußzeile" style={{ marginTop: '.6rem' }}>
                <Link href="/en">English</Link>
                <Link href="/es">Español</Link>
                <Link href="/en/releases">Alle Releases</Link>
                <Link href="/en/channels">Kanäle</Link>
                <a href={LINKS.instagram} target="_blank" rel="noopener noreferrer" data-dkr-event="outbound_click" data-dkr-placement="de_footer" data-dkr-platform="instagram" data-dkr-language="de">
                  Instagram
                </a>
                <a href={LINKS.youtube} target="_blank" rel="noopener noreferrer" data-dkr-event="outbound_click" data-dkr-placement="de_footer" data-dkr-platform="youtube" data-dkr-language="de">
                  YouTube
                </a>
                <a href={LINKS.soundcloud} target="_blank" rel="noopener noreferrer" data-dkr-event="outbound_click" data-dkr-placement="de_footer" data-dkr-platform="soundcloud" data-dkr-language="de">
                  SoundCloud
                </a>
                <Link href="/en/legal/privacy">Datenschutz (Englisch)</Link>
                <Link href="/en/legal/cookies">Cookies (Englisch)</Link>
                <CookieSettingsButton label="Cookie-Einstellungen" />
              </nav>
            </div>
          </footer>
          <CookieBanner lang="en" t={cookieLabels} />
          <AnalyticsEvents />
          {GA_ID && process.env.NODE_ENV === 'production' ? <GoogleAnalytics gaId={GA_ID} /> : null}
        </PlayerProvider>
      </body>
    </html>
  )
}
