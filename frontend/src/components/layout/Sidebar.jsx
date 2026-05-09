import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  User,
  Zap,
  LogOut,
  Calendar
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import useAuthStore from '@/store/authStore'
import { logoutUser } from '@/api/authApi'
import { cn } from '@/lib/utils'

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: Users, label: 'Teams', path: '/teams' },
  { icon: Calendar, label: 'Calendar', path: '/calendar' }, // ✅ NEW
  { icon: User, label: 'Profile', path: '/profile' }
]

const Sidebar = ({ isOpen }) => {
  const { user, logout } = useAuthStore()

  const handleLogout = async () => {
    try {
      await logoutUser()
    } catch {
      /* silent */
    }
    logout()
    toast.success('Logged out successfully 👋')
  }

  return (
    <aside
      className={cn(
        'flex flex-col bg-slate-900 border-r border-slate-800 transition-all duration-300 flex-shrink-0',
        isOpen ? 'w-64' : 'w-16'
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-800">
        <div className="flex items-center justify-center w-9 h-9 bg-primary rounded-xl flex-shrink-0">
          <Zap className="w-5 h-5 text-white" />
        </div>
        {isOpen && (
          <div className="overflow-hidden">
            <p className="text-white font-bold text-sm leading-tight">
              Smart Collab
            </p>
            <p className="text-slate-500 text-xs">Platform</p>
          </div>
        )}
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ icon: Icon, label, path }) => (
          <NavLink
            key={path}
            to={path}
            end
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium w-full transition-all duration-200',
                isActive
                  ? 'bg-primary text-white shadow-lg shadow-primary/25'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              )
            }
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            {isOpen && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User Info + Logout */}
      <div className="px-3 py-4 border-t border-slate-800 space-y-2">
        {isOpen && user && (
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-slate-800/50">
            <div className="relative flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <span className="text-white text-xs font-bold">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              {/* Online dot */}
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-slate-900" />
            </div>
            <div className="overflow-hidden">
              <p className="text-white text-xs font-medium truncate">
                {user?.name}
              </p>
              <p className="text-slate-500 text-xs truncate">{user?.email}</p>
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          className={cn(
            'flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium',
            'text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-all duration-200',
            !isOpen && 'justify-center'
          )}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {isOpen && <span>Logout</span>}
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
