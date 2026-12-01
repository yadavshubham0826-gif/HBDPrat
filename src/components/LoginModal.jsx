import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

export default function LoginModal({ open, onClose }) {
  const navigate = useNavigate()
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const emailRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    emailRef.current?.focus()
    const closeOnEscape = (event) => {
      if (event.key === 'Escape' && !loading) onClose()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [loading, onClose, open])

  if (!open) return null

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not sign in.')
      }

      const verifyResponse = await fetch('/api/me', {
        headers: { Authorization: `Bearer ${data.token}` },
      })
      const verifiedGuest = await verifyResponse.json()
      if (!verifyResponse.ok) {
        throw new Error(verifiedGuest.message || 'Could not verify your guest access.')
      }

      signIn({ ...data, ...verifiedGuest })
      onClose()
      navigate('/greeting-card')
    } catch (nextError) {
      setError(nextError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-title"
        onClick={(event) => event.stopPropagation()}
      >
        <p className="eyebrow">A Small Check</p>
        <h2 id="login-title">Sorry! For breaking the flow</h2>
        <p className="modal-copy">
          Hey ! its a quick check for your privacy.
          This next part is just for you. Use the email address and password you were given.
        </p>
        
          
        
        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            ref={emailRef}
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          {error ? <p className="form-error">{error}</p> : null}
          <div className="modal-actions">
            <button type="button" className="ghost-button" onClick={onClose}>
              Not yet
            </button>
            <button type="submit" className="gold-button" disabled={loading}>
              {loading ? 'Checking…' : 'Continue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
