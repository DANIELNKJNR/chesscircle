import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { supabase } from '../../lib/supabase'
import { getProfile } from '../../services/profileService'
import { setUser, setProfile, selectUser } from './authSlice'

export default function AuthProvider({ children }) {
  const dispatch = useDispatch()
  const userId = useSelector(selectUser)?.id

  // Supabase fires INITIAL_SESSION on subscribe, so no separate getSession call is needed.
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user
      dispatch(setUser(u ? { id: u.id, email: u.email } : null))
    })
    return () => data.subscription.unsubscribe()
  }, [dispatch])

  // Load the profile separately. We avoid awaiting Supabase calls inside the auth callback.
  useEffect(() => {
    if (!userId) return
    let cancelled = false
    getProfile(userId)
      .then((p) => !cancelled && dispatch(setProfile(p)))
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [userId, dispatch])

  return children
}