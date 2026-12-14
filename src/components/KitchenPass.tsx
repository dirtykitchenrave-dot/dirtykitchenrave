import type { Dictionary } from '@/i18n/dictionaries'
import { kitchenPassOpen } from '@/lib/funnel'
import { LINKS } from '@/lib/site'

/** Window-aware Kitchen Pass band. A closed window shows the reopening date
 * and no buy link, so the site can never sell a closed Pass. */
export default function KitchenPass({ d }: { d: Dictionary }) {
  const open = kitchenPassOpen()
  return (
    <section className="pad" id="kitchen-pass">
      <h2 className="big">{d.pass.title}</h2>
      <p className="lead">{open ? d.pass.openText : d.pass.closedText}</p>
      {open ? (
        <p style={{ marginTop: '1.2rem' }}>
          <a className="btn" href={LINKS.kitchenPass} target="_blank" rel="noopener noreferrer">
            {d.pass.cta}
          </a>
        </p>
      ) : null}
    </section>
  )
}
