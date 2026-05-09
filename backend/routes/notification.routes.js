import express from 'express'
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification
} from '../controllers/notification.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = express.Router()

// 🔐 All routes are protected
router.use(protect)

router.get('/', getNotifications) // GET    /api/notifications
router.put('/read-all', markAllAsRead) // must be FIRST
router.put('/:id/read', markAsRead) // PUT    /api/notifications/read-all
router.delete('/:id', deleteNotification) // DELETE /api/notifications/:id

export default router
