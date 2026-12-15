import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ShopGrid, { type ShopCover } from '@/components/ShopGrid'
import { isLang } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getCatalog, releasedReleases, upcomingReleases } from '@/lib/catalog'
import { artworkAt } from '@/lib/format'
import { bandcampEligible } from '@/lib/funnel'
import { LINKS } from '@/lib/site'
import { pageMeta } from '@/lib/view'
import '@/app/free-fixes-c.css'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!isLang(lang)) return {}
  const d = getDictionary(lang)
  // Inline: the dictionary description claims every release, which Bandcamp
  // coverage does not support.
  return pageMeta(
    lang,
    '/shop',
    d.shop.title,
    lang === 'de'
      ? 'Der offizielle Shop von Dirty Kitchen Rave: Kleidung, Vinyl und digitale Releases, mit The Kitchen Pass auf Bandcamp.'
      : lang === 'es'
        ? 'Tienda oficial de Dirty Kitchen Rave: ropa, vinilo y lanzamientos digitales, con The Kitchen Pass en Bandcamp.'
      : 'Official Dirty Kitchen Rave shop: clothing, vinyl and digital releases, with The Kitchen Pass on Bandcamp.',
  )
}

export default async function ShopPage({ params }: Props) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  const d = getDictionary(lang)
  const es = lang === 'es'
  // Computed from catalogue data; the stale catalogue updatedAt is never
  // shown as freshness. Covers are only releases with a verified Bandcamp
  // link past the Beatport exclusive. Tales From The Cowshed is not in the
  // catalogue JSON, so no vinyl cover is claimed from data.
  const catalog = await getCatalog()
  const released = releasedReleases(catalog)
  const upcoming = upcomingReleases(catalog).length
  const onBandcamp = released.filter((r) => bandcampEligible(r.releaseDate) && r.links.bandcamp)
  const covers: ShopCover[] = onBandcamp
    .flatMap((r) => {
      const src = artworkAt(r.artwork, 250)
      return src ? [{ src, title: r.title, catalog: r.catalog }] : []
    })
    .slice(0, 4)
  const c = lang === 'de'
    ? {
        intro: 'Offizielle DKR-Kleidung, Vinyl und digitale Releases.',
        counts: [
          `${released.length} erschienene Veröffentlichungen`,
          ...(upcoming ? [`${upcoming} demnächst`] : []),
          `${onBandcamp.length} direkt auf Bandcamp`,
        ],
        amazonUs: 'Amazon USA',
        amazonUk: 'Amazon Großbritannien',
      }
    : es
    ? {
        intro: 'Ropa oficial de DKR, vinilo y lanzamientos digitales.',
        counts: [
          `${released.length} lanzamientos publicados`,
          ...(upcoming ? [`${upcoming} próximamente`] : []),
          `${onBandcamp.length} directos en Bandcamp`,
        ],
        amazonUs: 'Amazon EE. UU.',
        amazonUk: 'Amazon Reino Unido',
      }
    : {
        intro: 'Official DKR clothing, vinyl and digital releases.',
        counts: [
          `${released.length} releases out`,
          ...(upcoming ? [`${upcoming} coming soon`] : []),
          `${onBandcamp.length} direct on Bandcamp`,
        ],
        amazonUs: 'Amazon US',
        amazonUk: 'Amazon UK',
      }

  return (
    <>
      <header className="page-head orange">
        <h1 className="page-title">{d.shop.title}</h1>
        <p className="lead">{c.intro}</p>
        <p className="c-counts">
          {c.counts.map((count) => (
            <span key={count}>{count}</span>
          ))}
        </p>
      </header>
      <section>
        <ShopGrid d={d} lang={lang} covers={covers} placement="shop" />
      </section>
      <section className="pad">
        <h2 className="big">{d.shop.amazon}</h2>
        <p className="lead" style={{ marginTop: '-1rem', marginBottom: '1.5rem' }}>
          {d.shop.amazonText}
        </p>
        <div className="btns">
          <a
            className="btn ghost"
            href={LINKS.merchUs}
            target="_blank"
            rel="noopener noreferrer"
            data-dkr-event="shop_click"
            data-dkr-placement="shop_amazon"
            data-dkr-platform="amazon_us"
          >
            {c.amazonUs}
          </a>
          <a
            className="btn ghost"
            href={LINKS.merchUk}
            target="_blank"
            rel="noopener noreferrer"
            data-dkr-event="shop_click"
            data-dkr-placement="shop_amazon"
            data-dkr-platform="amazon_uk"
          >
            {c.amazonUk}
          </a>
        </div>
      </section>
    </>
  )
}
