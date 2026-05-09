import api from './axios'

export const createTeam = (data) => api.post('/teams', data)
export const getMyTeams = () => api.get('/teams')
export const getTeamById = (teamId) => api.get(`/teams/${teamId}`)
export const updateTeam = (teamId, data) => api.put(`/teams/${teamId}`, data)
export const deleteTeam = (teamId) => api.delete(`/teams/${teamId}`)
export const joinTeam = (inviteCode) => api.post(`/teams/join/${inviteCode}`)
export const removeMember = (teamId, userId) =>
  api.delete(`/teams/${teamId}/members/${userId}`)
export const updateMemberRole = (teamId, userId, role) =>
  api.put(`/teams/${teamId}/members/${userId}/role`, { role })

// ✅ Leave team — removes yourself from team
export const leaveTeam = (teamId) => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  return api.delete(`/teams/${teamId}/members/${user._id}`)
}
