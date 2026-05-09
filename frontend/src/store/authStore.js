import { create } from 'zustand'

const useAuthStore = create((set) => ({
  user: (() => {
    try {
      const u = localStorage.getItem('user')
      return u && u !== 'undefined' ? JSON.parse(u) : null
    } catch {
      return null
    }
  })(),

  setAuth: (user, token) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    set({ user })
  },

  updateUser: (updatedUser) => {
    set((state) => {
      const newUser = { ...state.user, ...updatedUser }
      localStorage.setItem('user', JSON.stringify(newUser))
      return { user: newUser }
    })
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('auth-storage')
    set({ user: null })
  }
}))

export default useAuthStore
