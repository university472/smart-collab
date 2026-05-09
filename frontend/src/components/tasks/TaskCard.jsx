import { Calendar, MessageSquare, Flag, CheckCircle2 } from 'lucide-react'

const priorityConfig = {
  low: { label: 'Low', color: 'text-slate-400', dot: 'bg-slate-500' },
  medium: { label: 'Medium', color: 'text-blue-400', dot: 'bg-blue-500' },
  high: { label: 'High', color: 'text-orange-400', dot: 'bg-orange-500' },
  urgent: { label: 'Urgent', color: 'text-red-400', dot: 'bg-red-500' }
}

const TaskCard = ({ task, onClick }) => {
  const priority = priorityConfig[task.priority] || priorityConfig.medium
  const isComplete = task.status === 'completed'

  const formatDeadline = (date) => {
    if (!date) return null
    const d = new Date(date)
    const now = new Date()
    const isOverdue = d < now && !isComplete
    return {
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      isOverdue
    }
  }

  const due = formatDeadline(task.deadline)

  return (
    <div
      onClick={() => onClick(task)}
      className={`rounded-xl p-3.5 cursor-pointer transition-all duration-200
        active:scale-95 group border
        ${
          isComplete
            ? // ── Completed style: green tint, muted appearance ──
              'bg-green-500/5 border-green-500/30 hover:border-green-500/50'
            : // ── Normal style ──────────────────────────────────
              'bg-slate-800 border-slate-700 hover:border-primary/50'
        }`}
    >
      {/* Priority dot + Title */}
      <div className="flex items-start gap-2 mb-2">
        {isComplete ? (
          // Completed: show green checkmark instead of priority dot
          <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
        ) : (
          <div
            className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${priority.dot}`}
          />
        )}
        <p
          className={`text-sm font-medium leading-snug transition-colors flex-1
          ${
            isComplete
              ? 'line-through text-slate-500'
              : 'text-white group-hover:text-primary'
          }`}
        >
          {task.title}
        </p>
      </div>

      {/* Description preview */}
      {task.description && (
        <p className="text-slate-500 text-xs mb-3 ml-4 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Subtask progress bar */}
      {task.subtasks && task.subtasks.length > 0 && (
        <div className="ml-4 mb-3">
          <span className="text-slate-600 text-xs">
            {task.subtasks.filter((s) => s.isCompleted).length}/
            {task.subtasks.length} subtasks
          </span>
          <div className="h-1 bg-slate-700 rounded-full overflow-hidden mt-1">
            <div
              className={`h-full rounded-full transition-all duration-300
                ${isComplete ? 'bg-green-500' : 'bg-primary'}`}
              style={{
                width: `${Math.round(
                  (task.subtasks.filter((s) => s.isCompleted).length /
                    task.subtasks.length) *
                    100
                )}%`
              }}
            />
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between ml-4 mt-3">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Deadline */}
          {due && (
            <span
              className={`flex items-center gap-1 text-xs
              ${due.isOverdue ? 'text-red-400' : 'text-slate-500'}`}
            >
              <Calendar className="w-3 h-3" />
              {due.label}
              {due.isOverdue && <span className="text-red-400">· Overdue</span>}
            </span>
          )}

          {/* Comment count */}
          {task.commentCount > 0 && (
            <span className="flex items-center gap-1 text-xs text-slate-500">
              <MessageSquare className="w-3 h-3" />
              {task.commentCount}
            </span>
          )}
        </div>

        {/* Assignee avatar */}
        {task.assignedTo && (
          <div
            className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0
              ${isComplete ? 'bg-green-500/20' : 'bg-primary/30'}`}
            title={task.assignedTo?.name}
          >
            <span
              className={`text-xs font-bold
              ${isComplete ? 'text-green-400' : 'text-primary'}`}
            >
              {task.assignedTo?.name?.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
      </div>

      {/* Bottom row: Priority badge OR Completed badge */}
      {isComplete ? (
        <div className="flex items-center gap-1 mt-2 ml-4 text-green-400">
          <CheckCircle2 className="w-3 h-3" />
          <span className="text-xs font-medium">Completed</span>
        </div>
      ) : (
        <div className={`flex items-center gap-1 mt-2 ml-4 ${priority.color}`}>
          <Flag className="w-3 h-3" />
          <span className="text-xs">{priority.label}</span>
        </div>
      )}
    </div>
  )
}

export default TaskCard
