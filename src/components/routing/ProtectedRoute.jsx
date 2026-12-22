import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectUser, selectInitializing } from '../../features/auth/authSlice'
import Spinner from '../ui/Spinner'

export default function ProtectedRoute() {
  const user = useSelector(selectUser)
  const initializing = useSelector(selectInitializing)
  const location = useLocation()

  if (initializing) return <Spinner fullscreen />
  // Remember where they were headed, so login can send them back.
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />
}