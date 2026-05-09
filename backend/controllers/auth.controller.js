import User from '../models/User.js'
import generateToken from '../utils/generateToken.js'
import { sendOTPEmail } from '../utils/sendEmail.js'

// ─────────────────────────────────────────────────────
// @desc    Step 1 — Register: create unverified user + send OTP
// @route   POST /api/auth/register
// @access  Public
// ─────────────────────────────────────────────────────
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email and password.'
      })
    }

    // Check if already a verified account
    const existingUser = await User.findOne({ email })
    if (existingUser && existingUser.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists.'
      })
    }

    // If unverified account exists, delete it and let them re-register
    if (existingUser && !existingUser.isVerified) {
      await User.findByIdAndDelete(existingUser._id)
    }

    // Create user with isVerified = false
    const user = await User.create({ name, email, password, isVerified: false })

    // Generate and save OTP
    const otp = user.generateOTP()
    await user.save()

    // Send OTP email
    try {
      await sendOTPEmail(email, name, otp)
    } catch (emailError) {
      // If email fails, still return success but log the error
      console.error('Email send failed:', emailError.message)
      // In development, return OTP in response for testing
      if (process.env.NODE_ENV === 'development') {
        return res.status(201).json({
          success: true,
          message: 'OTP generated (email failed in dev mode).',
          devOTP: otp, // ← only in development
          email
        })
      }
    }

    res.status(201).json({
      success: true,
      message: `Verification OTP sent to ${email}. Please check your inbox.`,
      email // send back email so frontend can use it on the OTP page
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────
// @desc    Step 2 — Verify OTP and activate account
// @route   POST /api/auth/verify-otp
// @access  Public
// ─────────────────────────────────────────────────────
export const verifyOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP are required.'
      })
    }

    // Find user with OTP fields (select: false fields need explicit select)
    const user = await User.findOne({ email }).select('+otp +otpExpiry')

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email. Please register first.'
      })
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'This account is already verified. Please login.'
      })
    }

    // Check OTP matches
    if (user.otp !== otp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP. Please check and try again.'
      })
    }

    // Check OTP expiry
    if (!user.otpExpiry || user.otpExpiry < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please register again to get a new code.'
      })
    }

    // Activate account — clear OTP fields
    user.isVerified = true
    user.otp = undefined
    user.otpExpiry = undefined
    await user.save()

    // ✅ FIX: Do NOT generate token here. User must login manually after verification.
    res.status(200).json({
      success: true,
      message: 'Email verified successfully! Please log in to continue.'
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────
// @desc    Resend OTP
// @route   POST /api/auth/resend-otp
// @access  Public
// ─────────────────────────────────────────────────────
export const resendOTP = async (req, res, next) => {
  try {
    const { email } = req.body

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required.'
      })
    }

    const user = await User.findOne({ email })

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email.'
      })
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Account is already verified.'
      })
    }

    // Generate new OTP
    const otp = user.generateOTP()
    await user.save()

    await sendOTPEmail(email, user.name, otp)

    res.status(200).json({
      success: true,
      message: `New OTP sent to ${email}.`
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────
// @desc    Login existing user
// @route   POST /api/auth/login
// @access  Public
// ─────────────────────────────────────────────────────
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password.'
      })
    }

    const user = await User.findOne({ email }).select('+password')
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      })
    }

    // Block unverified users from logging in
    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your email before logging in.',
        requiresVerification: true,
        email
      })
    }

    const isPasswordMatch = await user.comparePassword(password)
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      })
    }

    const token = generateToken(res, user._id)

    // Set user online
    user.isOnline = true
    user.lastSeen = new Date()
    await user.save()

    res.status(200).json({
      success: true,
      message: `Welcome back, ${user.name}! 👋`,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
        isVerified: user.isVerified,
        isOnline: user.isOnline,
        createdAt: user.createdAt
      }
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────
// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Public
// ─────────────────────────────────────────────────────
export const logout = async (req, res, next) => {
  try {
    // Set user offline if we can identify them
    if (req.user?._id) {
      await User.findByIdAndUpdate(req.user._id, {
        isOnline: false,
        lastSeen: new Date()
      })
    }

    res.cookie('token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      expires: new Date(0)
    })

    res.status(200).json({
      success: true,
      message: 'Logged out successfully. See you soon! 👋'
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────
// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Protected
// ─────────────────────────────────────────────────────
export const getMe = async (req, res, next) => {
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
        isOnline: user.isOnline,
        lastSeen: user.lastSeen,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    })
  } catch (error) {
    next(error)
  }
}
