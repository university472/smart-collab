import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Calendar, Loader2 } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { getMyTasks } from '@/api/taskApi'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
]

const priorityColors = {
  low: 'bg-slate-500/80',
  medium: 'bg-blue-500/80',
  high: 'bg-orange-500/80',
  urgent: 'bg-red-500/80'
}

const statusColors = {
  todo: 'border-l-slate-500',
  'in-progress': 'border-l-blue-500',
  'in-review': 'border-l-yellow-500',
  completed: 'border-l-green-500'
}

const CalendarPage = () => {
  const today = new Date()
  const [currentDate, setCurrentDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  )
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDay, setSelectedDay] = useState(null)

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    try {
      const res = await getMyTasks()
      setTasks(res.data.tasks || [])
    } catch {
      toast.error('Failed to load tasks.')
    } finally {
      setLoading(false)
    }
  }

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDayOfMonth = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))
  const goToToday = () => {
    setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1))
    setSelectedDay(today.getDate())
  }

  // ── Get tasks for a specific day ──
  const getTasksForDay = (day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return tasks.filter((t) => {
      if (!t.deadline) return false
      return t.deadline.slice(0, 10) === dateStr
    })
  }

  // ── Selected day tasks ──
  const selectedTasks = selectedDay ? getTasksForDay(selectedDay) : []

  // ── Build calendar grid ──
  const calendarDays = []
  for (let i = 0; i < firstDayOfMonth; i++) calendarDays.push(null)
  for (let d = 1; d <= daysInMonth; d++) calendarDays.push(d)

  const isToday = (day) =>
    day === today.getDate() &&
    month === today.getMonth() &&
    year === today.getFullYear()

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-white text-xl font-bold flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Task Calendar
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">
            View your tasks by deadline
          </p>
        </div>
        <Button
          onClick={goToToday}
          variant="outline"
          className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 bg-transparent"
        >
          Today
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Calendar Grid ── */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          {/* Month Navigation */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
            <button
              onClick={prevMonth}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h3 className="text-white font-bold text-lg">
              {MONTHS[month]} {year}
            </h3>
            <button
              onClick={nextMonth}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="p-4">
              {/* Day headers */}
              <div className="grid grid-cols-7 mb-2">
                {DAYS.map((d) => (
                  <div
                    key={d}
                    className="text-center text-slate-500 text-xs font-medium py-2"
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* Calendar cells */}
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((day, i) => {
                  const dayTasks = day ? getTasksForDay(day) : []
                  const isSelected = day === selectedDay
                  const isTodayCell = day ? isToday(day) : false

                  return (
                    <div
                      key={i}
                      onClick={() =>
                        day && setSelectedDay(day === selectedDay ? null : day)
                      }
                      className={`min-h-16 rounded-xl p-1.5 transition-all
                        ${!day ? '' : 'cursor-pointer hover:bg-slate-800'}
                        ${isSelected ? 'bg-primary/10 border border-primary/40' : 'border border-transparent'}
                        ${isTodayCell && !isSelected ? 'bg-slate-800/50 border border-slate-700' : ''}`}
                    >
                      {day && (
                        <>
                          <span
                            className={`text-xs font-medium block text-center w-6 h-6 
                            rounded-full flex items-center justify-center mx-auto mb-1
                            ${isTodayCell ? 'bg-primary text-white' : 'text-slate-400'}`}
                          >
                            {day}
                          </span>

                          {/* Task dots */}
                          <div className="space-y-0.5">
                            {dayTasks.slice(0, 3).map((task) => (
                              <div
                                key={task._id}
                                className={`text-white text-xs px-1 py-0.5 rounded truncate
                                  ${priorityColors[task.priority] || 'bg-slate-600/80'}`}
                              >
                                {task.title}
                              </div>
                            ))}
                            {dayTasks.length > 3 && (
                              <p className="text-slate-500 text-xs text-center">
                                +{dayTasks.length - 3} more
                              </p>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* ── Day Detail Panel ── */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <h4 className="text-white font-semibold mb-4">
            {selectedDay
              ? `${MONTHS[month]} ${selectedDay}, ${year}`
              : 'Select a day'}
          </h4>

          {!selectedDay ? (
            <div className="text-center py-12">
              <Calendar className="w-10 h-10 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">
                Click on a day to see tasks
              </p>
            </div>
          ) : selectedTasks.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Calendar className="w-6 h-6 text-slate-600" />
              </div>
              <p className="text-slate-400 text-sm">No tasks due this day</p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedTasks.map((task) => (
                <div
                  key={task._id}
                  className={`bg-slate-800 rounded-xl p-3 border-l-4 ${statusColors[task.status] || 'border-l-slate-500'}`}
                >
                  <p className="text-white text-sm font-medium leading-snug mb-1">
                    {task.title}
                  </p>
                  {task.project?.name && (
                    <p className="text-slate-500 text-xs mb-2">
                      {task.project.name}
                    </p>
                  )}
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full text-white
                      ${priorityColors[task.priority] || 'bg-slate-600'}`}
                    >
                      {task.priority}
                    </span>
                    <span className="text-slate-500 text-xs capitalize">
                      {task.status?.replace('-', ' ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Legend */}
          <div className="mt-6 pt-4 border-t border-slate-800">
            <p className="text-slate-500 text-xs mb-3">Priority Legend</p>
            <div className="space-y-1.5">
              {Object.entries(priorityColors).map(([key, color]) => (
                <div key={key} className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-sm ${color}`} />
                  <span className="text-slate-400 text-xs capitalize">
                    {key}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CalendarPage
