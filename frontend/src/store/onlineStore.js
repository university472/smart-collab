import { create } from 'zustand'

const useOnlineStore = create((set) => ({
  onlineUsers: new Set(),

  setOnlineUsers: (userIds) => set({ onlineUsers: new Set(userIds) }),

  setUserOnline: (userId) =>
    set((state) => {
      const next = new Set(state.onlineUsers)
      next.add(userId)
      return { onlineUsers: next }
    }),

  setUserOffline: (userId) =>
    set((state) => {
      const next = new Set(state.onlineUsers)
      next.delete(userId)
      return { onlineUsers: next }
    }),

  isUserOnline: (userId) => (state) => state.onlineUsers.has(userId)
}))

export default useOnlineStore
