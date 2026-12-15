export const locales = ['en', 'es', 'de'] as const
export type Lang = (typeof locales)[number]
export const defaultLocale: Lang = 'en'

/** BCP 47 locale for Intl date formatting, per site language. */
export const dateLocales: Record<Lang, string> = { en: 'en-GB', es: 'es-ES', de: 'de-DE' }

/** Open Graph locale, per site language. */
export const ogLocales: Record<Lang, string> = { en: 'en_GB', es: 'es_ES', de: 'de_DE' }

/** The other Open Graph locales, for `alternateLocale`. */
export function alternateOgLocales(lang: Lang): string[] {
  return locales.filter((l) => l !== lang).map((l) => ogLocales[l])
}

export function isLang(v: string): v is Lang {
  return (locales as readonly string[]).includes(v)
}

/** Swap the language prefix of a pathname: /en/releases -> /es/releases */
export function switchLangPath(pathname: string, to: Lang): string {
  const parts = pathname.split('/')
  if (parts.length > 1 && isLang(parts[1])) {
    parts[1] = to
    return parts.join('/') || `/${to}`
  }
  return `/${to}${pathname === '/' ? '' : pathname}`
}
