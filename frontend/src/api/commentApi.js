import api from './axios'

export const addComment = (data) => api.post('/comments', data)
export const getTaskComments = (taskId) => api.get(`/comments/task/${taskId}`)
export const deleteComment = (commentId) => api.delete(`/comments/${commentId}`)
