import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AudioPlayer from '../components/AudioPlayer.jsx'
import PageShell from '../components/PageShell.jsx'
import { gift } from '../content.js'

export default function Playlist() {
  const [noticeOpen, setNoticeOpen] = useState(false)
  const [nightMode, setNightMode] = useState(false)
  const [playSong19, setPlaySong19] = useState(null)
  const registerPlaySong19 = useCallback((play) => setPlaySong19(() => play), [])

  useEffect(() => {
    if (!nightMode) return
    document.querySelector('.playlist-page')?.scrollTo({ top: 0, behavior: 'smooth' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [nightMode])

  useEffect(() => {
    if (!noticeOpen) return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setNoticeOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [noticeOpen])

  function handlePlaySong19() {
    if (playSong19?.()) setNoticeOpen(false)
  }

  return (
    <PageShell className={`playlist-page${nightMode ? ' night-mode' : ''}`}>
      <header className="section-header">
        <p className="eyebrow">Made for {gift.friendName}</p>
        <h1>{gift.playlistTitle}</h1>
        <p className="subtitle">{gift.playlistNote}</p>
      </header>
      <AudioPlayer tracks={gift.tracks} onPlaySong={registerPlaySong19} onNightModeChange={setNightMode} />
      <footer className="playlist-footer">
        {gift.spotifyPlaylistUrl ? (
          <a
            className="spotify-button"
            href={gift.spotifyPlaylistUrl}
            target="_blank"
            rel="noreferrer"
          >
            Get the Spotify playlist
          </a>
        ) : (
          <button className="spotify-button" type="button" disabled>
            Add a Spotify playlist link in src/content.js
          </button>
        )}
        <button className="gold-button" type="button" onClick={() => setNoticeOpen(true)}>
          {gift.videoButtonLabel}
        </button>
      </footer>
      {noticeOpen ? (
        <div className="modal-backdrop" onClick={() => setNoticeOpen(false)} role="presentation">
          <section
            className="modal surprise-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="song-surprise-title"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="eyebrow">A Little Surprise</p>
            <h2 id="song-surprise-title">Hey, Sorry to Interrupt</h2>
            <p className="modal-copy">
              But there&apos;s a little surprise for you in song number 19. In case you missed it,
              you can listen to it now.
            </p>
            <div className="modal-actions">
              <Link className="ghost-button" to="/video">Already Listened</Link>
              <button className="gold-button" type="button" onClick={handlePlaySong19}>
                Play it
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </PageShell>
  )
}
