import express from 'express'
import {
  addComment,
  getCommentsByTask,
  updateComment,
  deleteComment
} from '../controllers/comment.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = express.Router()

// 🔐 All routes are protected
router.use(protect)

router.post('/', addComment) // POST   /api/comments
router.get('/task/:taskId', getCommentsByTask) // GET    /api/comments/task/:taskId
router.put('/:id', updateComment) // PUT    /api/comments/:id
router.delete('/:id', deleteComment) // DELETE /api/comments/:id

export default router
