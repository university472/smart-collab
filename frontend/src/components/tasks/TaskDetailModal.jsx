import { useState, useEffect, useRef } from 'react'
import {
  Loader2,
  Trash2,
  Send,
  X,
  Calendar,
  User,
  Plus,
  Check,
  Tag,
  CheckCircle2,
  Clock
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  deleteTask,
  updateTask,
  updateTaskStatus,
  updateSubtasks
} from '@/api/taskApi'
import { addComment, getTaskComments, deleteComment } from '@/api/commentApi'
import useAuthStore from '@/store/authStore'

// ── Who can mark a task complete? ────────────────────────────
// Backend rule: ANY team member can change task status (see updateTaskStatus route)
// So: assignee, creator, admin, lead — all can mark complete
// The "Mark as Complete" button is shown to everyone EXCEPT when already completed

const TaskDetailModal = ({ task, open, onClose, onDeleted, onUpdated }) => {
  const { user } = useAuthStore()

  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [loadingComment, setLoadingComment] = useState(false)
  const [loadingDelete, setLoadingDelete] = useState(false)
  const [loadingComments, setLoadingComments] = useState(false)
  const [subtasks, setSubtasks] = useState([])
  const [newSubtask, setNewSubtask] = useState('')
  const [savingSubtasks, setSavingSubtasks] = useState(false)

  // ✅ Controlled status state — stays in sync with task prop
  const [currentStatus, setCurrentStatus] = useState(task?.status || 'todo')
  const [markingComplete, setMarkingComplete] = useState(false)

  const subtaskRef = useRef(null)
  const sel =
    'bg-slate-700 border border-slate-600 text-white rounded-md px-2 py-1.5 text-xs focus:outline-none focus:border-primary'

  // Sync local state when task prop changes (e.g. opened for different task)
  useEffect(() => {
    if (open && task?._id) {
      fetchComments()
      setSubtasks(task.subtasks ? [...task.subtasks] : [])
      setCurrentStatus(task.status || 'todo')
    }
  }, [open, task?._id])

  const fetchComments = async () => {
    setLoadingComments(true)
    try {
      const res = await getTaskComments(task._id)
      setComments(res.data.comments || [])
    } catch {
      toast.error('Failed to load comments.')
    } finally {
      setLoadingComments(false)
    }
  }

  // ── Comments ──────────────────────────────────────────────
  const handleAddComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim()) return
    setLoadingComment(true)
    try {
      const res = await addComment({
        taskId: task._id,
        content: newComment.trim()
      })
      setComments((p) => [...p, res.data.comment])
      setNewComment('')
    } catch {
      toast.error('Failed to add comment.')
    } finally {
      setLoadingComment(false)
    }
  }

  const handleDeleteComment = async (id) => {
    try {
      await deleteComment(id)
      setComments((p) => p.filter((c) => c._id !== id))
    } catch {
      toast.error('Failed to delete comment.')
    }
  }

  // ── Delete task ───────────────────────────────────────────
  const handleDeleteTask = async () => {
    if (!confirm('Delete this task permanently?')) return
    setLoadingDelete(true)
    try {
      await deleteTask(task._id)
      toast.success('Task deleted.')
      onDeleted(task._id)
      onClose()
    } catch {
      toast.error('Failed to delete task.')
    } finally {
      setLoadingDelete(false)
    }
  }

  // ── Status change via dropdown ────────────────────────────
  // ✅ Uses controlled value — dropdown always shows the real current status
  const handleStatusChange = async (e) => {
    const newStatus = e.target.value
    setCurrentStatus(newStatus) // optimistic update
    try {
      const res = await updateTask(task._id, { status: newStatus })
      onUpdated(res.data.task)
      toast.success('Status updated ✅')
    } catch {
      setCurrentStatus(task.status) // revert on failure
      toast.error('Failed to update status.')
    }
  }

  const handlePriorityChange = async (e) => {
    try {
      const res = await updateTask(task._id, { priority: e.target.value })
      onUpdated(res.data.task)
    } catch {
      toast.error('Failed to update priority.')
    }
  }

  // ── MARK AS COMPLETE (dedicated button) ───────────────────
  // Uses PATCH /api/tasks/:id/status  (the dedicated status endpoint)
  // Backend sends task_completed notification to task creator automatically
  const handleMarkComplete = async () => {
    if (currentStatus === 'completed') return
    setMarkingComplete(true)
    try {
      const res = await updateTaskStatus(task._id, 'completed')
      setCurrentStatus('completed')
      onUpdated(res.data.task)
      toast.success('Task marked as completed! 🎉')
    } catch {
      toast.error('Failed to mark complete.')
    } finally {
      setMarkingComplete(false)
    }
  }

  // ── Reopen task ───────────────────────────────────────────
  const handleReopen = async () => {
    try {
      const res = await updateTaskStatus(task._id, 'todo')
      setCurrentStatus('todo')
      onUpdated(res.data.task)
      toast.success('Task reopened.')
    } catch {
      toast.error('Failed to reopen task.')
    }
  }

  // ── Subtasks ──────────────────────────────────────────────
  const persist = async (updated) => {
    setSavingSubtasks(true)
    try {
      await updateSubtasks(task._id, updated)
      onUpdated({ ...task, subtasks: updated })
    } catch {
      toast.error('Failed to save subtasks.')
    } finally {
      setSavingSubtasks(false)
    }
  }

  const handleAddSubtask = async (e) => {
    e?.preventDefault()
    const t = newSubtask.trim()
    if (!t) return
    const updated = [...subtasks, { title: t, isCompleted: false }]
    setSubtasks(updated)
    setNewSubtask('')
    subtaskRef.current?.focus()
    await persist(updated)
  }

  const handleToggle = async (i) => {
    const updated = subtasks.map((s, idx) =>
      idx === i ? { ...s, isCompleted: !s.isCompleted } : s
    )
    setSubtasks(updated)
    await persist(updated)
  }

  const handleDeleteSubtask = async (i) => {
    const updated = subtasks.filter((_, idx) => idx !== i)
    setSubtasks(updated)
    await persist(updated)
  }

  if (!task) return null

  const isOwner =
    task.createdBy?._id === user?._id || task.createdBy === user?._id
  const isAssignee =
    task.assignedTo?._id === user?._id || task.assignedTo === user?._id
  const isCompleted = currentStatus === 'completed'
  const done = subtasks.filter((s) => s.isCompleted).length
  const pct =
    subtasks.length > 0 ? Math.round((done / subtasks.length) * 100) : 0
  const allSubsDone = subtasks.length > 0 && done === subtasks.length

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-700 text-white sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* ── Header ── */}
        <DialogHeader>
          <div className="flex items-start justify-between gap-3 pr-6">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              {/* Completed checkmark on title */}
              {isCompleted && (
                <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
              )}
              <DialogTitle
                className={`text-base font-semibold leading-snug
                ${isCompleted ? 'line-through text-slate-400' : 'text-white'}`}
              >
                {task.title}
              </DialogTitle>
            </div>
            {isOwner && (
              <Button
                onClick={handleDeleteTask}
                disabled={loadingDelete}
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-red-400 hover:bg-red-400/10 flex-shrink-0"
              >
                {loadingDelete ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
              </Button>
            )}
          </div>
        </DialogHeader>

        <div className="space-y-5 mt-2">
          {/* ── COMPLETION BANNER ─────────────────────────────── */}
          {isCompleted ? (
            <div
              className="bg-green-500/10 border border-green-500/30 rounded-xl p-4
              flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-green-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <p className="text-green-400 font-semibold text-sm">
                    Task Completed
                  </p>
                  <p className="text-green-600 text-xs mt-0.5">
                    This task has been marked as done
                  </p>
                </div>
              </div>
              {/* Allow reopening the task */}
              <Button
                onClick={handleReopen}
                size="sm"
                variant="ghost"
                className="text-slate-400 hover:text-white hover:bg-slate-700
                  border border-slate-600 text-xs flex-shrink-0"
              >
                <Clock className="w-3.5 h-3.5 mr-1.5" />
                Reopen
              </Button>
            </div>
          ) : (
            /* ── MARK AS COMPLETE BUTTON ──────────────────────── */
            /* Visible to everyone — assignee, creator, admin, lead */
            /* Most prominent action on the modal */
            <Button
              onClick={handleMarkComplete}
              disabled={markingComplete}
              className="w-full bg-green-600 hover:bg-green-500 text-white h-11
                font-medium text-sm flex items-center justify-center gap-2
                transition-all duration-200"
            >
              {markingComplete ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Marking complete...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Mark as Complete
                  {allSubsDone && subtasks.length > 0 && (
                    <span className="ml-1 text-green-200 text-xs">
                      · all subtasks done
                    </span>
                  )}
                </>
              )}
            </Button>
          )}

          {/* ── Status + Priority dropdowns ───────────────────── */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-800 rounded-xl p-3">
              <p className="text-slate-500 text-xs mb-1.5">Status</p>
              {/* ✅ value= (controlled) not defaultValue= (uncontrolled) */}
              <select
                value={currentStatus}
                onChange={handleStatusChange}
                className={sel + ' w-full'}
              >
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="in-review">In Review</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className="bg-slate-800 rounded-xl p-3">
              <p className="text-slate-500 text-xs mb-1.5">Priority</p>
              <select
                defaultValue={task.priority}
                onChange={handlePriorityChange}
                className={sel + ' w-full'}
              >
                <option value="low">🟢 Low</option>
                <option value="medium">🔵 Medium</option>
                <option value="high">🟠 High</option>
                <option value="urgent">🔴 Urgent</option>
              </select>
            </div>
          </div>

          {/* ── Assigned + Deadline ───────────────────────────── */}
          <div className="flex items-center gap-4 flex-wrap">
            {task.assignedTo && (
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-slate-400" />
                <span className="text-slate-400 text-sm">
                  Assigned to{' '}
                  <span
                    className={`font-medium ${isAssignee ? 'text-primary' : 'text-white'}`}
                  >
                    {isAssignee ? 'you' : task.assignedTo?.name}
                  </span>
                </span>
              </div>
            )}
            {task.deadline && (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span className="text-slate-400 text-sm">
                  Due{' '}
                  <span
                    className={`font-medium ${
                      new Date(task.deadline) < new Date() && !isCompleted
                        ? 'text-red-400'
                        : 'text-white'
                    }`}
                  >
                    {new Date(task.deadline).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                  {new Date(task.deadline) < new Date() && !isCompleted && (
                    <span className="text-red-400 ml-1 text-xs">· Overdue</span>
                  )}
                </span>
              </div>
            )}
          </div>

          {/* ── Description ───────────────────────────────────── */}
          {task.description && (
            <div className="bg-slate-800 rounded-xl p-4">
              <p className="text-slate-500 text-xs mb-2">Description</p>
              <p className="text-slate-300 text-sm leading-relaxed">
                {task.description}
              </p>
            </div>
          )}

          {/* ── Tags ──────────────────────────────────────────── */}
          {task.tags && task.tags.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <Tag className="w-3.5 h-3.5 text-slate-500" />
              {task.tags.map((t) => (
                <span
                  key={t}
                  className="text-xs px-2 py-0.5 bg-primary/10 border border-primary/20
                    text-primary rounded-full"
                >
                  {t}
                </span>
              ))}
            </div>
          )}

          {/* ── SUBTASKS ──────────────────────────────────────── */}
          <div className="bg-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <p className="text-white text-sm font-medium">Subtasks</p>
                {subtasks.length > 0 && (
                  <span className="text-slate-500 text-xs">
                    {done}/{subtasks.length}
                  </span>
                )}
                {savingSubtasks && (
                  <Loader2 className="w-3 h-3 animate-spin text-slate-500" />
                )}
                {/* All subtasks done hint */}
                {allSubsDone && !isCompleted && (
                  <span className="text-green-400 text-xs font-medium ml-1">
                    · ready to complete!
                  </span>
                )}
              </div>
              {subtasks.length > 0 && (
                <span
                  className={`text-xs font-medium ${
                    pct === 100 ? 'text-green-400' : 'text-primary'
                  }`}
                >
                  {pct}%
                </span>
              )}
            </div>

            {/* Progress bar */}
            {subtasks.length > 0 && (
              <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden mb-4">
                <div
                  className={`h-full rounded-full transition-all duration-500
                    ${pct === 100 ? 'bg-green-500' : 'bg-primary'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            )}

            {/* Subtask list */}
            {subtasks.length > 0 && (
              <div className="space-y-1.5 mb-3">
                {subtasks.map((sub, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2.5 group py-1.5 px-2
                      rounded-lg hover:bg-slate-700/50 transition-all"
                  >
                    <button
                      onClick={() => handleToggle(i)}
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center
                        flex-shrink-0 transition-all
                        ${
                          sub.isCompleted
                            ? 'bg-green-500 border-green-500'
                            : 'border-slate-600 hover:border-primary'
                        }`}
                    >
                      {sub.isCompleted && (
                        <Check className="w-3 h-3 text-white" strokeWidth={3} />
                      )}
                    </button>
                    <span
                      className={`flex-1 text-sm transition-all
                      ${
                        sub.isCompleted
                          ? 'line-through text-slate-500'
                          : 'text-slate-300'
                      }`}
                    >
                      {sub.title}
                    </span>
                    <button
                      onClick={() => handleDeleteSubtask(i)}
                      className="opacity-0 group-hover:opacity-100 text-slate-600
                        hover:text-red-400 transition-all"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add subtask */}
            <form onSubmit={handleAddSubtask} className="flex gap-2">
              <Input
                ref={subtaskRef}
                placeholder="Add a subtask..."
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white
                  placeholder:text-slate-500 text-sm h-8"
              />
              <Button
                type="submit"
                size="sm"
                disabled={!newSubtask.trim()}
                className="bg-primary/20 hover:bg-primary/40 text-primary
                  border border-primary/30 h-8 px-3 flex-shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
              </Button>
            </form>
          </div>

          {/* ── COMMENTS ──────────────────────────────────────── */}
          <div>
            <p className="text-white font-semibold text-sm mb-3">
              Comments ({comments.length})
            </p>

            {loadingComments ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
              </div>
            ) : comments.length === 0 ? (
              <div
                className="text-center py-6 text-slate-500 text-sm
                bg-slate-800/50 rounded-xl"
              >
                No comments yet. Be the first!
              </div>
            ) : (
              <div className="space-y-3 max-h-48 overflow-y-auto">
                {comments.map((c) => (
                  <div
                    key={c._id}
                    className="flex items-start gap-3 bg-slate-800/50 rounded-xl p-3"
                  >
                    <div
                      className="w-7 h-7 rounded-full bg-primary/30 flex items-center
                      justify-center flex-shrink-0"
                    >
                      <span className="text-primary text-xs font-bold">
                        {c.author?.name?.charAt(0)?.toUpperCase() || '?'}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-white text-xs font-medium">
                            {c.author?.name || 'Unknown'}
                          </span>
                          {c.isEdited && (
                            <span className="text-slate-600 text-xs">
                              (edited)
                            </span>
                          )}
                        </div>
                        <span className="text-slate-600 text-xs flex-shrink-0">
                          {new Date(c.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-slate-300 text-sm leading-relaxed">
                        {c.content}
                      </p>
                    </div>
                    {c.author?._id === user?._id && (
                      <button
                        onClick={() => handleDeleteComment(c._id)}
                        className="text-slate-600 hover:text-red-400
                          transition-colors flex-shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddComment} className="flex gap-2 mt-3">
              <Input
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="bg-slate-800 border-slate-700 text-white
                  placeholder:text-slate-500 text-sm"
              />
              <Button
                type="submit"
                size="sm"
                disabled={loadingComment || !newComment.trim()}
                className="bg-primary hover:bg-primary/90 text-white
                  px-3 flex-shrink-0"
              >
                {loadingComment ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default TaskDetailModal
