import api from './axios'

// ── User profile endpoints ─────────────────────────────────────
export const getProfile = () => api.get('/users/profile')
export const updateProfile = (data) => api.put('/users/profile', data)
export const updatePassword = (data) => api.put('/users/password', data)

// ── OTP endpoints (used by OTPVerifyPage) ──────────────────────
// These are here for completeness; OTPVerifyPage also uses api directly.
export const verifyOTP = (data) => api.post('/auth/verify-otp', data)
export const resendOTP = (data) => api.post('/auth/resend-otp', data)
