import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/routing/ProtectedRoute'
import PublicOnlyRoute from './components/routing/PublicOnlyRoute'
import AppLayout from './layouts/AppLayout'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import HomePage from './pages/HomePage'
import PlayPage from './pages/PlayPage'
import LocalGamePage from './pages/LocalGamePage'
import ChallengePage from './pages/ChallengePage'
import GamePage from './pages/GamePage'
import HistoryPage from './pages/HistoryPage'
import GameReplayPage from './pages/GameReplayPage'
import ProfilePage from './pages/ProfilePage'

export default function App() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      {/* Reachable while "logged in": the reset link signs the user in temporarily. */}
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/play" element={<PlayPage />} />
          <Route path="/play/local" element={<LocalGamePage />} />
          <Route path="/challenge/:code" element={<ChallengePage />} />
          <Route path="/game/:gameId" element={<GamePage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/history/:gameId" element={<GameReplayPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/profile/:username" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}