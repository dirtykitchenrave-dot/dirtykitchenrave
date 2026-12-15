import { notFound } from 'next/navigation'

/** Any unknown path under /en, /es or /de renders the localized-layout 404. */
export default function CatchAll() {
  return notFound()
}
