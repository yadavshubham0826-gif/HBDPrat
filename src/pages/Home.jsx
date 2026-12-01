import { useEffect, useRef, useState } from 'react'
import LoginModal from '../components/LoginModal.jsx'
import PageShell from '../components/PageShell.jsx'
import { gift } from '../content.js'

const randomFor = (seed) => {
  const value = Math.sin(seed * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

const confettiPieces = Array.from({ length: 110 }, (_, index) => {
  const delay = randomFor(index + 1) * 1.2

  return {
    left: `${randomFor(index + 11) * 100}%`,
    delay: `${delay.toFixed(2)}s`,
    duration: `${(1.8 + randomFor(index + 71) * (1.2 - delay)).toFixed(2)}s`,
    drift: `${(randomFor(index + 21) - 0.5) * 360}px`,
    midDrift: `${(randomFor(index + 31) - 0.5) * 240}px`,
    spin: `${360 + Math.floor(randomFor(index + 41) * 4) * 360}deg`,
    width: `${4 + Math.round(randomFor(index + 51) * 6)}px`,
    height: `${7 + Math.round(randomFor(index + 61) * 12)}px`,
    color: ['#c997a1', '#dfc9a3', '#f4eee9', '#aa7f8a'][index % 4],
  }
})

export default function Home() {
  const [loginOpen, setLoginOpen] = useState(false)
  const [birthdayStep, setBirthdayStep] = useState('welcome')
  const [musicUnavailable, setMusicUnavailable] = useState(false)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const [musicLoading, setMusicLoading] = useState(false)
  const birthdayAudioRef = useRef(null)

  useEffect(() => {
    fetch('/api/health', { cache: 'no-store' }).catch(() => {})
  }, [])

  function startBirthdayMusic() {
    const audio = birthdayAudioRef.current
    if (!audio) return
    setMusicLoading(true)
    setMusicUnavailable(false)
    audio.play().then(() => {
      setMusicPlaying(true)
      setMusicLoading(false)
      setMusicUnavailable(false)
    }).catch(() => {
      setMusicPlaying(false)
      setMusicLoading(false)
      setMusicUnavailable(true)
    })
  }

  function stopBirthdayMusic() {
    const audio = birthdayAudioRef.current
    if (!audio) return
    audio.pause()
    audio.currentTime = 0
    setMusicPlaying(false)
  }

  return (
    <PageShell className="home-page">
      <audio ref={birthdayAudioRef} src={gift.birthdayTuneSrc} preload="auto" loop
        onPlaying={() => { setMusicPlaying(true); setMusicLoading(false); setMusicUnavailable(false) }}
        onPause={() => setMusicPlaying(false)}
        onWaiting={() => setMusicLoading(true)}
        onError={() => { setMusicPlaying(false); setMusicLoading(false); setMusicUnavailable(true) }} />
      <div className="confetti-shower" aria-hidden="true">
        {confettiPieces.map((piece, index) => (
          <span
            className="confetti-piece"
            key={index}
            style={{
              '--confetti-left': piece.left,
              '--confetti-delay': piece.delay,
              '--confetti-duration': piece.duration,
              '--confetti-drift': piece.drift,
              '--confetti-mid-drift': piece.midDrift,
              '--confetti-spin': piece.spin,
              '--confetti-color': piece.color,
              '--confetti-width': piece.width,
              '--confetti-height': piece.height,
            }}
          />
        ))}
      </div>
      <div className="petal-drift" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      {birthdayStep === 'welcome' ? (
        <header className="hero-copy birthday-welcome">
          <p className="eyebrow">{gift.occasion}</p>
          <h1 className="birthday-bunting" aria-label={gift.occasion}>
            {gift.occasion.split(/\s+/).map((word, wordIndex) => (
              <span className="bunting-row" aria-hidden="true" key={`${word}-${wordIndex}`}>
                <span className="bunting-cord" />
                {Array.from(word).map((letter, index) => {
                  const offset = index - (word.length - 1) / 2
                  return (
                    <span
                      className="bunting-flag"
                      key={`${letter}-${index}`}
                      style={{
                        '--flag-drop': `${Math.abs(offset) * 3}px`,
                        '--flag-tilt': `${offset * 2.5}deg`,
                      }}
                    >
                      {letter}
                    </span>
                  )
                })}
              </span>
            ))}
          </h1>
          <p className="friend-name">{gift.friendName}</p>
          <p className="subtitle">{gift.landingSubtitle}</p>
          <button type="button" className="gold-button" onClick={() => {
            setBirthdayStep('cake')
            startBirthdayMusic()
          }}>
            Blow the candles
          </button>
        </header>
      ) : (
        <section className={`birthday-cake-scene${birthdayStep === 'blown' ? ' candles-blown' : ''}`} aria-live="polite">
          <p className="eyebrow">A little birthday wish</p>
          <h1>{birthdayStep === 'blown' ? 'Make a wish!' : 'One little wish…'}</h1>
          <button
            className="birthday-cake"
            type="button"
            onClick={() => {
              if (birthdayStep === 'cake' && musicPlaying) {
                stopBirthdayMusic()
                setBirthdayStep('blown')
              }
            }}
            disabled={birthdayStep === 'blown' || !musicPlaying}
            aria-label={birthdayStep === 'blown' ? 'Birthday candles blown out' : 'Tap to blow out the birthday candles'}
          >
            <span className="cake-candles" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((candle) => (
                <span className="cake-candle" key={candle}>
                  <span className="candle-flame" />
                </span>
              ))}
            </span>
            <span className="cake-icing" />
            <span className="cake-layer cake-layer-top" />
            <span className="cake-layer cake-layer-bottom" />
            <span className="cake-plate" />
          </button>
          {birthdayStep === 'cake' && !musicPlaying ? (
            <button type="button" className="ghost-button tune-button" onClick={startBirthdayMusic} disabled={musicLoading}>
              {musicUnavailable ? 'Try playing birthday music again' : musicLoading ? 'Loading birthday music...' : 'Start birthday music to continue'}
            </button>
          ) : null}
          <p className="subtitle">{birthdayStep === 'blown' ? 'May your wish come true ✨' : 'Tap the cake to blow out the candles'}</p>
          {birthdayStep === 'blown' ? (
            <button type="button" className="gold-button" onClick={() => setLoginOpen(true)}>
              Open Your Gift !
            </button>
          ) : null}
        </section>
      )}
      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </PageShell>
  )
}
