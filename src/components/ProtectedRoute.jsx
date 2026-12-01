import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

export default function ProtectedRoute({ children }) {
  const { isSignedIn, isVerifying } = useAuth()
  const location = useLocation()

  if (isVerifying) {
    return <main className="page-shell"><p role="status">Verifying guest access…</p></main>
  }

  if (!isSignedIn) {
    return <Navigate to="/" replace state={{ from: location.pathname }} />
  }

  return children
}

