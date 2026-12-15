import type { Lang } from '@/i18n/config'
import { getDictionary, type Dictionary } from '@/i18n/dictionaries'
import { kitchenPassOpen } from '@/lib/funnel'
import { LINKS } from '@/lib/site'

/** Flat shop icons, same pattern as the vinyl, tee and EU cards below.
 * Exported: the Kitchen Pass band uses the same badge. */
export function PassIcon() {
  return (
    <svg className="tee" viewBox="0 0 200 200" aria-hidden="true">
      <rect x="40" y="25" width="120" height="155" rx="10" fill="#101113" />
      <rect x="82" y="38" width="36" height="8" rx="4" fill="#FAFAF8" />
      <rect x="40" y="58" width="120" height="14" fill="#FF5B14" />
      <text x="100" y="112" textAnchor="middle" fontFamily="Archivo Variable" fontWeight="900" fontSize="26" fill="#FF5B14">
        DKR
      </text>
      <text x="100" y="140" textAnchor="middle" fontFamily="Archivo Variable" fontWeight="900" fontSize="16" fill="#FAFAF8">
        PASS
      </text>
      <rect x="68" y="154" width="64" height="6" fill="#26272b" />
    </svg>
  )
}

function DigitalIcon() {
  return (
    <svg className="tee" viewBox="0 0 200 200" aria-hidden="true">
      <rect x="52" y="22" width="118" height="118" fill="#FF5B14" />
      <rect x="37" y="37" width="118" height="118" fill="#26272b" />
      <rect x="22" y="52" width="118" height="118" fill="#101113" />
      <circle cx="81" cy="111" r="30" fill="#FF5B14" />
      <polygon points="72,96 72,126 98,111" fill="#FAFAF8" />
    </svg>
  )
}

/** A real catalogue cover, supplied by /shop from catalogue data only. */
export interface ShopCover {
  src: string
  title: string
  catalog: string | null
}

/** Merch / vinyl / EU store grid from proposal 05 (home + /shop).
 * Icons are kept as they are. `covers` is optional because the homepage
 * usage is not owned here: /shop supplies verified Bandcamp covers and the
 * homepage renders exactly as before. No price is shown except the Kitchen
 * Pass price already in the dictionary. */
