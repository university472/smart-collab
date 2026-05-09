import express from 'express'
import {
  createTask,
  getTasksByProject,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskStatus,
  updateSubtasks,
  getMyTasks
} from '../controllers/task.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = express.Router()

// 🔐 All routes are protected
router.use(protect)

router.post('/', createTask) // POST   /api/tasks
router.get('/my-tasks', getMyTasks) // GET    /api/tasks/my-tasks (tasks assigned to me)
router.get('/project/:projectId', getTasksByProject) // GET    /api/tasks/project/:projectId
router.get('/:id', getTaskById) // GET    /api/tasks/:id
router.put('/:id', updateTask) // PUT    /api/tasks/:id
router.delete('/:id', deleteTask) // DELETE /api/tasks/:id
router.patch('/:id/status', updateTaskStatus) // PATCH  /api/tasks/:id/status
router.patch('/:id/subtasks', updateSubtasks) // PATCH  /api/tasks/:id/subtasks

export default router
