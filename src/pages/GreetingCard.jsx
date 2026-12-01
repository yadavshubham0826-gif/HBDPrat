import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageShell from '../components/PageShell.jsx'
import { gift } from '../content.js'

const randomFor = (seed) => {
  const value = Math.sin(seed * 17.421) * 41317.171
  return value - Math.floor(value)
}

const balloons = Array.from({ length: 24 }, (_, index) => ({
  left: `${randomFor(index + 1) * 100}%`,
  delay: `${(randomFor(index + 31) * 0.5).toFixed(2)}s`,
  duration: `${(3 + randomFor(index + 61) * 1.4).toFixed(2)}s`,
  sway: `${(randomFor(index + 91) - 0.5) * 180}px`,
  midSway: `${(randomFor(index + 121) - 0.5) * 100}px`,
  width: `${28 + Math.round(randomFor(index + 151) * 24)}px`,
  height: `${Math.round((28 + randomFor(index + 151) * 24) * 1.28)}px`,
  color: ['#c997a1', '#dfc9a3', '#aa7f8a', '#b9a9bd'][index % 4],
}))

export default function GreetingCard() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <PageShell className="card-page">
      {isOpen ? (
        <div className="card-balloon-flight" aria-hidden="true">
          {balloons.map((balloon, index) => (
            <span
              className="card-balloon"
              key={index}
              style={{
                '--balloon-left': balloon.left,
                '--balloon-delay': balloon.delay,
                '--balloon-duration': balloon.duration,
                '--balloon-sway': balloon.sway,
                '--balloon-mid-sway': balloon.midSway,
                '--balloon-width': balloon.width,
                '--balloon-height': balloon.height,
                '--balloon-color': balloon.color,
              }}
            />
          ))}
        </div>
      ) : null}
      <header className="card-heading">
        <p className="eyebrow">A little something for you</p>
        <h1>{gift.greetingTitle}</h1>
      </header>

      <div className={`card-scene${isOpen ? ' is-open' : ''}`}>
        <div className="card-spread" aria-hidden={!isOpen}>
          <section className="card-inside-page birthday-page">
            <span className="card-page-number">01</span>
            <p className="eyebrow">Today is all yours</p>
            <h2>Happy<br />Birthday,<br />{gift.friendName}</h2>
            <div className="birthday-flourish" aria-hidden="true">✳</div>
            <p className="birthday-wish">{gift.birthdayMessage}</p>
          </section>

          <section className="card-inside-page note-page">
            <span className="card-page-number">02</span>
            <p className="eyebrow">A note from me</p>
            <h2>Just for you</h2>
            <div className="personal-note">
              {gift.greetingMessage.split('\n\n').map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <p className="signature">— {gift.yourName}</p>
          </section>
        </div>

        <button
          className="card-cover"
          type="button"
          aria-label={isOpen ? 'Greeting card opened' : 'Open the greeting card'}
          aria-hidden={isOpen}
          tabIndex={isOpen ? -1 : 0}
          onClick={() => setIsOpen(true)}
        >
          <span className="cover-inner">
            <span className="cover-kicker">With love, for you</span>
            <span className="cover-photo">
              {gift.cardCoverImage ? (
                <img src={gift.cardCoverImage} alt={gift.cardCoverAlt || `A favorite photo of ${gift.friendName}`} />
              ) : (
                <span className="cover-photo-placeholder">
                  <span className="photo-mark" aria-hidden="true">✳</span>
                  <span>Add a favorite photo</span>
                  <span className="photo-hint">Set cardCoverImage in src/content.js</span>
                </span>
              )}
            </span>
            <span className="cover-title">Happy Birthday</span>
            <span className="cover-recipient">{gift.friendName}</span>
            <span className="cover-open-hint">Open your card <span aria-hidden="true">›</span></span>
          </span>
        </button>
      </div>

      <div className="card-actions">
        {isOpen ? (
          <>
            <button className="ghost-button" type="button" onClick={() => setIsOpen(false)}>
              Close card
            </button>
            <Link className="gold-button" to="/playlist">{gift.playlistButtonLabel}</Link>
          </>
        ) : (
          <p className="card-prompt">Tap the cover to open your card.</p>
        )}
      </div>
    </PageShell>
  )
}
