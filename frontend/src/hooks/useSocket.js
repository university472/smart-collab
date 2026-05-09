import { useEffect, useRef, useCallback } from 'react'
import { io } from 'socket.io-client'
import useAuthStore from '@/store/authStore'
import useOnlineStore from '@/store/onlineStore'

let socketInstance = null

export const getSocket = () => socketInstance

const useSocket = () => {
  const { user } = useAuthStore()
  const { setUserOnline, setUserOffline, setOnlineUsers } = useOnlineStore()
  const initialized = useRef(false)

  useEffect(() => {
    if (!user?._id || initialized.current) return
    initialized.current = true

    // Create socket connection
    socketInstance = io(
      import.meta.env.VITE_API_URL?.replace('/api', '') ||
        'http://localhost:5000',
      {
        withCredentials: true,
        transports: ['websocket', 'polling']
      }
    )

    socketInstance.on('connect', () => {
      console.log('🔗 Socket connected:', socketInstance.id)
      // Join personal room for private notifications
      socketInstance.emit('join', user._id)
      // Request current online users
      socketInstance.emit('getOnlineUsers')
    })

    // ── Online Status Events ──
    socketInstance.on('onlineUsersList', (userIds) => {
      setOnlineUsers(userIds)
    })

    socketInstance.on('userOnline', ({ userId }) => {
      setUserOnline(userId)
    })

    socketInstance.on('userOffline', ({ userId }) => {
      setUserOffline(userId)
    })

    socketInstance.on('disconnect', () => {
      console.log('❌ Socket disconnected')
    })

    return () => {
      if (socketInstance) {
        socketInstance.disconnect()
        socketInstance = null
        initialized.current = false
      }
    }
  }, [user?._id])

  const joinTeamRoom = useCallback((teamId) => {
    socketInstance?.emit('joinTeam', teamId)
  }, [])

  const joinProjectRoom = useCallback((projectId) => {
    socketInstance?.emit('joinProject', projectId)
  }, [])

  return { socket: socketInstance, joinTeamRoom, joinProjectRoom }
}

export default useSocket
