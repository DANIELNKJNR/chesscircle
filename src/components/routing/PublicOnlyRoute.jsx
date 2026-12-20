import { Navigate, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectUser, selectInitializing } from '../../features/auth/authSlice'
import Spinner from '../ui/Spinner'

export default function PublicOnlyRoute() {
  const user = useSelector(selectUser)
  const initializing = useSelector(selectInitializing)
  if (initializing) return <Spinner fullscreen />
  return user ? <Navigate to="/" replace /> : <Outlet />
}