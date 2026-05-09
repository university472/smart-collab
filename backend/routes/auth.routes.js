import express from 'express'
import {
  register,
  verifyOTP,
  resendOTP,
  login,
  logout,
  getMe
} from '../controllers/auth.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = express.Router()

// 🔓 Public Routes
router.post('/register', register) // POST /api/auth/register  → send OTP
router.post('/verify-otp', verifyOTP) // POST /api/auth/verify-otp → verify + login
router.post('/resend-otp', resendOTP) // POST /api/auth/resend-otp → resend OTP
router.post('/login', login) // POST /api/auth/login
router.post('/logout', logout) // POST /api/auth/logout

// 🔐 Protected Routes
router.get('/me', protect, getMe) // GET  /api/auth/me

export default router
