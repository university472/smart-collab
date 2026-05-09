// import express from 'express'
// import {
//   getUserProfile,
//   updateUserProfile,
//   updatePassword
// } from '../controllers/user.controller.js'
// import { protect } from '../middleware/auth.middleware.js'

// const router = express.Router()

// router.get('/profile', protect, getUserProfile)
// router.put('/profile', protect, updateUserProfile)
// router.put('/password', protect, updatePassword) // ← updated path

// export default router

import express from 'express'
import {
  getUserProfile,
  updateUserProfile,
  updatePassword
} from '../controllers/user.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = express.Router()

router.get('/profile', protect, getUserProfile)
router.put('/profile', protect, updateUserProfile)
router.put('/password', protect, updatePassword)

// ✅ NEW — Search users by email (used in TeamDetailPanel invite-by-email)
router.get('/search', protect, async (req, res, next) => {
  try {
    const { email } = req.query
    if (!email || email.trim().length < 3) {
      return res
        .status(400)
        .json({ success: false, message: 'Provide at least 3 characters.' })
    }
    const User = (await import('../models/User.js')).default
    const users = await User.find({
      email: { $regex: email.trim(), $options: 'i' },
      isVerified: true,
      _id: { $ne: req.user._id }
    })
      .select('name email avatar')
      .limit(5)
    res.status(200).json({ success: true, users })
  } catch (err) {
    next(err)
  }
})

export default router
