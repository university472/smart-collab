import KanbanColumn from './KanbanColumn'

const STATUSES = ['todo', 'in-progress', 'in-review', 'completed']

const KanbanBoard = ({ tasks, onTaskClick, onAddTask, onStatusChange }) => {
  const tasksByStatus = STATUSES.reduce((acc, status) => {
    acc[status] = tasks.filter((t) => t.status === status)
    return acc
  }, {})

  const handleDrop = async (e, newStatus) => {
    e.preventDefault()
    const taskId = e.dataTransfer.getData('taskId')
    const fromStatus = e.dataTransfer.getData('fromStatus')
    if (!taskId || fromStatus === newStatus) return
    onStatusChange(taskId, newStatus)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-6 pt-2">
      {STATUSES.map((status) => (
        <KanbanColumn
          key={status}
          status={status}
          tasks={tasksByStatus[status] || []}
          onTaskClick={onTaskClick}
          onAddTask={onAddTask}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
        />
      ))}
    </div>
  )
}

export default KanbanBoard
