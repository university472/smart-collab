import api from './axios'

export const createTask = (data) => api.post('/tasks', data)
export const getProjectTasks = (projectId) =>
  api.get(`/tasks/project/${projectId}`)
export const getMyTasks = () => api.get('/tasks/my-tasks')
export const getTaskById = (taskId) => api.get(`/tasks/${taskId}`)
export const updateTask = (taskId, data) => api.put(`/tasks/${taskId}`, data)
export const updateTaskStatus = (taskId, status) =>
  api.patch(`/tasks/${taskId}/status`, { status })
export const deleteTask = (taskId) => api.delete(`/tasks/${taskId}`)

// ✅ Feature 2 — subtask checklist persistence
// Backend: PATCH /api/tasks/:id/subtasks
// Body: { subtasks: [{ title, isCompleted }] }
export const updateSubtasks = (taskId, subtasks) =>
  api.patch(`/tasks/${taskId}/subtasks`, { subtasks })
