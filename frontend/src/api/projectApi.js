import api from './axios'

export const createProject = (data) => api.post('/projects', data)
export const getTeamProjects = (teamId) => api.get(`/projects/team/${teamId}`)
export const getProjectById = (projectId) => api.get(`/projects/${projectId}`)
export const updateProject = (projectId, data) =>
  api.put(`/projects/${projectId}`, data)
export const deleteProject = (projectId) => api.delete(`/projects/${projectId}`)
