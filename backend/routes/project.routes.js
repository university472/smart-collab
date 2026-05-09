import express from 'express'
import {
  createProject,
  getProjectsByTeam,
  getProjectById,
  updateProject,
  deleteProject
} from '../controllers/project.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = express.Router()

// ── Project Routes ────────────────────────────────────────────
router.post('/', protect, createProject) // Create project
router.get('/team/:teamId', protect, getProjectsByTeam) // Get all in team
router.get('/:id', protect, getProjectById) // Get single
router.put('/:id', protect, updateProject) // Update
router.delete('/:id', protect, deleteProject) // Delete

export default router
