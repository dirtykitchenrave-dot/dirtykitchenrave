'use client'

import { usePlayer, type PlayerTrack } from './Player'

/** Text-labelled Play/Pause button for hero and release pages. */
export default function PlayButton({
  track,
  playLabel,
  pauseLabel,
}: {
  track: PlayerTrack
  playLabel: string
  pauseLabel: string
}) {
  const { current, playing, toggleTrack } = usePlayer()
  const isPlaying = current?.id === track.id && playing
  return (
    <button
      type="button"
      className="btn dark"
      aria-label={`${isPlaying ? pauseLabel : playLabel}: ${track.title}`}
      onClick={() => toggleTrack(track, [track], `play:${track.id}`)}
    >
      {isPlaying ? `❚❚ ${pauseLabel}` : `▶ ${playLabel}`}
    </button>
  )
}
