import express from 'express'
import {
  createTeam,
  getAllTeams,
  getTeamById,
  updateTeam,
  deleteTeam,
  generateInviteLink,
  joinTeamByCode,
  removeMember,
  updateMemberRole
} from '../controllers/team.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = express.Router()

// ── Core Team Routes ──────────────────────────────────────────
router.post('/', protect, createTeam) // Create team
router.get('/', protect, getAllTeams) // Get all user's teams
router.get('/:id', protect, getTeamById) // Get single team
router.put('/:id', protect, updateTeam) // Update team
router.delete('/:id', protect, deleteTeam) // Delete team

// ── Invite Routes ─────────────────────────────────────────────
router.post('/join/:inviteCode', protect, joinTeamByCode) // Join via code
router.post('/:id/invite', protect, generateInviteLink) // Regenerate code

// ── Member Management Routes ──────────────────────────────────
router.delete('/:id/members/:userId', protect, removeMember) // Remove member
router.put('/:id/members/:userId/role', protect, updateMemberRole) // Update role

export default router
