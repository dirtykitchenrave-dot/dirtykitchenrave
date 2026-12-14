import type { Dictionary } from '@/i18n/dictionaries'
import { LINKS } from '@/lib/site'

/** Row of listening channels. Channels without a URL in lib/site.ts are hidden. */
export default function Channels({ d }: { d: Dictionary }) {
  const items = [
    { label: 'YouTube', sub: d.pass.subscribe, href: LINKS.youtube, platform: 'youtube', event: 'youtube_subscribe_click' },
    { label: 'Podcast', sub: d.channels.podcast, href: LINKS.podcast, platform: 'apple_podcasts', event: 'channel_click' },
    { label: 'SoundCloud', sub: d.channels.soundcloud, href: LINKS.soundcloud, platform: 'soundcloud', event: 'soundcloud_follow_click' },
    { label: 'Twitch', sub: d.channels.twitch, href: LINKS.twitch, platform: 'twitch', event: 'channel_click' },
    { label: 'Discord', sub: d.channels.discord, href: LINKS.discord, platform: 'discord', event: 'channel_click' },
    { label: 'Spotify', sub: d.channels.spotify, href: LINKS.spotify, platform: 'spotify', event: 'channel_click' },
    { label: 'Beatport', sub: d.channels.beatport, href: LINKS.beatport, platform: 'beatport', event: 'channel_click' },
    { label: 'Bandcamp', sub: d.channels.bandcamp, href: LINKS.bandcamp, platform: 'bandcamp', event: 'channel_click' },
  ].filter((i) => i.href)
  // 8 channels -> 2 rows of 4; up to 6 -> one row
  const cols = items.length > 6 ? Math.ceil(items.length / 2) : items.length

  return (
    <section>
      <div className="channels" style={{ ['--n' as string]: cols }}>
        {items.map((i) => (
          <a
            key={i.label}
            href={i.href}
            target="_blank"
            rel="noopener noreferrer"
            data-dkr-event={i.event}
            data-dkr-placement="channels_row"
            data-dkr-platform={i.platform}
          >
            {i.label}
            <small>{i.sub}</small>
          </a>
        ))}
      </div>
    </section>
  )
}
