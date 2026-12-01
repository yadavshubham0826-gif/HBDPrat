import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { gift } from '../content.js'

const guideByPath = {
  '/': {
    message: 'Hey Beauty ! I hope you are enjoying your day, I know you are faraway right now, so through this i want to show my presence🤗',
  },
  '/greeting-card': {
    message: 'Take your time here Maine Apna dil ka likh diya hai idhar 😂😂 but keep in mind that the playlist is waiting whenever you’re ready.',
    next: { to: '/playlist', label: 'Go to the playlist' },
  },
  '/playlist': {
    message: 'A Special playlist curated just for you. Incase if you missed, notice the starting alphabet of all songs.',
    ps: 'PS: Please Check Out Song Number 19',
    next: { to: '/video', label: 'Continue to the video' },
  },
  '/video': {
    message: 'You made it to the last little surprise. Press play whenever it feels right.',
    next: { to: '/greeting-card', label: 'Read the card again' },
  },
}

function BunnyArtwork() {
  return (
    <svg className="bunny-art" viewBox="0 0 120 132" role="img" aria-label="A little bunny">
      <ellipse className="bunny-ear" cx="43" cy="27" rx="12" ry="27" transform="rotate(-12 43 27)" />
      <ellipse className="bunny-ear-inner" cx="43" cy="27" rx="5" ry="18" transform="rotate(-12 43 27)" />
      <ellipse className="bunny-ear" cx="76" cy="25" rx="12" ry="29" transform="rotate(9 76 25)" />
      <ellipse className="bunny-ear-inner" cx="76" cy="25" rx="5" ry="19" transform="rotate(9 76 25)" />
      <ellipse className="bunny-body" cx="60" cy="98" rx="34" ry="28" />
      <circle className="bunny-tail" cx="92" cy="105" r="10" />
      <ellipse className="bunny-face" cx="60" cy="65" rx="35" ry="31" />
      <ellipse className="bunny-cheek" cx="37" cy="76" rx="7" ry="4" />
      <ellipse className="bunny-cheek" cx="83" cy="76" rx="7" ry="4" />
      <circle className="bunny-eye" cx="48" cy="63" r="2.2" />
      <circle className="bunny-eye" cx="72" cy="63" r="2.2" />
      <path className="bunny-nose" d="M57 70 Q60 67 63 70 Q60 74 57 70Z" />
      <path className="bunny-mouth" d="M60 73v4m0 0q-4 4-7 0m7 0q4 4 7 0" />
    </svg>
  )
}

export default function BunnyGuide() {
  const { pathname } = useLocation()
  const [messageOpen, setMessageOpen] = useState(true)
  const guide = guideByPath[pathname] || guideByPath['/']

  useEffect(() => {
    setMessageOpen(true)
    const timer = window.setTimeout(() => setMessageOpen(false), 9000)
    return () => window.clearTimeout(timer)
  }, [pathname])

  return (
    <aside className={`bunny-guide${messageOpen ? ' is-speaking' : ''}`} aria-label="Bunny guide">
      {messageOpen ? (
        <div className="bunny-message" role="status" aria-live="polite">
          <button
            className="bunny-dismiss"
            type="button"
            aria-label="Hide bunny message"
            onClick={() => setMessageOpen(false)}
          >
            ×
          </button>
          <p>{guide.message}</p>
          {guide.ps ? <strong className="bunny-ps">{guide.ps}</strong> : null}
          {guide.next ? <Link to={guide.next.to}>{guide.next.label} <span aria-hidden="true">→</span></Link> : null}
        </div>
      ) : null}
      <button
        type="button"
        className="bunny-trigger"
        aria-label={messageOpen ? 'Bunny guide is speaking' : 'Ask the bunny guide for a hint'}
        aria-expanded={messageOpen}
        onClick={() => setMessageOpen((open) => !open)}
      >
        <BunnyArtwork />
        <span className="bunny-name">Mallow</span>
      </button>
    </aside>
  )
}
