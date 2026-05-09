import { useState } from 'react'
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
import { createProject } from '@/api/projectApi'

const CreateProjectModal = ({ open, onClose, teamId, onCreated }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    priority: 'medium',
    // ✅ FIX: Backend enum is ['active','on-hold','completed','archived'] — 'planning' does NOT exist
    status: 'active',
    deadline: ''
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!formData.name.trim()) e.name = 'Project name is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const payload = { ...formData, teamId }
      if (!payload.deadline) delete payload.deadline
      const res = await createProject(payload)
      toast.success(`Project "${res.data.project.name}" created! 🚀`)
      onCreated(res.data.project)
      setFormData({
        name: '',
        description: '',
        priority: 'medium',
        status: 'active',
        deadline: ''
      })
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create project.')
    } finally {
      setLoading(false)
    }
  }

  const field = (id, label, children) => (
    <div className="space-y-2">
      <Label className="text-slate-300">{label}</Label>
      {children}
      {errors[id] && <p className="text-red-400 text-xs">{errors[id]}</p>}
    </div>
  )

  const selectClass =
    'w-full bg-slate-800 border border-slate-600 text-white rounded-md px-3 py-2 text-sm focus:outline-none focus:border-primary'

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-700 text-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-white">Create New Project</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Name */}
          {field(
            'name',
            'Project Name *',
            <Input
              placeholder="e.g. E-Commerce Website"
              value={formData.name}
              onChange={(e) => {
                setFormData({ ...formData, name: e.target.value })
                setErrors({})
              }}
              className={`bg-slate-800 border-slate-600 text-white placeholder:text-slate-500 ${errors.name ? 'border-red-500' : ''}`}
            />
          )}

          {/* Description */}
          {field(
            'description',
            'Description (optional)',
            <Input
              placeholder="What is this project about?"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
            />
          )}

          {/* Priority + Status */}
          <div className="grid grid-cols-2 gap-3">
            {field(
              'priority',
              'Priority',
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
              </select>
            )}
            {field(
              'status',
              'Status',
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
                className={selectClass}
              >
                {/* ✅ FIX: Only valid backend enum values */}
                <option value="active">Active</option>
                <option value="on-hold">On Hold</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </select>
            )}
          </div>

          {/* Deadline */}
          {field(
            'deadline',
            'Deadline (optional)',
            <Input
              type="date"
              value={formData.deadline}
              onChange={(e) =>
                setFormData({ ...formData, deadline: e.target.value })
              }
              className="bg-slate-800 border-slate-600 text-white"
              min={new Date().toISOString().split('T')[0]}
            />
          )}

          {/* Buttons */}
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
                'Create Project'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default CreateProjectModal
