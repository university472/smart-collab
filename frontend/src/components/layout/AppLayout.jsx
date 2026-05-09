import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import useSocket from '@/hooks/useSocket'

const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  // ✅ Initialize socket connection once when app layout mounts
  // This enables real-time notifications and online status tracking
  useSocket()

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      <Sidebar isOpen={sidebarOpen} />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Navbar onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />
        <main className="flex-1 overflow-y-auto p-6 bg-slate-950">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppLayout
