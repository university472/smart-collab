import jwt from 'jsonwebtoken'
import User from '../models/User.js'

// 🔐 Protect Route - Verify JWT Token (Cookie OR Authorization Header)
export const protect = async (req, res, next) => {
  try {
    let token

    // ✅ Check 1: Read from httpOnly cookie (browser/production)
    if (req.cookies && req.cookies.token) {
      token = req.cookies.token
    }

    // ✅ Check 2: Read from Authorization header (Thunder Client/Postman testing)
    if (
      !token &&
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1]
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided. Please login.'
      })
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Attach user to request (exclude password)
    req.user = await User.findById(decoded.id).select('-password')

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User no longer exists.'
      })
    }

    next()
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please login again.'
    })
  }
}

// 🔐 Restrict to Specific Roles
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Role '${req.user.role}' is not authorized.`
      })
    }
    next()
  }
}
