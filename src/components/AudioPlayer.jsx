import { useEffect, useRef, useState } from 'react'

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${String(secs).padStart(2, '0')}`
}

function TrackTitle({ title }) {
  const [firstCharacter, ...remainingCharacters] = Array.from((title || '').trim())
  if (!firstCharacter) return null

  return <><strong>{firstCharacter}</strong>{remainingCharacters.join('')}</>
}

function Snowfall() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    let animationFrame
    let width = 0
    let height = 0
    const flakes = []
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * ratio
      canvas.height = height * ratio
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    resize()
    for (let i = 0; i < 150; i += 1) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.7 + Math.random() * 2.5,
        speed: 0.45 + Math.random() * 1.5,
        drift: -0.35 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.3 + Math.random() * 0.65,
      })
    }

    let tick = 0
    const draw = () => {
      context.clearRect(0, 0, width, height)
      tick += 0.01
      for (const flake of flakes) {
        flake.y += flake.speed
        flake.x += flake.drift + Math.sin(tick + flake.phase) * 0.35
        if (flake.y > height + flake.radius) {
          flake.y = -flake.radius
          flake.x = Math.random() * width
        }
        if (flake.x < -flake.radius) flake.x = width + flake.radius
        if (flake.x > width + flake.radius) flake.x = -flake.radius

        context.beginPath()
        context.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`
        context.shadowColor = 'rgba(220, 235, 255, 0.8)'
        context.shadowBlur = flake.radius * 2
        context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
        context.fill()
      }
      context.shadowBlur = 0
      animationFrame = window.requestAnimationFrame(draw)
    }

    window.addEventListener('resize', resize)
    draw()
    return () => {
      window.removeEventListener('resize', resize)
      window.cancelAnimationFrame(animationFrame)
    }
  }, [])

  return <canvas ref={canvasRef} className="snowfall" aria-hidden="true" />
}

export default function AudioPlayer({ tracks, onPlaySong, onNightModeChange }) {
  const audioRef = useRef(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.85)
  const [error, setError] = useState('')
  const [coverFailed, setCoverFailed] = useState(false)

  const track = tracks[index]
  const showSnowfall = index === 18 && playing

  useEffect(() => {
    onNightModeChange?.(showSnowfall)
  }, [onNightModeChange, showSnowfall])

  useEffect(() => () => onNightModeChange?.(false), [onNightModeChange])

  useEffect(() => setCoverFailed(false), [track?.coverImageUrl])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = volume
  }, [volume])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !track) return
    audio.src = track.src
    audio.load()
    setProgress(0)
    setError('')
  }, [index, track])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (!playing) {
      audio.pause()
      return
    }
    audio.play().catch(() => {
      setPlaying(false)
      setError('Could not play this track. Check its audio URL and storage permissions.')
    })
  }, [playing, index, track])

  function togglePlay() {
    const audio = audioRef.current
    if (!audio) return
    if (playing) {
      audio.pause()
      setPlaying(false)
      return
    }
    audio.play().then(
      () => {
        setPlaying(true)
        setError('')
      },
      () => {
        setError('Could not play this track. Check its audio URL and storage permissions.')
      },
    )
  }

  function skip(offset) {
    setIndex((current) => (current + offset + tracks.length) % tracks.length)
    setPlaying(true)
  }

  useEffect(() => {
    onPlaySong?.(() => {
      if (tracks.length < 19) return false
      setIndex(18)
      setPlaying(true)
      return true
    })
  }, [onPlaySong, tracks.length])

  return (
    <div className="player audio-player">
      {showSnowfall ? <Snowfall /> : null}
      <div className="player-layout">
        <section className="player-main" aria-label="Song player">
          <audio
            ref={audioRef}
            onTimeUpdate={(event) => setProgress(event.currentTarget.currentTime)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
            onEnded={() => skip(1)}
            onError={() => setError('Could not play this track. Check its audio URL and storage permissions.')}
          />
          <div className="album-art-frame">
            {track?.coverImageUrl && !coverFailed ? (
              <img
                className={`album-cover${playing ? ' is-playing' : ''}`}
                src={track.coverImageUrl}
                alt={`${track.title} cover art`}
                onError={() => setCoverFailed(true)}
              />
            ) : (
              <div className={`vinyl ${playing ? 'spinning' : ''}`} aria-hidden="true" />
            )}
          </div>
          <div className="player-copy">
            <p className="now-playing">Now playing</p>
            <h3><TrackTitle title={track?.title} /></h3>
            <p>{track?.artist}</p>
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
              if (audioRef.current) audioRef.current.currentTime = next
              setProgress(next)
            }}
            aria-label="Seek"
          />
          <div className="time-row">
            <span>{formatTime(progress)}</span>
            <span>{formatTime(duration)}</span>
          </div>
          <div className="player-controls">
            <button type="button" onClick={() => skip(-1)} aria-label="Previous song">
              Prev
            </button>
            <button type="button" className="play-button" onClick={togglePlay}>
              {playing ? 'Pause' : 'Play'}
            </button>
            <button type="button" onClick={() => skip(1)} aria-label="Next song">
              Next
            </button>
          </div>
          <label className="volume">
            Volume
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(event) => setVolume(Number(event.target.value))}
            />
          </label>
          {error ? <p className="media-hint">{error}</p> : null}
        </section>
        <ul className="track-list" aria-label="Songs in this playlist">
          {tracks.map((item, trackIndex) => (
            <li key={item.src}>
              <button
                type="button"
                className={trackIndex === index ? 'active' : ''}
                aria-current={trackIndex === index ? 'true' : undefined}
                onClick={() => {
                  setIndex(trackIndex)
                  setPlaying(true)
                }}
              >
                <span className="track-number" aria-hidden="true">
                  {String(trackIndex + 1).padStart(2, '0')}
                </span>
                {item.coverImageUrl ? (
                  <img className="track-cover-thumb" src={item.coverImageUrl} alt="" loading="lazy" />
                ) : (
                  <span className="track-cover-placeholder" aria-hidden="true">♫</span>
                )}
                <span className="track-title"><TrackTitle title={item.title} /></span>
                <em>{item.artist}</em>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
