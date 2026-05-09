import { Plus } from 'lucide-react'
import TaskCard from './TaskCard'

const columnConfig = {
  todo: {
    label: 'To Do',
    color: 'border-slate-600',
    dot: 'bg-slate-500',
    count: 'bg-slate-800 text-slate-400'
  },
  'in-progress': {
    label: 'In Progress',
    color: 'border-blue-500/50',
    dot: 'bg-blue-500',
    count: 'bg-blue-500/20 text-blue-400'
  },
  'in-review': {
    label: 'In Review',
    color: 'border-yellow-500/50',
    dot: 'bg-yellow-500',
    count: 'bg-yellow-500/20 text-yellow-400'
  },
  completed: {
    label: 'Completed',
    color: 'border-green-500/50',
    dot: 'bg-green-500',
    count: 'bg-green-500/20 text-green-400'
  }
}

const KanbanColumn = ({
  status,
  tasks,
  onTaskClick,
  onAddTask,
  onDrop,
  onDragOver
}) => {
  const config = columnConfig[status]

  return (
    <div
      className={`flex flex-col bg-slate-900/50 rounded-2xl border-t-2 ${config.color} min-h-96 w-72 flex-shrink-0`}
      onDrop={(e) => onDrop(e, status)}
      onDragOver={onDragOver}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${config.dot}`} />
          <span className="text-white font-semibold text-sm">
            {config.label}
          </span>
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${config.count}`}
          >
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => onAddTask(status)}
          className="w-6 h-6 rounded-md bg-slate-700 hover:bg-primary text-slate-400 hover:text-white
                     flex items-center justify-center transition-all duration-200"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Task Cards */}
      <div className="flex-1 px-3 pb-4 space-y-2.5 overflow-y-auto min-h-16">
        {tasks.length === 0 ? (
          <div className="flex items-center justify-center h-20 border-2 border-dashed border-slate-700 rounded-xl">
            <p className="text-slate-600 text-xs">Drop tasks here</p>
          </div>
        ) : (
          tasks.map((task) => (
            <div
              key={task._id}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('taskId', task._id)
                e.dataTransfer.setData('fromStatus', status)
              }}
              className="cursor-grab active:cursor-grabbing"
            >
              <TaskCard task={task} onClick={onTaskClick} />
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default KanbanColumn
