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
 * deserves its own keyword check. German has its own landings below
 * (GENRE_LANDINGS_DE), written for the German site.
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

/**
 * German search landings for the same five core genres and the same catalogue
 * slugs as GENRE_LANDINGS, for the German genre pages. Written as German
 * rather than word for word, and held to the same facts: counts come from the
 * catalogue at render time, no chart claims, no invented artists, and the
 * weekly releases are the label's, not a promise for every genre. BPM and
 * key are named as catalogue data, because not every release carries both.
 */
export const GENRE_LANDINGS_DE: Record<string, GenreLanding> = {
  'breaks-breakbeat-uk-bass': {
    title: 'Breaks und Breakbeat: DJ-Downloads',
    short: 'Breaks',
    meta: (n) =>
      `${n} Breaks- und Breakbeat-Releases bei Dirty Kitchen Rave, dem Bass-Label aus London. Mit Previews und Kauflinks.`,
    intro: (n) => [
      `Breaks sind das Rückgrat von Dirty Kitchen Rave. Diese Seite sammelt die ${n} Releases, die der Katalog unter Breaks, Breakbeat und UK Bass führt, von Produzenten aus Großbritannien und einer internationalen Crew mit tiefen Wurzeln in der spanischen Breaks-Szene.`,
      'Wenn du neue Breaks-Releases oder Breakbeat-Downloads für deine Sets suchst, fang mit den neuesten Releases unten an und arbeite dich durch den Katalog zurück. Die Release-Seiten zeigen Previews sowie BPM und Tonart, soweit sie im Katalog erfasst sind, damit du vor dem Kauf prüfen kannst, ob ein Track in dein Set passt.',
    ],
  },
  'uk-garage-bassline': {
    title: 'UK Garage und Bassline: DJ-Downloads',
    short: 'UK Garage',
    meta: (n) =>
      `${n} UK-Garage- und Bassline-Releases bei Dirty Kitchen Rave, einem Bass-Label aus London. Mit Previews und Kauflinks.`,
    intro: (n) => [
      `Die UK-Garage- und Bassline-Seite von Dirty Kitchen Rave: ${n} Releases im Katalog, für den Floor gemacht, mit geshuffelten Drums, geschnittenen Vocals und viel Druck im Bass.`,
      'Suchst du neue UK-Garage-Releases oder Bassline-Downloads, die nicht auf jeder anderen Playlist stehen? Hör dir die Previews unten an, schau dir BPM und Tonart auf den Release-Seiten an, soweit sie im Katalog stehen, und lad dir die Tracks herunter, die sich einen Platz in deinem Set verdienen.',
    ],
  },
  'drum-and-bass': {
    title: 'Jungle und Drum and Bass: Releases',
    short: 'Jungle und Drum and Bass',
    meta: (n) =>
      `${n} Drum-and-Bass-Releases bei Dirty Kitchen Rave, dem Bass-Label aus London. Mit Previews und Kauflinks.`,
    intro: (n) => [
      `Jungle und Drum and Bass bei Dirty Kitchen Rave. Der Katalog führt diese ${n} Releases unter Drum and Bass, und der Sound bleibt nah an den Wurzeln des Labels: geschnittene Breaks, Bass zuerst, kein Füllmaterial.`,
      'Das Label veröffentlicht jede Woche neue Musik, von Breaks und UK Garage bis zu Drum and Bass. Diese Seite ist der schnelle Weg zu den neuesten DnB-Releases, mit Previews und den BPM- und Tonart-Angaben aus dem Katalog, bevor du die Downloads für dein nächstes Set holst.',
    ],
  },
  'electro-classic-detroit-modern': {
    title: 'Electro: DJ-Downloads',
    short: 'Electro',
    meta: (n) =>
      `${n} Electro-Releases bei Dirty Kitchen Rave, von klassischen und Detroit-Wurzeln bis zu modernem Club-Electro. Mit Previews und Kauflinks.`,
    intro: (n) => [
      `Electro bei Dirty Kitchen Rave umfasst ${n} Releases, im Katalog als klassisches, Detroit- und modernes Electro geführt. Drum Machines, kalte Synths und Basslines, die in einem Breaks-Set genauso gut funktionieren wie in einem Electro-Set.`,
      'Wenn du neue Electro-Releases und DJ-Downloads von einem unabhängigen Label aus London willst statt der offensichtlichen Namen, hör dich durch die Previews unten und schau dir auf den Release-Seiten BPM, Tonart und Tracklists an.',
    ],
  },
  '140-deep-dubstep-grime': {
    title: '140 und Deep Dubstep: Releases',
    short: '140',
    meta: (n) =>
      `${n} Releases mit 140, Deep Dubstep und Grime bei Dirty Kitchen Rave. Bass Music aus London, mit Previews und Kauflinks.`,
    intro: (n) => [
      `Die 140-Ecke von Dirty Kitchen Rave: ${n} Releases mit Deep Dubstep und Bass Music im Grime-Tempo, im Katalog neben Breaks, UK Garage und Drum and Bass.`,
      'Auf der Suche nach neuen 140- und Deep-Dubstep-Downloads? Die ganze Reihe steht auf dieser Seite, die neuesten zuerst, mit Previews und den BPM- und Tonart-Angaben aus dem Katalog, bevor du kaufst.',
    ],
  },
}
