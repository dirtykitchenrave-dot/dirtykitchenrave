import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isLang } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { LINKS } from '@/lib/site'
import { pageMeta } from '@/lib/view'
import '@/app/free-fixes-c.css'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!isLang(lang)) return {}
  const d = getDictionary(lang)
  return pageMeta(lang, '/demos', d.demos.title, d.demos.metaDescription)
}

export default async function DemosPage({ params }: Props) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  const d = getDictionary(lang)
  const c =
    lang === 'de'
      ? {
          boxTitle: 'Was du erwarten kannst',
          boxText:
            'Dirty Kitchen Rave hört sich jede Demo an, die über LabelRadar eingeht. Auf dieser Seite wird keine Antwortzeit versprochen.',
        }
      : lang === 'es'
      ? {
          boxTitle: 'Qué esperar',
          boxText:
            'Dirty Kitchen Rave escucha todas las demos que llegan a través de LabelRadar. En esta página no se promete ningún plazo de respuesta.',
        }
      : {
          boxTitle: 'What to expect',
          boxText:
            'Dirty Kitchen Rave listens to every demo sent through LabelRadar. No response time is promised on this page.',
        }

  return (
    <>
      <header className="page-head orange">
        <h1 className="page-title" style={{ fontStretch: '62%', fontSize: 'clamp(4rem,14vw,12rem)' }}>
          {d.demos.title}
        </h1>
        <p className="lead">{d.demos.lead}</p>
      </header>
      <section className="pad c-split">
        <div className="prose c-split-body">
          {d.demos.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="c-box">
          <h2>{c.boxTitle}</h2>
          <p>{c.boxText}</p>
        </div>
        <p className="c-split-actions">
          <a
            className="btn"
            href={LINKS.demos}
            target="_blank"
            rel="noopener noreferrer"
            data-dkr-event="demo_click"
            data-dkr-placement="demos"
            data-dkr-platform="labelradar"
          >
            {d.demos.cta}
          </a>
        </p>
      </section>
    </>
  )
}
