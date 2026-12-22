import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectUser, selectInitializing } from '../../features/auth/authSlice'
import Spinner from '../ui/Spinner'

export default function PublicOnlyRoute() {
  const user = useSelector(selectUser)
  const initializing = useSelector(selectInitializing)
  const location = useLocation()

  if (initializing) return <Spinner fullscreen />
  if (user) {
    const from = location.state?.from
    const target = from ? `${from.pathname}${from.search ?? ''}${from.hash ?? ''}` : '/'
    return <Navigate to={target} replace />
  }
  return <Outlet />
}