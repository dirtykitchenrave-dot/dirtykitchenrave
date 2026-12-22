import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isLang } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { pageMeta } from '@/lib/view'

const DOCS = ['notice', 'privacy', 'cookies'] as const
type Doc = (typeof DOCS)[number]
const isDoc = (v: string): v is Doc => (DOCS as readonly string[]).includes(v)

const TEXT_KEYS = { notice: 'noticeText', privacy: 'privacyText', cookies: 'cookiesText' } as const

type Props = { params: Promise<{ lang: string; doc: string }> }

export function generateStaticParams() {
  return DOCS.map((doc) => ({ doc }))
}

export const dynamicParams = false

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, doc } = await params
  if (!isLang(lang) || !isDoc(doc)) return {}
  const d = getDictionary(lang)
  return { ...pageMeta(lang, `/legal/${doc}`, d.legal[doc], d.legal.meta[doc]), robots: { index: false, follow: true } }
}

/** Legal texts, taken from the dictionaries. */
export default async function LegalPage({ params }: Props) {
  const { lang, doc } = await params
  if (!isLang(lang) || !isDoc(doc)) notFound()
  const d = getDictionary(lang)

  return (
    <>
      <header className="page-head">
        <h1 className="page-title">{d.legal[doc]}</h1>
      </header>
      <section className="pad prose">
        {d.legal[TEXT_KEYS[doc]].map((p) => (
          <p key={p}>{p}</p>
        ))}
      </section>
    </>
  )
}
