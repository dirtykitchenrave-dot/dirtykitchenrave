import Link from 'next/link'
import type { Lang } from '@/i18n/config'
import { getDictionary, type Dictionary } from '@/i18n/dictionaries'
import { kitchenPassOpen } from '@/lib/funnel'
import { LINKS } from '@/lib/site'
import { PassIcon } from './ShopGrid'

/**
 * Window-aware Kitchen Pass band. Open: subscribe on Bandcamp, plus the
 * dedicated page that explains the whole deal. A closed window shows the
 * reopening date and no buy link at all, so the site can never sell a
 * closed Pass — the dedicated page is the only route then.
 *
 * `lang` is optional because existing callers pass only the dictionary;
 * dictionaries are singletons, so the language is recovered by identity.
 */
export default function KitchenPass({ d, lang }: { d: Dictionary; lang?: Lang }) {
  const language: Lang = lang ?? (d === getDictionary('de') ? 'de' : d === getDictionary('es') ? 'es' : 'en')
  const open = kitchenPassOpen()
  const windowState = open ? 'open' : 'closed'
  const details =
    language === 'es'
      ? 'Cómo funciona The Kitchen Pass'
      : language === 'de'
        ? 'So funktioniert The Kitchen Pass'
        : 'How The Kitchen Pass works'
  const smallPrint =
    language === 'es'
      ? 'Solo mensual. El catálogo anterior no está incluido, salvo Universal Breaks Vol. 1.'
      : language === 'de'
        ? 'Nur als Monatsabo. Ältere Releases sind nicht enthalten, außer Universal Breaks Vol. 1.'
        : 'Monthly only. The back catalogue is not included, apart from Universal Breaks Vol. 1.'
  return (
    <section className="pad ffa-pass-band" id="kitchen-pass">
      <div className="ffa-pass-art" aria-hidden="true">
        <PassIcon />
      </div>
      <h2 className="big">{d.pass.title}</h2>
      <p className="lead">{open ? d.pass.openText : d.pass.closedText}</p>
      <p className="ffa-pass-smallprint">{smallPrint}</p>
      <div className="btns" style={{ marginTop: '1.2rem' }}>
        {open ? (
          <a
            className="btn dark"
            href={LINKS.kitchenPass}
            target="_blank"
            rel="noopener noreferrer"
            data-dkr-event="kitchen_pass_subscribe_click"
            data-dkr-placement="kitchen_pass_band"
            data-dkr-platform="bandcamp"
            data-dkr-window={windowState}
            data-dkr-language={language}
          >
            {d.pass.cta}
          </a>
        ) : null}
        <Link
          className={open ? 'btn ghost' : 'btn dark'}
          href={`/${language}/kitchen-pass`}
          data-dkr-event="kitchen_pass_click"
          data-dkr-placement="kitchen_pass_band"
          data-dkr-window={windowState}
          data-dkr-language={language}
        >
          {details}
        </Link>
      </div>
    </section>
  )
}
