import { useEffect, useRef, useState } from 'react'

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${String(secs).padStart(2, '0')}`
}

export default function VideoPlayer({ src, poster }) {
  const videoRef = useRef(null)
  const playerRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.9)
  const [error, setError] = useState('')
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    function syncFullscreen() {
      setIsFullscreen(document.fullscreenElement === playerRef.current)
    }

    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  async function toggleFullscreen() {
    const player = playerRef.current
    if (!player) return

    try {
      if (document.fullscreenElement === player) {
        await document.exitFullscreen()
      } else if (!document.fullscreenElement) {
        await player.requestFullscreen()
      }
    } catch {
      setError('Fullscreen is unavailable in this browser.')
    }
  }

  function togglePlay() {
    const video = videoRef.current
    if (!video) return
    if (playing) {
      video.pause()
      setPlaying(false)
      return
    }
    video.play().then(
      () => {
        setPlaying(true)
        setError('')
      },
      () => setError('Add your video to public/media/video to play it here.'),
    )
  }

  return (
    <div className="player video-player" ref={playerRef}>
      <div className="video-frame">
        <video
          ref={videoRef}
          src={src}
          poster={poster || undefined}
          volume={volume}
          onTimeUpdate={(event) => setProgress(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
          onEnded={() => setPlaying(false)}
          onVolumeChange={(event) => setVolume(event.currentTarget.volume)}
          onError={() => setError('Add your video to public/media/video to play it here.')}
          playsInline
        />
      </div>
      <input
        className="seek"
        type="range"
        min="0"
        max={duration || 0}
        step="0.1"
        value={progress}
        onChange={(event) => {
          const next = Number(event.target.value)
          if (videoRef.current) videoRef.current.currentTime = next
          setProgress(next)
        }}
        aria-label="Seek video"
      />
      <div className="time-row">
        <span>{formatTime(progress)}</span>
        <span>{formatTime(duration)}</span>
      </div>
      <div className="player-controls">
        <button type="button" className="play-button" onClick={togglePlay}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <label className="volume">
          Volume
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(event) => {
              const next = Number(event.target.value)
              setVolume(next)
              if (videoRef.current) videoRef.current.volume = next
            }}
          />
        </label>
        <button type="button" onClick={toggleFullscreen} aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}>
          {isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        </button>
      </div>
      {error ? <p className="media-hint">{error}</p> : null}
    </div>
  )
}
