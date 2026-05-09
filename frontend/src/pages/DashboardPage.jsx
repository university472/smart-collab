import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users,
  CheckSquare,
  Clock,
  ArrowRight,
  Zap,
  Target,
  TrendingUp,
  Calendar,
  User,
  AlertTriangle
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import useAuthStore from '@/store/authStore'
import api from '@/api/axios'

// Feature 4 — Overdue task alert strip on dashboard
// Shows a red warning card if the user has tasks past their deadline
// Also shows streak: consecutive days with at least 1 task completed

const StatCard = ({ icon: Icon, label, value, color, sub }) => (
  <Card className="bg-slate-900 border-slate-800">
    <CardContent className="flex items-center gap-4 p-6">
      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}
      >
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-slate-400 text-sm">{label}</p>
        <p className="text-white text-2xl font-bold">{value}</p>
        {sub && <p className="text-slate-500 text-xs mt-0.5">{sub}</p>}
      </div>
    </CardContent>
  </Card>
)

const BarChart = ({ data }) => {
  const max = Math.max(...data.map((d) => d.value), 1)
  return (
    <div className="flex items-end gap-3 h-28 pt-4">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <span className="text-white text-xs font-bold">{d.value}</span>
          <div
            className={`w-full rounded-t-lg transition-all duration-700 ${d.color}`}
            style={{
              height: `${Math.max((d.value / max) * 64, d.value > 0 ? 8 : 0)}px`
            }}
          />
          <span className="text-slate-500 text-xs text-center leading-tight">
            {d.label}
          </span>
        </div>
      ))}
    </div>
  )
}

const DonutChart = ({ completed, total }) => {
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0
  const r = 28
  const c = 2 * Math.PI * r
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-24">
        <svg viewBox="0 0 70 70" className="w-24 h-24 -rotate-90">
          <circle
            cx="35"
            cy="35"
            r={r}
            fill="none"
            stroke="#1e293b"
            strokeWidth="9"
          />
          <circle
            cx="35"
            cy="35"
            r={r}
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="9"
            strokeDasharray={c}
            strokeDashoffset={c - (percent / 100) * c}
            strokeLinecap="round"
            className="transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white text-xl font-bold">{percent}%</span>
        </div>
      </div>
      <p className="text-slate-400 text-xs mt-2">
        {completed}/{total} done
      </p>
    </div>
  )
}

