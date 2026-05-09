import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Loader2 } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import KanbanBoard from '@/components/tasks/KanbanBoard'
import CreateTaskModal from '@/components/tasks/CreateTaskModal'
import TaskDetailModal from '@/components/tasks/TaskDetailModal'
import { getProjectTasks, updateTaskStatus } from '@/api/taskApi'
import { getProjectById } from '@/api/projectApi'
import { getTeamById } from '@/api/teamApi'

const TasksPage = () => {
  const { projectId } = useParams()
  const navigate = useNavigate()

  const [tasks, setTasks] = useState([])
  const [project, setProject] = useState(null)
  const [teamMembers, setTeamMembers] = useState([])
  const [loading, setLoading] = useState(true)

  const [showCreate, setShowCreate] = useState(false)
  const [defaultStatus, setDefaultStatus] = useState('todo')
  const [selectedTask, setSelectedTask] = useState(null)
  const [showDetail, setShowDetail] = useState(false)

  // ✅ Store teamId separately so back button always works
  const [teamId, setTeamId] = useState(null)

  useEffect(() => {
    fetchData()
  }, [projectId])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [projRes, tasksRes] = await Promise.all([
        getProjectById(projectId),
        getProjectTasks(projectId)
      ])

      const proj = projRes.data.project
      setProject(proj)
      setTasks(tasksRes.data.tasks || [])

      // ✅ FIX: project.team can be an object { _id, name } or a plain string ID
      const resolvedTeamId = proj?.team?._id || proj?.team
      setTeamId(resolvedTeamId)

      // Load team members for the assign dropdown
      if (resolvedTeamId) {
        const teamRes = await getTeamById(resolvedTeamId)
        // ✅ Backend returns members as [{ user: {...}, role, joinedAt }]
        // CreateTaskModal expects the full member objects — pass them as-is
        setTeamMembers(teamRes.data.team?.members || [])
      }
    } catch {
      toast.error('Failed to load tasks.')
    } finally {
      setLoading(false)
    }
  }

  const handleTaskCreated = (newTask) => setTasks((prev) => [newTask, ...prev])
  const handleTaskDeleted = (taskId) =>
    setTasks((prev) => prev.filter((t) => t._id !== taskId))
  const handleTaskUpdated = (updated) =>
    setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)))

  const handleAddTask = (status) => {
    setDefaultStatus(status)
    setShowCreate(true)
  }

  const handleTaskClick = (task) => {
    setSelectedTask(task)
    setShowDetail(true)
  }

  // Drag-and-drop: optimistic update then sync with backend
  const handleStatusChange = async (taskId, newStatus) => {
    setTasks((prev) =>
      prev.map((t) => (t._id === taskId ? { ...t, status: newStatus } : t))
    )
    try {
      await updateTaskStatus(taskId, newStatus)
    } catch {
      toast.error('Failed to update status.')
      fetchData() // revert on error
    }
  }

  const statusColors = {
    todo: 'text-slate-400',
    'in-progress': 'text-blue-400',
    'in-review': 'text-yellow-400',
    completed: 'text-green-400'
  }
  const statusLabels = {
    todo: 'To Do',
    'in-progress': 'In Progress',
    'in-review': 'In Review',
    completed: 'Done'
  }

  return (
    <div className="space-y-5 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          {/* ✅ FIX: back button now uses stored teamId, never undefined */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(teamId ? `/projects/${teamId}` : '/teams')}
            className="text-slate-400 hover:text-white hover:bg-slate-800 p-2"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h2 className="text-white text-xl font-bold">
              {loading ? 'Loading...' : project?.name}
            </h2>
            <p className="text-slate-400 text-sm mt-0.5">
              {tasks.length} task{tasks.length !== 1 ? 's' : ''} total
            </p>
          </div>
        </div>

        <Button
          onClick={() => handleAddTask('todo')}
          className="bg-primary hover:bg-primary/90 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Task
        </Button>
      </div>

      {/* Quick stats bar */}
      {tasks.length > 0 && (
        <div className="flex items-center gap-4 flex-shrink-0">
          {['todo', 'in-progress', 'in-review', 'completed'].map((s) => {
            const count = tasks.filter((t) => t.status === s).length
            return (
              <div key={s} className="flex items-center gap-1.5">
                <span className={`text-lg font-bold ${statusColors[s]}`}>
                  {count}
                </span>
                <span className="text-slate-500 text-xs hidden sm:block">
                  {statusLabels[s]}
                </span>
              </div>
            )
          })}
        </div>
      )}

      {/* Board */}
      {loading ? (
        <div className="flex items-center justify-center flex-1 py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="flex-1 overflow-x-auto">
          <KanbanBoard
            tasks={tasks}
            onTaskClick={handleTaskClick}
            onAddTask={handleAddTask}
            onStatusChange={handleStatusChange}
          />
        </div>
      )}

      {/* Create Task Modal */}
      <CreateTaskModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        projectId={projectId}
        teamMembers={teamMembers}
        defaultStatus={defaultStatus}
        onCreated={handleTaskCreated}
      />

      {/* Task Detail Modal */}
      <TaskDetailModal
        task={selectedTask}
        open={showDetail}
        onClose={() => {
          setShowDetail(false)
          setSelectedTask(null)
        }}
        onDeleted={handleTaskDeleted}
        onUpdated={handleTaskUpdated}
      />
    </div>
  )
}

export default TasksPage
