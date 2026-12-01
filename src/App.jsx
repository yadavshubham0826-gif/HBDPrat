import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import GreetingCard from './pages/GreetingCard.jsx'
import Home from './pages/Home.jsx'
import Playlist from './pages/Playlist.jsx'
import VideoMessage from './pages/VideoMessage.jsx'
import BunnyGuide from './components/BunnyGuide.jsx'

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/greeting-card"
          element={
            <ProtectedRoute>
              <GreetingCard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/playlist"
          element={
            <ProtectedRoute>
              <Playlist />
            </ProtectedRoute>
          }
        />
        <Route
          path="/video"
          element={
            <ProtectedRoute>
              <VideoMessage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <BunnyGuide />
    </>
  )
}
