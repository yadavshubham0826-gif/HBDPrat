import { useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext.js'
const STORAGE_KEY = 'birthday-gift-auth'

export function AuthProvider({ children }) {
  const [guest, setGuest] = useState(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })
  const [verified, setVerified] = useState(() => !guest?.token)

  useEffect(() => {
    if (!guest?.token) {
      setVerified(true)
      return undefined
    }

    let active = true
    setVerified(false)
    fetch('/api/me', { headers: { Authorization: `Bearer ${guest.token}` } })
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.message || 'Could not verify your session.')
        if (active) {
          setGuest((current) => (current?.token === guest.token ? { ...current, ...data } : current))
          setVerified(true)
        }
      })
      .catch(() => {
        if (active) {
          setGuest((current) => (current?.token === guest.token ? null : current))
          setVerified(true)
        }
      })

    return () => { active = false }
  }, [guest?.token])

  useEffect(() => {
    if (guest) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(guest))
    } else {
      sessionStorage.removeItem(STORAGE_KEY)
    }
  }, [guest])

  const value = useMemo(
    () => ({
      guest,
      isSignedIn: Boolean(guest?.token && verified),
      isVerifying: Boolean(guest?.token && !verified),
      signIn: (nextGuest) => { setGuest(nextGuest); setVerified(true) },
      signOut: () => { setGuest(null); setVerified(true) },
    }),
    [guest, verified],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
