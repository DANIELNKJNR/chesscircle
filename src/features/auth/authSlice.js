import { createSlice } from '@reduxjs/toolkit'

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, profile: null, initializing: true },
  reducers: {
    setUser(state, { payload }) {
      state.user = payload
      state.initializing = false
      if (!payload) state.profile = null
    },
    setProfile(state, { payload }) {
      state.profile = payload
    },
  },
})

export const { setUser, setProfile } = authSlice.actions
export const selectUser = (s) => s.auth.user
export const selectProfile = (s) => s.auth.profile
export const selectInitializing = (s) => s.auth.initializing
export default authSlice.reducer