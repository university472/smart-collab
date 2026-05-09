import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Menu, Bell, User, LogOut, CheckCheck, Trash2, Loader2 } from 'lucide-react'
import { toast } from 'react-hot-toast'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import useAuthStore from '@/store/authStore'
import { logoutUser } from '@/api/authApi'
import { getNotifications, markAsRead, markAllAsRead, deleteNotification } from '@/api/notificationApi'
import { getSocket } from '@/hooks/useSocket'

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/teams': 'My Teams',
  '/profile': 'Profile'
}

const Navbar = ({ onToggleSidebar }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuthStore()

  const [notifications, setNotifications] = useState([])
  const [notifOpen, setNotifOpen] = useState(false)
  const [loadingNotifs, setLoadingNotifs] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const notifRef = useRef(null)

  const pageTitle = Object.entries(pageTitles).find(([path]) =>
    location.pathname.startsWith(path)
  )?.[1] || 'Smart Collab'

  // ── Fetch notifications ──
  const fetchNotifications = async () => {
    const token = localStorage.getItem('token')
    if (!token) return
    setLoadingNotifs(true)
    try {
      const res = await getNotifications()
      const notifs = res.data.notifications || []
      setNotifications(notifs)
      setUnreadCount(notifs.filter((n) => !n.isRead).length)
    } catch { /* silent */ }
    finally { setLoadingNotifs(false) }
  }

  useEffect(() => { fetchNotifications() }, [location.pathname])

  // ── Real-time notification via Socket.io ──
  useEffect(() => {
    const interval = setInterval(() => {
      const socket = getSocket()
      if (!socket) return

      socket.on('notification', (newNotif) => {
        // Add new notification to the top of the list
        setNotifications((prev) => [newNotif, ...prev])
        setUnreadCount((prev) => prev + 1)

        // Show toast for real-time notification
        toast.custom((t) => (
          <div className={`${t.visible ? 'animate-enter' : 'animate-leave'}
            max-w-sm bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-4
            flex items-start gap-3 cursor-pointer`}
            onClick={() => toast.dismiss(t.id)}
          >
            <Bell className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium">New Notification</p>
              <p className="text-slate-400 text-xs mt-0.5 leading-relaxed truncate">
                {newNotif.message}
              </p>
            </div>
          </div>
        ), { duration: 4000 })
      })

      clearInterval(interval)
    }, 500)

    return () => clearInterval(interval)
  }, [])

  // ── Close on outside click ──
  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target))
        setNotifOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleMarkRead = async (notifId) => {
    try {
      await markAsRead(notifId)
      setNotifications((prev) => prev.map((n) => n._id === notifId ? { ...n, isRead: true } : n))
      setUnreadCount((prev) => Math.max(0, prev - 1))
    } catch { /* silent */ }
  }

  const handleMarkAllRead = async () => {
    try {
      await markAllAsRead()
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
      setUnreadCount(0)
      toast.success('All marked as read ✅')
    } catch { /* silent */ }
  }

  const handleDelete = async (e, notifId) => {
    e.stopPropagation()
    try {
      await deleteNotification(notifId)
      setNotifications((prev) => prev.filter((n) => n._id !== notifId))
      const notif = notifications.find((n) => n._id === notifId)
      if (notif && !notif.isRead) setUnreadCount((prev) => Math.max(0, prev - 1))
    } catch { /* silent */ }
  }

  const handleLogout = async () => {
    try { await logoutUser() } catch { /* silent */ }
    logout()
    toast.success('Logged out 👋')
  }

  const typeColor = {
    task_assigned: 'bg-blue-500',
    task_updated: 'bg-yellow-500',
    task_completed: 'bg-green-500',
    comment_added: 'bg-purple-500',
    team_invite: 'bg-green-500',
    project_created: 'bg-orange-500'
  }

  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date)
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return 'just now'
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h ago`
    return `${Math.floor(hrs / 24)}d ago`
  }

  return (
    <header className="flex items-center justify-between px-6 py-4 bg-slate-900 border-b border-slate-800 flex-shrink-0">
      <div className="flex items-center gap-4">
        <button onClick={onToggleSidebar}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all">
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-white font-semibold text-lg">{pageTitle}</h1>
      </div>

      <div className="flex items-center gap-3">
        {/* ── Notification Bell ── */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => { setNotifOpen(!notifOpen); if (!notifOpen) fetchNotifications() }}
            className="relative p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full
                flex items-center justify-center text-white text-xs font-bold">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-12 w-80 bg-slate-800 border border-slate-700
              rounded-2xl shadow-2xl shadow-black/50 z-50 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700">
                <div className="flex items-center gap-2">
                  <span className="text-white font-semibold text-sm">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button onClick={handleMarkAllRead}
                    className="flex items-center gap-1 text-primary text-xs hover:text-primary/80 transition-colors">
                    <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto">
                {loadingNotifs ? (
                  <div className="flex items-center justify-center py-10">
                    <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="text-center py-10">
                    <Bell className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                    <p className="text-slate-400 text-sm">No notifications yet</p>
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div key={notif._id}
                      onClick={() => !notif.isRead && handleMarkRead(notif._id)}
                      className={`flex items-start gap-3 px-4 py-3 border-b border-slate-700/50
                        hover:bg-slate-700/50 transition-all cursor-pointer group
                        ${!notif.isRead ? 'bg-slate-700/30' : ''}`}
                    >
                      <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${typeColor[notif.type] || 'bg-primary'}`} />
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs leading-relaxed ${!notif.isRead ? 'text-white' : 'text-slate-400'}`}>
                          {notif.message}
                        </p>
                        <p className="text-slate-600 text-xs mt-1">{timeAgo(notif.createdAt)}</p>
                      </div>
                      <button onClick={(e) => handleDelete(e, notif._id)}
                        className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition-all flex-shrink-0 mt-1">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      {!notif.isRead && <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-2" />}
                    </div>
                  ))
                )}
              </div>

              {notifications.length > 0 && (
                <div className="px-4 py-2 border-t border-slate-700 text-center">
                  <p className="text-slate-500 text-xs">
                    {notifications.length} notification{notifications.length !== 1 ? 's' : ''} total
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── User Dropdown ── */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-800 transition-all">
              <div className="relative">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                  <span className="text-white text-sm font-bold">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
                {/* Online dot on avatar */}
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-slate-900" />
              </div>
              <span className="text-white text-sm font-medium hidden sm:block">{user?.name}</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 bg-slate-800 border-slate-700 text-slate-300">
            <DropdownMenuLabel className="text-white">{user?.name}</DropdownMenuLabel>
            <DropdownMenuLabel className="text-slate-500 text-xs font-normal -mt-2">{user?.email}</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-slate-700" />
            <DropdownMenuItem onClick={() => navigate('/profile')}
              className="cursor-pointer hover:bg-slate-700 hover:text-white focus:bg-slate-700 focus:text-white">
              <User className="w-4 h-4 mr-2" /> Profile
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-slate-700" />
            <DropdownMenuItem onClick={handleLogout}
              className="cursor-pointer text-red-400 hover:bg-red-400/10 hover:text-red-400 focus:bg-red-400/10 focus:text-red-400">
              <LogOut className="w-4 h-4 mr-2" /> Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

export default Navbar