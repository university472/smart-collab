import jwt from 'jsonwebtoken'

const generateToken = (res, userId) => {
  // Step 1: Create JWT token with userId as payload
  const token = jwt.sign(
    { id: userId }, // Payload — what we store inside token
    process.env.JWT_SECRET, // Secret key — from .env file
    { expiresIn: process.env.JWT_EXPIRE || '7d' } // Token expires in 7 days
  )

  // Step 2: Set token as httpOnly cookie in browser
  res.cookie('token', token, {
    httpOnly: true, // ✅ JS cannot access this cookie (XSS protection)
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    sameSite: 'strict', // Prevents CSRF attacks
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
  })

  return token
}

export default generateToken
