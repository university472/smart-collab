import { useState, useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'react-hot-toast'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createTask } from '@/api/taskApi'

// ✅ FIX: formData used 'dueDate' but Task model field is 'deadline'.
// Renamed throughout: dueDate → deadline.

const CreateTaskModal = ({
  open,
  onClose,
  projectId,
  teamMembers,
  defaultStatus,
  onCreated
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: defaultStatus || 'todo',
    assignedTo: '',
    deadline: '' // ✅ was 'dueDate' — Task model uses 'deadline'
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  // Sync status column when modal opens from a specific column's + button
  useEffect(() => {
    setFormData((prev) => ({ ...prev, status: defaultStatus || 'todo' }))
  }, [defaultStatus, open])

  const validate = () => {
    const e = {}
    if (!formData.title.trim()) e.title = 'Task title is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const payload = {
        title: formData.title.trim(),
        projectId,
        priority: formData.priority,
        status: formData.status
      }
      // Only include optional fields if they have a value
      if (formData.description.trim())
        payload.description = formData.description.trim()
      if (formData.assignedTo) payload.assignedTo = formData.assignedTo
      if (formData.deadline) payload.deadline = formData.deadline // ✅ correct field name

      const res = await createTask(payload)
      toast.success('Task created! ✅')
      onCreated(res.data.task)
      // Reset form
      setFormData({
        title: '',
        description: '',
        priority: 'medium',
        status: defaultStatus || 'todo',
        assignedTo: '',
        deadline: ''
      })
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task.')
    } finally {
      setLoading(false)
    }
  }

  const selectClass =
    'w-full bg-slate-800 border border-slate-600 text-white rounded-md px-3 py-2 text-sm focus:outline-none focus:border-primary'

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-700 text-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-white">Create New Task</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Title */}
          <div className="space-y-2">
            <Label className="text-slate-300">Task Title *</Label>
            <Input
              placeholder="e.g. Design login page"
              value={formData.title}
              onChange={(e) => {
                setFormData({ ...formData, title: e.target.value })
                setErrors({})
              }}
              className={`bg-slate-800 border-slate-600 text-white placeholder:text-slate-500
                ${errors.title ? 'border-red-500' : ''}`}
            />
            {errors.title && (
              <p className="text-red-400 text-xs">{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label className="text-slate-300">Description (optional)</Label>
            <Input
              placeholder="Task details..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
            />
          </div>

          {/* Priority + Status */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-slate-300">Priority</Label>
              <select
                value={formData.priority}
                onChange={(e) =>
                  setFormData({ ...formData, priority: e.target.value })
                }
                className={selectClass}
              >
                <option value="low">🟢 Low</option>
                <option value="medium">🔵 Medium</option>
                <option value="high">🟠 High</option>
                <option value="urgent">🔴 Urgent</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">Status</Label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
                className={selectClass}
              >
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="in-review">In Review</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Assign To */}
          <div className="space-y-2">
            <Label className="text-slate-300">
              Assign To
              <span className="text-slate-500 font-normal ml-1">
                (optional)
              </span>
            </Label>
            <select
              value={formData.assignedTo}
              onChange={(e) =>
                setFormData({ ...formData, assignedTo: e.target.value })
              }
              className={selectClass}
            >
              {/* ✅ "Unassigned" means no one is responsible yet — task sits in backlog */}
              <option value="">— Unassigned —</option>
              {teamMembers?.map((m) => {
                // Backend returns members as { user: {...}, role } objects
                const memberId = m.user?._id || m._id
                const memberName = m.user?.name || m.name
                return (
                  <option key={memberId} value={memberId}>
                    {memberName}
                  </option>
                )
              })}
            </select>
            <p className="text-slate-600 text-xs">
              Unassigned&quot; = no one owns this task yet. Assign later from the
              task detail.
            </p>
          </div>

          {/* Deadline */}
          <div className="space-y-2">
            <Label className="text-slate-300">
              Deadline
              <span className="text-slate-500 font-normal ml-1">
                (optional)
              </span>
            </Label>
            <Input
              type="date"
              value={formData.deadline}
              onChange={(e) =>
                setFormData({ ...formData, deadline: e.target.value })
              }
              className="bg-slate-800 border-slate-600 text-white"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="flex-1 text-slate-400 hover:text-white border border-slate-700 hover:bg-slate-800"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-primary hover:bg-primary/90 text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Task'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default CreateTaskModal
