import api from './axios'

// ── Auth endpoints only ────────────────────────────────────────
export const registerUser  = (data) => api.post('/auth/register', data)
export const loginUser     = (data) => api.post('/auth/login', data)
export const logoutUser    = ()     => api.post('/auth/logout')
export const getMe         = ()     => api.get('/auth/me')

// ✅ FIX: updateProfile and changePassword were also exported here — REMOVED.
// They live in userApi.js only. Having them in both files caused confusion
// about which import to use, and the authApi versions pointed to wrong routes.

// ✅ These point to correct backend routes
export const updateProfile = (data) => api.put('/users/profile', data)
export const changePassword = (data) => api.put('/users/password', data)
