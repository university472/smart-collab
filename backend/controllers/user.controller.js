import User from '../models/User.js'

// ─────────────────────────────────────────────────────────────
// @desc    Get current logged-in user's profile
// @route   GET /api/users/profile
// @access  Protected
// ─────────────────────────────────────────────────────────────
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      })
    }

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Update user profile (name and avatar only)
// @route   PUT /api/users/profile
// @access  Protected
// ─────────────────────────────────────────────────────────────
export const updateUserProfile = async (req, res, next) => {
  try {
    const { name, avatar } = req.body

    if (!name && !avatar) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one field to update (name or avatar).'
      })
    }

    const updateFields = {}
    if (name) updateFields.name = name.trim()
    if (avatar) updateFields.avatar = avatar.trim()

    if (name && name.trim().length > 50) {
      return res.status(400).json({
        success: false,
        message: 'Name cannot exceed 50 characters.'
      })
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateFields },
      { new: true, runValidators: true }
    )

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully! ✅',
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        avatar: updatedUser.avatar,
        role: updatedUser.role,
        updatedAt: updatedUser.updatedAt
      }
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Update / Change password
// @route   PUT /api/users/password
// @access  Protected
// ─────────────────────────────────────────────────────────────
export const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body

    // Step 1: Check all fields are provided
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message:
          'Please provide current password, new password and confirm password.'
      })
    }

    // Step 2: Check new password and confirm password match
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password and confirm password do not match.'
      })
    }

    // Step 3: Check new password length
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.'
      })
    }

    // Step 4: Check new password is different from current
    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from your current password.'
      })
    }

    // Step 5: Fetch user WITH password (hidden by default using select: false)
    const user = await User.findById(req.user._id).select('+password')
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      })
    }

    // Step 6: Verify current password is correct
    const isCurrentPasswordCorrect = await user.comparePassword(currentPassword)
    if (!isCurrentPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.'
      })
    }

    // Step 7: Assign new password — pre-save hook will hash it automatically
    user.password = newPassword
    await user.save() // ← triggers pre-save hook → auto hashes newPassword

    // Step 8: Clear the cookie and force re-login for security
    res.cookie('token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      expires: new Date(0)
    })

    res.status(200).json({
      success: true,
      message:
        'Password changed successfully! Please login again with your new password. 🔐'
    })
  } catch (error) {
    next(error)
  }
}