export default function ShopGrid({
  d,
  lang,
  covers,
  placement = 'shop_grid',
}: {
  d: Dictionary
  lang?: Lang
  covers?: ShopCover[]
  placement?: string
}) {
  const open = kitchenPassOpen()
  // The homepage passes no lang yet; dictionaries are singletons, so the
  // language is recovered by identity (a label check would miss German,
  // whose shop label need not differ from the English one).
  const language: Lang = lang ?? (d === getDictionary('de') ? 'de' : d === getDictionary('es') ? 'es' : 'en')
  const es = language === 'es'
  const c =
    language === 'de'
      ? {
          passTag: 'Bandcamp · monatliches Abo',
          digitalTag: 'Digital · Bandcamp',
          digitalText: 'Kauf DKR-Releases direkt auf Bandcamp.',
          coversNote: 'Jetzt auf Bandcamp',
          vinylTag: 'Vinyl · Elastic Stage',
          vinylNote: 'Ein Link zu diesem Release, nicht zum gesamten Vinyl-Sortiment.',
          merchTag: 'Kleidung · Fourthwall-Shop (GBP)',
          euTag: 'Europa · Deejayskin',
        }
      : es
        ? {
            passTag: 'Bandcamp · suscripción mensual',
            digitalTag: 'Digital · Bandcamp',
            digitalText: 'Compra lanzamientos de DKR directos en Bandcamp.',
            coversNote: 'En Bandcamp ahora',
            vinylTag: 'Vinilo · Elastic Stage',
            vinylNote: 'Enlace a ese lanzamiento, no a todo el vinilo del sello.',
            merchTag: 'Ropa · tienda Fourthwall (GBP)',
            euTag: 'Europa · Deejayskin',
          }
        : {
            passTag: 'Bandcamp · monthly subscription',
            digitalTag: 'Digital · Bandcamp',
            digitalText: 'Buy DKR releases direct on Bandcamp.',
            coversNote: 'On Bandcamp now',
            vinylTag: 'Vinyl · Elastic Stage',
            vinylNote: 'A link to that release, not the full vinyl range.',
            merchTag: 'Clothing · Fourthwall shop (GBP)',
            euTag: 'Europe · Deejayskin',
          }
  const tag = (label: string) => (
    <div className="tags" style={{ marginTop: 0 }}>
      <span>{label}</span>
    </div>
  )
  return (
    <div className="shop">
      {open ? (
        <a
          className="item"
          id="kitchen-pass"
          href={LINKS.kitchenPass}
          target="_blank"
          rel="noopener noreferrer"
          data-dkr-event="kitchen_pass_subscribe_click"
          data-dkr-placement={placement}
          data-dkr-platform="bandcamp"
          data-dkr-window="open"
        >
          <div className="img">
            <PassIcon />
          </div>
          <h3>{d.pass.title}</h3>
          {tag(c.passTag)}
          <p>{d.pass.shopText}</p>
        </a>
      ) : (
        <div className="item" id="kitchen-pass">
          <div className="img">
            <PassIcon />
          </div>
          <h3>{d.pass.title}</h3>
          {tag(c.passTag)}
          <p>{d.pass.closedShort}</p>
        </div>
      )}
      <a
        className="item"
        href={LINKS.bandcamp}
        target="_blank"
        rel="noopener noreferrer"
        data-dkr-event="shop_click"
        data-dkr-placement={placement}
        data-dkr-platform="bandcamp"
      >
        <div className="img">
          <DigitalIcon />
        </div>
        <h3>{d.shop.digital}</h3>
        {tag(c.digitalTag)}
        <p>{c.digitalText}</p>
        {covers?.length ? (
          <>
            <p className="c-shop-covers-note">{c.coversNote}</p>
            <div className="c-shop-covers">
              {covers.map((cover) => (
                <img
                  key={cover.src}
                  src={cover.src}
                  alt={cover.catalog ? `${cover.catalog} ${cover.title}` : cover.title}
                  loading="lazy"
                  width={250}
                  height={250}
                />
              ))}
            </div>
          </>
        ) : null}
      </a>
      <a
        className="item"
        href={LINKS.vinyl}
        target="_blank"
        rel="noopener noreferrer"
        data-dkr-event="shop_click"
        data-dkr-placement={placement}
        data-dkr-platform="elastic_stage"
      >
        <div className="img">
          <svg className="tee" viewBox="0 0 200 200" aria-hidden="true">
            <rect x="20" y="20" width="130" height="160" fill="#101113" />
            <circle cx="130" cy="100" r="62" fill="#26272b" />
            <circle cx="130" cy="100" r="18" fill="#FF5B14" />
            <circle cx="130" cy="100" r="3" fill="#FAFAF8" />
          </svg>
        </div>
        <h3>{d.shop.vinyl}</h3>
        {tag(c.vinylTag)}
        <p>
          {d.shop.vinylText} {c.vinylNote}
        </p>
      </a>
      <a
        className="item"
        href={LINKS.merch}
        target="_blank"
        rel="noopener noreferrer"
        data-dkr-event="shop_click"
        data-dkr-placement={placement}
        data-dkr-platform="fourthwall"
      >
        <div className="img">
          <svg className="tee" viewBox="0 0 200 200" aria-hidden="true">
            <path
              d="M60 20 L85 30 Q100 42 115 30 L140 20 L185 50 L165 85 L145 75 L145 185 L55 185 L55 75 L35 85 L15 50Z"
              fill="#101113"
            />
            <text x="100" y="118" textAnchor="middle" fontFamily="Archivo Variable" fontWeight="900" fontSize="26" fill="#FF5B14">
              DKR
            </text>
          </svg>
        </div>
        <h3>{d.shop.merch}</h3>
        {tag(c.merchTag)}
        <p>{d.shop.merchText}</p>
      </a>
      <a
        className="item"
        href={LINKS.merchEu}
        target="_blank"
        rel="noopener noreferrer"
        data-dkr-event="shop_click"
        data-dkr-placement={placement}
        data-dkr-platform="deejayskin"
      >
        <div className="img">
          <svg className="tee" viewBox="0 0 200 200" aria-hidden="true">
            <rect x="30" y="40" width="140" height="120" rx="8" fill="#101113" />
            <circle cx="100" cy="100" r="42" fill="#26272b" />
            <text x="100" y="108" textAnchor="middle" fontFamily="Archivo Variable" fontWeight="900" fontSize="22" fill="#FF5B14">
              DKR
            </text>
          </svg>
        </div>
        <h3>{d.shop.eu}</h3>
        {tag(c.euTag)}
        <p>{d.shop.euText}</p>
      </a>
    </div>
  )
}
