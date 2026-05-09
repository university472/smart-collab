import Task from '../models/Task.js'
import Project from '../models/Project.js'
import Team from '../models/Team.js'
import Notification from '../models/Notification.js'

// ─── HELPERS ──────────────────────────────────────────────────
const isTeamMember = (team, userId) =>
  team.members.some((m) => m.user.toString() === userId.toString())

const getTeamRole = (team, userId) => {
  const member = team.members.find(
    (m) => m.user.toString() === userId.toString()
  )
  return member ? member.role : null
}

// ─────────────────────────────────────────────────────────────
// @desc    Create a new task inside a project
// @route   POST /api/tasks
// @access  Protected — Team members only
// ─────────────────────────────────────────────────────────────
export const createTask = async (req, res, next) => {
  try {
    const {
      title,
      description,
      projectId,
      assignedTo,
      priority,
      deadline,
      tags
    } = req.body

    // Step 1: Validate required fields
    if (!title || !projectId) {
      return res.status(400).json({
        success: false,
        message: 'Task title and projectId are required.'
      })
    }

    // Step 2: Check project exists
    const project = await Project.findById(projectId)
    if (!project) {
      return res
        .status(404)
        .json({ success: false, message: 'Project not found.' })
    }

    // Step 3: Check user is a team member
    const team = await Team.findById(project.team)
    if (!isTeamMember(team, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You must be a team member to create tasks.'
      })
    }

    // Step 4: If assignedTo provided, verify they are also a team member
    if (assignedTo && !isTeamMember(team, assignedTo)) {
      return res.status(400).json({
        success: false,
        message: 'Assigned user is not a member of this team.'
      })
    }

    // Step 5: Create task
    const task = await Task.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      project: projectId,
      team: project.team,
      createdBy: req.user._id,
      assignedTo: assignedTo || null,
      priority: priority || 'medium',
      deadline: deadline || null,
      tags: tags || []
    })

    await task.populate('createdBy', 'name email avatar')
    await task.populate('assignedTo', 'name email avatar')

    // Step 6: Create notification if assigned to someone else
    if (assignedTo && assignedTo.toString() !== req.user._id.toString()) {
      const notification = await Notification.create({
        recipient: assignedTo,
        sender: req.user._id,
        type: 'task_assigned',
        message: `${req.user.name} assigned you a task: "${task.title}"`,
        link: `/tasks/${task._id}`
      })

      const io = req.app.get('io')
      if (io) {
        io.to(assignedTo.toString()).emit('notification', notification)
        io.to(project.team.toString()).emit('taskCreated', task)
      }
    }

    res.status(201).json({
      success: true,
      message: `Task "${task.title}" created successfully! 🎉`,
      task
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Get all tasks for a project (with optional filters)
// @route   GET /api/tasks/project/:projectId
// @access  Protected — Team members only
// ─────────────────────────────────────────────────────────────
export const getTasksByProject = async (req, res, next) => {
  try {
    const { projectId } = req.params

    const project = await Project.findById(projectId)
    if (!project) {
      return res
        .status(404)
        .json({ success: false, message: 'Project not found.' })
    }

    const team = await Team.findById(project.team)
    if (!isTeamMember(team, req.user._id)) {
      return res.status(403).json({ success: false, message: 'Access denied.' })
    }

    // Optional filters: ?status=todo&priority=high&assignedTo=userId
    const filter = { project: projectId }
    if (req.query.status) filter.status = req.query.status
    if (req.query.priority) filter.priority = req.query.priority
    if (req.query.assignedTo) filter.assignedTo = req.query.assignedTo

    const tasks = await Task.find(filter)
      .populate('createdBy', 'name email avatar')
      .populate('assignedTo', 'name email avatar')
      .sort({ order: 1, createdAt: -1 })

    res.status(200).json({ success: true, count: tasks.length, tasks })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Get single task by ID
// @route   GET /api/tasks/:id
// @access  Protected — Team members only
// ─────────────────────────────────────────────────────────────
export const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('createdBy', 'name email avatar')
      .populate('assignedTo', 'name email avatar')
      .populate('project', 'name coverColor team')

    if (!task) {
      return res
        .status(404)
        .json({ success: false, message: 'Task not found.' })
    }

    const team = await Team.findById(task.team)
    if (!isTeamMember(team, req.user._id)) {
      return res.status(403).json({ success: false, message: 'Access denied.' })
    }

    res.status(200).json({ success: true, task })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Update a task (title, description, assignee, etc.)
// @route   PUT /api/tasks/:id
// @access  Protected — Creator, Assignee, Admin/Lead
// ─────────────────────────────────────────────────────────────
export const updateTask = async (req, res, next) => {
  try {
    const { title, description, assignedTo, priority, deadline, tags, status } =
      req.body

    const task = await Task.findById(req.params.id)
    if (!task) {
      return res
        .status(404)
        .json({ success: false, message: 'Task not found.' })
    }

    const team = await Team.findById(task.team)
    const role = getTeamRole(team, req.user._id)

    const isCreator = task.createdBy.toString() === req.user._id.toString()
    const isAssignee =
      task.assignedTo && task.assignedTo.toString() === req.user._id.toString()
    const isAdminOrLead = role === 'admin' || role === 'lead'

    if (!isCreator && !isAssignee && !isAdminOrLead) {
      return res.status(403).json({
        success: false,
        message:
          'Access denied. Only task creator, assignee, or admin/lead can update.'
      })
    }

    // Validate new assignee is team member
    if (assignedTo && !isTeamMember(team, assignedTo)) {
      return res.status(400).json({
        success: false,
        message: 'Assigned user is not a member of this team.'
      })
    }

    // Build update object — only update what was sent
    const updateFields = {}
    if (title) updateFields.title = title.trim()
    if (description !== undefined) updateFields.description = description.trim()
    if (assignedTo !== undefined) updateFields.assignedTo = assignedTo
    if (priority) updateFields.priority = priority
    if (deadline) updateFields.deadline = deadline
    if (tags) updateFields.tags = tags
    if (status) updateFields.status = status

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    )
      .populate('createdBy', 'name email avatar')
      .populate('assignedTo', 'name email avatar')

    // Notify assigned user about update
    if (assignedTo && assignedTo.toString() !== req.user._id.toString()) {
      const notification = await Notification.create({
        recipient: assignedTo,
        sender: req.user._id,
        type: 'task_updated',
        message: `${req.user.name} updated task: "${updatedTask.title}"`,
        link: `/tasks/${updatedTask._id}`
      })

      const io = req.app.get('io')
      if (io) {
        io.to(assignedTo.toString()).emit('notification', notification)
        io.to(task.team.toString()).emit('taskUpdated', updatedTask)
      }
    }

    res.status(200).json({
      success: true,
      message: 'Task updated successfully! ✅',
      task: updatedTask
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Protected — Creator, Admin, or Lead
// ─────────────────────────────────────────────────────────────
export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
    if (!task) {
      return res
        .status(404)
        .json({ success: false, message: 'Task not found.' })
    }

    const team = await Team.findById(task.team)
    const role = getTeamRole(team, req.user._id)

    const isCreator = task.createdBy.toString() === req.user._id.toString()
    const isAdminOrLead = role === 'admin' || role === 'lead'

    if (!isCreator && !isAdminOrLead) {
      return res.status(403).json({
        success: false,
        message:
          'Access denied. Only task creator or admin/lead can delete this task.'
      })
    }

    await Task.findByIdAndDelete(req.params.id)

    // Emit real-time delete event to project room
    const io = req.app.get('io')
    if (io) {
      io.to(task.team.toString()).emit('taskDeleted', {
        taskId: req.params.id,
        projectId: task.project
      })
    }

    res.status(200).json({
      success: true,
      message: `Task "${task.title}" deleted successfully.`
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Update only the status of a task (for Kanban drag)
// @route   PATCH /api/tasks/:id/status
// @access  Protected — Any team member
// ─────────────────────────────────────────────────────────────
export const updateTaskStatus = async (req, res, next) => {
  try {
    const { status } = req.body
    const allowedStatuses = ['todo', 'in-progress', 'in-review', 'completed']

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed: ${allowedStatuses.join(', ')}`
      })
    }

    const task = await Task.findById(req.params.id)
    if (!task) {
      return res
        .status(404)
        .json({ success: false, message: 'Task not found.' })
    }

    const team = await Team.findById(task.team)
    if (!isTeamMember(team, req.user._id)) {
      return res.status(403).json({ success: false, message: 'Access denied.' })
    }

    task.status = status
    await task.save()

    // Notify task creator when task is marked completed by someone else
    if (
      status === 'completed' &&
      task.createdBy.toString() !== req.user._id.toString()
    ) {
      const notification = await Notification.create({
        recipient: task.createdBy,
        sender: req.user._id,
        type: 'task_completed',
        message: `${req.user.name} completed task: "${task.title}" ✅`,
        link: `/tasks/${task._id}`
      })

      const io = req.app.get('io')
      if (io) {
        io.to(task.createdBy.toString()).emit('notification', notification)
      }
    }

    const io = req.app.get('io')
    if (io) {
      io.to(task.team.toString()).emit('taskStatusUpdated', {
        taskId: task._id,
        status
      })
    }

    res.status(200).json({
      success: true,
      message: `Task status updated to "${status}" ✅`,
      task
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Update subtasks checklist
// @route   PATCH /api/tasks/:id/subtasks
// @access  Protected — Any team member
// ─────────────────────────────────────────────────────────────
export const updateSubtasks = async (req, res, next) => {
  try {
    const { subtasks } = req.body

    if (!Array.isArray(subtasks)) {
      return res.status(400).json({
        success: false,
        message: 'subtasks must be an array.'
      })
    }

    const task = await Task.findById(req.params.id)
    if (!task) {
      return res
        .status(404)
        .json({ success: false, message: 'Task not found.' })
    }

    const team = await Team.findById(task.team)
    if (!isTeamMember(team, req.user._id)) {
      return res.status(403).json({ success: false, message: 'Access denied.' })
    }

    task.subtasks = subtasks
    await task.save()

    res.status(200).json({
      success: true,
      message: 'Subtasks updated successfully! ✅',
      subtasks: task.subtasks
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Get all tasks assigned to the logged-in user
// @route   GET /api/tasks/my-tasks
// @access  Protected
// ─────────────────────────────────────────────────────────────
export const getMyTasks = async (req, res, next) => {
  try {
    const filter = { assignedTo: req.user._id }
    if (req.query.status) filter.status = req.query.status
    if (req.query.priority) filter.priority = req.query.priority

    const tasks = await Task.find(filter)
      .populate('project', 'name coverColor')
      .populate('createdBy', 'name email avatar')
      .sort({ deadline: 1, createdAt: -1 }) // Urgent deadlines first

    res.status(200).json({ success: true, count: tasks.length, tasks })
  } catch (error) {
    next(error)
  }
}
