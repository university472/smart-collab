import Comment from '../models/Comment.js'
import Task from '../models/Task.js'
import Team from '../models/Team.js'
import Notification from '../models/Notification.js'

// ─── HELPER ───────────────────────────────────────────────────
const isTeamMember = (team, userId) =>
  team.members.some((m) => m.user.toString() === userId.toString())

// ─────────────────────────────────────────────────────────────
// @desc    Add a comment to a task
// @route   POST /api/comments
// @access  Protected — Team members only
// ─────────────────────────────────────────────────────────────
export const addComment = async (req, res, next) => {
  try {
    const { content, taskId } = req.body

    if (!content || !taskId) {
      return res.status(400).json({
        success: false,
        message: 'Content and taskId are required.'
      })
    }

    // Verify task exists
    const task = await Task.findById(taskId)
    if (!task) {
      return res
        .status(404)
        .json({ success: false, message: 'Task not found.' })
    }

    // Verify user is a team member
    const team = await Team.findById(task.team)
    if (!isTeamMember(team, req.user._id)) {
      return res.status(403).json({ success: false, message: 'Access denied.' })
    }

    // Create comment
    const comment = await Comment.create({
      content: content.trim(),
      task: taskId,
      author: req.user._id
    })

    await comment.populate('author', 'name email avatar')

    // Notify task creator and assignee (excluding the commenter)
    const notifyUsers = new Set()
    if (
      task.assignedTo &&
      task.assignedTo.toString() !== req.user._id.toString()
    ) {
      notifyUsers.add(task.assignedTo.toString())
    }
    if (task.createdBy.toString() !== req.user._id.toString()) {
      notifyUsers.add(task.createdBy.toString())
    }

    const io = req.app.get('io')
    for (const userId of notifyUsers) {
      const notification = await Notification.create({
        recipient: userId,
        sender: req.user._id,
        type: 'comment_added',
        message: `${req.user.name} commented on task: "${task.title}"`,
        link: `/tasks/${task._id}`
      })
      if (io) {
        io.to(userId).emit('notification', notification)
      }
    }

    // Broadcast comment to project room in real-time
    if (io) {
      io.to(task.team.toString()).emit('commentAdded', { taskId, comment })
    }

    res.status(201).json({
      success: true,
      message: 'Comment added successfully! 💬',
      comment
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Get all comments for a task
// @route   GET /api/comments/task/:taskId
// @access  Protected — Team members only
// ─────────────────────────────────────────────────────────────
export const getCommentsByTask = async (req, res, next) => {
  try {
    const { taskId } = req.params

    const task = await Task.findById(taskId)
    if (!task) {
      return res
        .status(404)
        .json({ success: false, message: 'Task not found.' })
    }

    const team = await Team.findById(task.team)
    if (!isTeamMember(team, req.user._id)) {
      return res.status(403).json({ success: false, message: 'Access denied.' })
    }

    const comments = await Comment.find({ task: taskId })
      .populate('author', 'name email avatar')
      .sort({ createdAt: 1 }) // Oldest first — like a chat

    res.status(200).json({ success: true, count: comments.length, comments })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Update a comment
// @route   PUT /api/comments/:id
// @access  Protected — Author only
// ─────────────────────────────────────────────────────────────
export const updateComment = async (req, res, next) => {
  try {
    const { content } = req.body

    if (!content) {
      return res
        .status(400)
        .json({ success: false, message: 'Content is required.' })
    }

    const comment = await Comment.findById(req.params.id)
    if (!comment) {
      return res
        .status(404)
        .json({ success: false, message: 'Comment not found.' })
    }

    // Only the comment author can edit
    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only the comment author can edit this comment.'
      })
    }

    comment.content = content.trim()
    comment.isEdited = true // Mark as edited
    await comment.save()
    await comment.populate('author', 'name email avatar')

    res.status(200).json({
      success: true,
      message: 'Comment updated successfully! ✅',
      comment
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Protected — Author or Team Admin/Lead
// ─────────────────────────────────────────────────────────────
export const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id)
    if (!comment) {
      return res
        .status(404)
        .json({ success: false, message: 'Comment not found.' })
    }

    // Get task and team for role check
    const task = await Task.findById(comment.task)
    const team = await Team.findById(task.team)

    const isAuthor = comment.author.toString() === req.user._id.toString()
    const teamMember = team.members.find(
      (m) => m.user.toString() === req.user._id.toString()
    )
    const isAdminOrLead =
      teamMember && (teamMember.role === 'admin' || teamMember.role === 'lead')

    if (!isAuthor && !isAdminOrLead) {
      return res.status(403).json({
        success: false,
        message:
          'Access denied. Only the comment author or admin/lead can delete.'
      })
    }

    await Comment.findByIdAndDelete(req.params.id)

    // Emit real-time delete event
    const io = req.app.get('io')
    if (io) {
      io.to(task.team.toString()).emit('commentDeleted', {
        commentId: req.params.id,
        taskId: comment.task
      })
    }

    res
      .status(200)
      .json({ success: true, message: 'Comment deleted successfully.' })
  } catch (error) {
    next(error)
  }
}
