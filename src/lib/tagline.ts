/**
 * The label tagline approved by Jason on 15 December 2026, word for word.
 * One home for it, so the home page, about page, metadata and RecordLabel
 * schema can never drift apart. At 157 characters it fits a meta
 * description whole, so nothing is trimmed.
 */
export const TAGLINE =
  'Dirty Kitchen Rave: underground bass music without borders. Breaks, UK garage, jungle, drum and bass, electro and 140, with new DJ-ready releases every week.'

/**
 * English search landings for the five core genres, keyed by the existing
 * catalogue genre slug. These strengthen the genre pages that already exist
 * (and are already in the sitemap) rather than adding duplicate routes.
 * Counts come from the catalogue at render time. Copy states only what the
 * catalogue and the label boilerplate support: no chart claims, no invented
 * artists, no "best in the world". Spanish genre pages keep their existing
 * copy in this pass; the tagline is English and a translated search pass
 * deserves its own keyword check.
 */
export interface GenreLanding {
  title: string
  short: string
  meta: (n: number) => string
  intro: (n: number) => string[]
}

export const GENRE_LANDINGS: Record<string, GenreLanding> = {
  'breaks-breakbeat-uk-bass': {
    title: 'Breaks and Breakbeat DJ Downloads',
    short: 'Breaks',
    meta: (n) =>
      `${n} breaks and breakbeat releases on Dirty Kitchen Rave, the London bass label. New DJ-ready drops every week, with previews and links to buy.`,
    intro: (n) => [
      `Breaks are the backbone of Dirty Kitchen Rave. This page collects the ${n} releases the catalogue files under breaks, breakbeat and UK bass, from UK producers and a wide international crew with deep roots in the Spanish breaks scene.`,
      'If you are digging for new breaks releases or breakbeat DJ downloads, start with the latest drops below and work back through the crate. Every release page has previews, BPM and key, so you can check a track fits your set before you buy it.',
    ],
  },
  'uk-garage-bassline': {
    title: 'UK Garage and Bassline DJ Downloads',
    short: 'UK Garage',
    meta: (n) =>
      `${n} UK garage and bassline releases on Dirty Kitchen Rave. New DJ-ready UKG from a London bass label, with previews, BPM, key and links to buy.`,
    intro: (n) => [
      `The UK garage and bassline side of Dirty Kitchen Rave: ${n} releases in the catalogue, made for the floor and built around shuffled drums, chopped vocals and heavy low end.`,
      'Looking for new UK garage releases or bassline DJ downloads that are not on every other playlist? Play the previews below, check the BPM and key on each release page, and download the ones that earn a place in your set.',
    ],
  },
  'drum-and-bass': {
    title: 'Jungle and Drum and Bass Releases',
    short: 'Jungle and Drum and Bass',
    meta: (n) =>
      `${n} drum and bass releases on Dirty Kitchen Rave, the London bass label. Jungle-rooted, DJ-ready new music with previews and links to buy.`,
    intro: (n) => [
      `Jungle and drum and bass on Dirty Kitchen Rave. The catalogue files these ${n} releases under drum and bass, and the sound stays close to the label roots: chopped breaks, bass first, no filler.`,
      'New drum and bass lands alongside the breaks and UK garage every week, so this page is the quick way to hear the latest DnB drops, check BPM and key, and get the downloads for your next set.',
    ],
  },
  'electro-classic-detroit-modern': {
    title: 'Electro DJ Downloads',
    short: 'Electro',
    meta: (n) =>
      `${n} electro releases on Dirty Kitchen Rave, from classic and Detroit roots to modern club electro. Previews, BPM, key and links to buy.`,
    intro: (n) => [
      `Electro on Dirty Kitchen Rave covers ${n} releases, filed in the catalogue as classic, Detroit and modern electro. Drum machines, cold synths and basslines that work in a breaks set as easily as an electro one.`,
      'If you want new electro releases and DJ downloads from an independent London label rather than the obvious names, play through the previews below and dig into the release pages for BPM, key and tracklists.',
    ],
  },
  '140-deep-dubstep-grime': {
    title: '140 and Deep Dubstep Releases',
    short: '140',
    meta: (n) =>
      `${n} releases of 140, deep dubstep and grime on Dirty Kitchen Rave. DJ-ready bass music from London, with previews and links to buy.`,
    intro: (n) => [
      `The 140 corner of Dirty Kitchen Rave: ${n} releases of deep dubstep and grime-tempo bass music. It is the smallest of the label core genres, and it is growing alongside the breaks, UK garage and drum and bass.`,
      'Digging for new 140 and deep dubstep downloads? The whole run is on this page, newest first, with previews on every release and BPM and key before you buy.',
    ],
  },
}