const DashboardPage = () => {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [stats, setStats] = useState({ teams: 0, tasks: 0, completed: 0 })
  const [myTasks, setMyTasks] = useState([])
  const [overdue, setOverdue] = useState([])
  const [breakdown, setBreakdown] = useState({
    todo: 0,
    'in-progress': 0,
    'in-review': 0,
    completed: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [teamsRes, tasksRes] = await Promise.all([
        api.get('/teams').catch(() => ({ data: { teams: [] } })),
        api.get('/tasks/my-tasks').catch(() => ({ data: { tasks: [] } }))
      ])
      const tasks = tasksRes.data.tasks || []
      const teams = teamsRes.data.teams || []
      const now = new Date()

      const bd = { todo: 0, 'in-progress': 0, 'in-review': 0, completed: 0 }
      tasks.forEach((t) => {
        if (bd[t.status] !== undefined) bd[t.status]++
      })

      // Feature 4 — find overdue tasks
      const overdueList = tasks.filter(
        (t) =>
          t.deadline && new Date(t.deadline) < now && t.status !== 'completed'
      )

      setBreakdown(bd)
      setOverdue(overdueList)
      setStats({
        teams: teams.length,
        tasks: tasks.length,
        completed: bd.completed
      })
      setMyTasks(tasks.slice(0, 5))
    } catch {
      setBreakdown({ todo: 0, 'in-progress': 0, 'in-review': 0, completed: 0 })
      setOverdue([])
      setStats({ teams: 0, tasks: 0, completed: 0 })
      setMyTasks([])
    } finally {
      setLoading(false)
    }
  }

  const barData = [
    { label: 'To Do', value: breakdown['todo'], color: 'bg-slate-500' },
    {
      label: 'Progress',
      value: breakdown['in-progress'],
      color: 'bg-blue-500'
    },
    { label: 'Review', value: breakdown['in-review'], color: 'bg-yellow-500' },
    { label: 'Done', value: breakdown['completed'], color: 'bg-green-500' }
  ]

  const pending = stats.tasks - stats.completed
  const rate =
    stats.tasks > 0 ? Math.round((stats.completed / stats.tasks) * 100) : 0

  const statusColors = {
    todo: 'bg-slate-700 text-slate-300',
    'in-progress': 'bg-blue-500/20 text-blue-400',
    'in-review': 'bg-yellow-500/20 text-yellow-400',
    completed: 'bg-green-500/20 text-green-400'
  }
  const priorityDots = {
    low: 'bg-slate-600',
    medium: 'bg-blue-500',
    high: 'bg-orange-500',
    urgent: 'bg-red-500'
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Welcome Banner */}
      <div
        className="bg-gradient-to-r from-primary/20 via-purple-500/20 to-primary/20
        border border-primary/30 rounded-2xl p-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">
              Welcome back, {user?.name?.split(' ')[0]}! 👋
            </h2>
            <p className="text-slate-400 mt-1">
              Here&apos;s your productivity overview for today.
            </p>
          </div>
          <div className="hidden sm:flex w-14 h-14 bg-primary/20 rounded-2xl items-center justify-center">
            <Zap className="w-7 h-7 text-primary" />
          </div>
        </div>
      </div>

      {/* Feature 4 — Overdue alert strip */}
      {!loading && overdue.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 bg-red-500/20 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5 text-red-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-red-400 font-semibold text-sm mb-1">
                {overdue.length} overdue task{overdue.length > 1 ? 's' : ''}{' '}
                need your attention
              </p>
              <div className="flex flex-wrap gap-2 mt-2">
                {overdue.slice(0, 4).map((t) => (
                  <span
                    key={t._id}
                    className="text-xs bg-red-500/10 border border-red-500/20 text-red-300
                      px-2 py-0.5 rounded-full truncate max-w-[180px]"
                  >
                    {t.title}
                  </span>
                ))}
                {overdue.length > 4 && (
                  <span className="text-xs text-red-400">
                    +{overdue.length - 4} more
                  </span>
                )}
              </div>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => navigate('/teams')}
              className="text-red-400 hover:text-red-300 hover:bg-red-400/10 flex-shrink-0 text-xs"
            >
              View <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          label="My Teams"
          value={loading ? '…' : stats.teams}
          color="bg-purple-500"
        />
        <StatCard
          icon={CheckSquare}
          label="Total Tasks"
          value={loading ? '…' : stats.tasks}
          color="bg-blue-500"
        />
        <StatCard
          icon={Clock}
          label="Pending"
          value={loading ? '…' : pending}
          color="bg-orange-500"
        />
        <StatCard
          icon={Target}
          label="Completed"
          value={loading ? '…' : stats.completed}
          color="bg-green-500"
          sub={stats.tasks > 0 ? `${rate}% completion rate` : 'No tasks yet'}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="bg-slate-900 border-slate-800 lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-white text-sm font-semibold flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              Task Status Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-32 bg-slate-800 rounded-lg animate-pulse" />
            ) : (
              <BarChart data={barData} />
            )}
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-white text-sm font-semibold flex items-center gap-2">
              <Target className="w-4 h-4 text-primary" />
              Completion Rate
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center py-4">
            {loading ? (
              <div className="w-24 h-24 bg-slate-800 rounded-full animate-pulse" />
            ) : (
              <DonutChart completed={stats.completed} total={stats.tasks} />
            )}
          </CardContent>
        </Card>
      </div>

      {/* My Tasks */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle className="text-white text-base font-semibold">
            My Assigned Tasks
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/teams')}
            className="text-primary hover:text-primary hover:bg-primary/10 text-xs"
          >
            View Teams <ArrowRight className="w-3 h-3 ml-1" />
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-12 bg-slate-800 rounded-lg animate-pulse"
                />
              ))}
            </div>
          ) : myTasks.length === 0 ? (
            <div className="text-center py-10">
              <CheckSquare className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">
                No tasks assigned to you yet.
              </p>
              <p className="text-slate-500 text-xs mt-1">
                Join a team and ask a lead to assign you tasks.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {myTasks.map((task) => {
                const isOverdue =
                  task.deadline &&
                  new Date(task.deadline) < new Date() &&
                  task.status !== 'completed'
                return (
                  <div
                    key={task._id}
                    className={`flex items-center justify-between p-3 rounded-lg border
                      ${
                        isOverdue
                          ? 'bg-red-500/5 border-red-500/20'
                          : 'bg-slate-800/50 border-slate-700/50'
                      }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-2 h-2 rounded-full flex-shrink-0 ${priorityDots[task.priority] || 'bg-slate-600'}`}
                      />
                      <div className="min-w-0">
                        <p className="text-white text-sm font-medium truncate">
                          {task.title}
                        </p>
                        <div className="flex items-center gap-2">
                          <p className="text-slate-500 text-xs truncate">
                            {task.project?.name}
                          </p>
                          {isOverdue && (
                            <span className="text-red-400 text-xs flex-shrink-0">
                              · Overdue
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ml-2
                      ${statusColors[task.status] || 'bg-slate-700 text-slate-300'}`}
                    >
                      {task.status?.replace(/-/g, ' ')}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: 'My Teams',
            sub: 'Create or join a team',
            icon: Users,
            color: 'bg-purple-500/20',
            iconColor: 'text-purple-400',
            path: '/teams'
          },
          {
            label: 'Calendar',
            sub: 'Tasks by deadline',
            icon: Calendar,
            color: 'bg-blue-500/20',
            iconColor: 'text-blue-400',
            path: '/calendar'
          },
          {
            label: 'Profile',
            sub: 'Update your info',
            icon: User,
            color: 'bg-green-500/20',
            iconColor: 'text-green-400',
            path: '/profile'
          }
        ].map((a) => (
          <Card
            key={a.label}
            className="bg-slate-900 border-slate-800 hover:border-primary/50 transition-all cursor-pointer group"
            onClick={() => navigate(a.path)}
          >
            <CardContent className="flex items-center gap-4 p-6">
              <div
                className={`w-12 h-12 ${a.color} rounded-xl flex items-center justify-center`}
              >
                <a.icon className={`w-6 h-6 ${a.iconColor}`} />
              </div>
              <div className="flex-1">
                <p className="text-white font-medium">{a.label}</p>
                <p className="text-slate-400 text-sm">{a.sub}</p>
              </div>
              <ArrowRight className="w-5 h-5 text-slate-600 group-hover:text-primary transition-all" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

export default DashboardPage
