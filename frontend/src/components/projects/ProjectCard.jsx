import { useNavigate } from 'react-router-dom'
import { Calendar, Users, CheckSquare, Trash2, ArrowRight } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import useAuthStore from '@/store/authStore'

// ✅ FIX: Backend status enum is ['active','on-hold','completed','archived']
// 'planning' and 'cancelled' do NOT exist in the backend — removed
const statusConfig = {
  active: {
    label: 'Active',
    color: 'bg-green-500/20 text-green-400 border-green-500/30'
  },
  'on-hold': {
    label: 'On Hold',
    color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
  },
  completed: {
    label: 'Completed',
    color: 'bg-blue-500/20 text-blue-400 border-blue-500/30'
  },
  archived: {
    label: 'Archived',
    color: 'bg-slate-500/20 text-slate-400 border-slate-500/30'
  }
}

const priorityColor = {
  low: 'bg-slate-500',
  medium: 'bg-blue-500',
  high: 'bg-orange-500'
  // ✅ NOTE: Project model priority is ['low','medium','high'] — no 'urgent'
}

const ProjectCard = ({ project, teamId, onDelete }) => {
  const navigate = useNavigate()
  const { user } = useAuthStore()

  // ✅ Fallback to 'active' config if status is unknown
  const status = statusConfig[project.status] || statusConfig.active

  // ✅ FIX: Backend sends createdBy, not owner
  const isOwner =
    project.createdBy?._id === user?._id || project.createdBy === user?._id

  const formatDate = (date) => {
    if (!date) return null
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  return (
    <Card className="bg-slate-900 border-slate-800 hover:border-slate-600 transition-all duration-200 group">
      <CardContent className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div
              className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${priorityColor[project.priority] || 'bg-slate-500'}`}
            />
            <h3 className="text-white font-semibold text-sm truncate">
              {project.name}
            </h3>
          </div>
          <span
            className={`text-xs px-2 py-0.5 rounded-full border flex-shrink-0 ml-2 ${status.color}`}
          >
            {status.label}
          </span>
        </div>

        {/* Description */}
        {project.description && (
          <p className="text-slate-400 text-xs mb-4 line-clamp-2 leading-relaxed">
            {project.description}
          </p>
        )}

        {/* Stats Row */}
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          <div className="flex items-center gap-1.5 text-slate-400 text-xs">
            <CheckSquare className="w-3.5 h-3.5" />
            <span>{project.taskCount || 0} tasks</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400 text-xs">
            <Users className="w-3.5 h-3.5" />
            <span>{project.members?.length || 0} members</span>
          </div>
          {project.deadline && (
            <div className="flex items-center gap-1.5 text-slate-400 text-xs">
              <Calendar className="w-3.5 h-3.5" />
              <span>{formatDate(project.deadline)}</span>
            </div>
          )}
        </div>

        {/* Progress Bar */}
        {project.taskCount > 0 && (
          <div className="mb-4">
            <div className="flex justify-between items-center mb-1">
              <span className="text-slate-500 text-xs">Progress</span>
              <span className="text-slate-400 text-xs">
                {Math.round(
                  ((project.completedTaskCount || 0) / project.taskCount) * 100
                )}
                %
              </span>
            </div>
            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-500"
                style={{
                  width: `${Math.round(((project.completedTaskCount || 0) / project.taskCount) * 100)}%`
                }}
              />
            </div>
          </div>
        )}

        {/* Created by */}
        <div className="flex items-center gap-1.5 mb-4">
          <div className="w-5 h-5 rounded-full bg-primary/30 flex items-center justify-center">
            <span className="text-primary text-xs font-bold">
              {project.createdBy?.name?.charAt(0).toUpperCase() || 'U'}
            </span>
          </div>
          <span className="text-slate-500 text-xs">
            {isOwner ? 'You' : project.createdBy?.name}
          </span>
          <span className="text-slate-600 text-xs">created this</span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button
            onClick={() => navigate(`/tasks/${project._id}`)}
            className="flex-1 bg-primary hover:bg-primary/90 text-white text-xs h-8"
          >
            Open Board <ArrowRight className="w-3 h-3 ml-1" />
          </Button>
          {isOwner && (
            <Button
              onClick={() => onDelete(project)}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-red-400 hover:text-red-400 hover:bg-red-400/10"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default ProjectCard
