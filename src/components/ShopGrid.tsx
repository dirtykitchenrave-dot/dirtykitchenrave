import type { Dictionary } from '@/i18n/dictionaries'
import { kitchenPassOpen } from '@/lib/funnel'
import { LINKS } from '@/lib/site'

/** Flat shop icons, same pattern as the vinyl, tee and EU cards below. */
function PassIcon() {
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

/** Merch / vinyl / EU store grid from proposal 05 (home + /shop). */
export default function ShopGrid({ d }: { d: Dictionary }) {
  const open = kitchenPassOpen()
  return (
    <div className="shop">
      {open ? (
        <a className="item" id="kitchen-pass" href={LINKS.kitchenPass} target="_blank" rel="noopener noreferrer">
          <div className="img">
            <PassIcon />
          </div>
          <h3>{d.pass.title}</h3>
          <p>{d.pass.shopText}</p>
        </a>
      ) : (
        <div className="item" id="kitchen-pass">
          <div className="img">
            <PassIcon />
          </div>
          <h3>{d.pass.title}</h3>
          <p>{d.pass.closedShort}</p>
        </div>
      )}
      <a className="item" href={LINKS.bandcamp} target="_blank" rel="noopener noreferrer">
        <div className="img">
          <DigitalIcon />
        </div>
        <h3>{d.shop.digital}</h3>
        <p>{d.pass.digitalText}</p>
      </a>
      <a className="item" href={LINKS.vinyl} target="_blank" rel="noopener noreferrer">
        <div className="img">
          <svg className="tee" viewBox="0 0 200 200" aria-hidden="true">
            <rect x="20" y="20" width="130" height="160" fill="#101113" />
            <circle cx="130" cy="100" r="62" fill="#26272b" />
            <circle cx="130" cy="100" r="18" fill="#FF5B14" />
            <circle cx="130" cy="100" r="3" fill="#FAFAF8" />
          </svg>
        </div>
        <h3>{d.shop.vinyl}</h3>
        <p>{d.shop.vinylText}</p>
      </a>
      <a className="item" href={LINKS.merch} target="_blank" rel="noopener noreferrer">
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
        <p>{d.shop.merchText}</p>
      </a>
      <a className="item" href={LINKS.merchEu} target="_blank" rel="noopener noreferrer">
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
        <p>{d.shop.euText}</p>
      </a>
    </div>
  )
}
