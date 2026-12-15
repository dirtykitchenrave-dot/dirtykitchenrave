import Link from 'next/link'
import type { Lang } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { kitchenPassOpen } from '@/lib/funnel'
import { LINKS } from '@/lib/site'
import { CookieSettingsButton } from './CookieBanner'

export default function Footer({ lang, d }: { lang: Lang; d: Dictionary }) {
  const passWindow = kitchenPassOpen() ? 'open' : 'closed'
  const social = [
    { label: 'Instagram', platform: 'instagram', href: LINKS.instagram },
    { label: 'TikTok', platform: 'tiktok', href: LINKS.tiktok },
    { label: 'YouTube', platform: 'youtube', href: LINKS.youtube },
    { label: 'Facebook', platform: 'facebook', href: LINKS.facebook },
    { label: 'SoundCloud', platform: 'soundcloud', href: LINKS.soundcloud },
    { label: 'Spotify', platform: 'spotify', href: LINKS.spotify },
    { label: 'Twitch', platform: 'twitch', href: LINKS.twitch },
    { label: 'Discord', platform: 'discord', href: LINKS.discord },
  ].filter((s) => s.href)

  return (
    <footer className="foot">
      <p className="wordmark" aria-hidden="true">
        Dirty Kitchen Rave
      </p>
      <div>
        <p>DIRTY KITCHEN RAVE, {d.footer.city}</p>
        <nav aria-label={lang === 'de' ? 'Social Media' : 'Social'} style={{ marginTop: '.6rem' }}>
          <Link href={`/${lang}/links`}>{d.links.title}</Link>
          <Link
            href={`/${lang}/kitchen-pass`}
            data-dkr-event="kitchen_pass_click"
            data-dkr-placement="footer"
            data-dkr-window={passWindow}
            data-dkr-language={lang}
          >
            {d.nav.kitchenPass}
          </Link>
          <Link href={`/${lang}/releases`}>{d.nav.releases}</Link>
          <Link
            href={`/${lang}/search`}
            data-dkr-event="nav_click"
            data-dkr-placement="footer_search"
            data-dkr-language={lang}
          >
            {lang === 'es' ? 'Buscar' : lang === 'de' ? 'Suche' : 'Search'}
          </Link>
          <Link href={`/${lang}/flick-book`}>{d.nav.flickBook}</Link>
          <Link href={`/${lang}/channels`}>{d.nav.channels}</Link>
          <Link
            href={`/${lang}/sync`}
            data-dkr-event="nav_click"
            data-dkr-placement="footer_sync"
            data-dkr-language={lang}
          >
            {lang === 'es' ? 'Sync y licencias' : lang === 'de' ? 'Sync und Lizenzen' : 'Sync & licensing'}
          </Link>
          {social.map((s) => (
            <a
              key={s.platform}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              data-dkr-event="outbound_click"
              data-dkr-placement="footer"
              data-dkr-platform={s.platform}
              data-dkr-language={lang}
            >
              {s.label}
            </a>
          ))}
        </nav>
      </div>
      <nav className="legal" aria-labelledby="foot-legal">
        <h2 id="foot-legal">{d.footer.legalTitle}</h2>
        <ul>
          <li>
            <Link href={`/${lang}/legal/notice`}>{d.footer.legal}</Link>
          </li>
          <li>
            <Link href={`/${lang}/legal/privacy`}>{d.footer.privacy}</Link>
          </li>
          <li>
            <Link href={`/${lang}/legal/cookies`}>{d.footer.cookies}</Link>
          </li>
          <li>
            <CookieSettingsButton label={d.footer.cookieSettings} />
          </li>
        </ul>
      </nav>
      <p className="credit">
        {d.footer.madeWith} <span aria-hidden="true">❤️</span> {d.footer.inMurcia} · {d.footer.builtBy}{' '}
        <a href="https://www.eskaladigital.com" target="_blank" rel="noopener noreferrer">
          {d.footer.agency}
        </a>
      </p>
    </footer>
  )
}
