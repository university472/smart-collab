import Project from '../models/Project.js'
import Team from '../models/Team.js'

// ─────────────────────────────────────────────────────────────
// HELPER — Check if user is a member of a team
// ─────────────────────────────────────────────────────────────
const isTeamMember = (team, userId) => {
  return team.members.some((m) => m.user.toString() === userId.toString())
}

// ─────────────────────────────────────────────────────────────
// HELPER — Get user's role in a team
// Returns 'admin', 'lead', 'member' or null if not a member
// ─────────────────────────────────────────────────────────────
const getTeamRole = (team, userId) => {
  const member = team.members.find(
    (m) => m.user.toString() === userId.toString()
  )
  return member ? member.role : null
}

// ─────────────────────────────────────────────────────────────
// @desc    Create a new project inside a team
// @route   POST /api/projects
// @access  Protected — Team members only
// ─────────────────────────────────────────────────────────────
export const createProject = async (req, res, next) => {
  try {
    const { name, description, teamId, deadline, priority, coverColor } =
      req.body

    // Step 1: Validate required fields
    if (!name || !teamId) {
      return res.status(400).json({
        success: false,
        message: 'Project name and teamId are required.'
      })
    }

    // Step 2: Check team exists
    const team = await Team.findById(teamId)
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found.'
      })
    }

    // Step 3: Check user is a member of this team
    if (!isTeamMember(team, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You must be a team member to create projects.'
      })
    }

    // Step 4: Validate priority if provided
    const allowedPriorities = ['low', 'medium', 'high']
    if (priority && !allowedPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: `Invalid priority. Allowed: ${allowedPriorities.join(', ')}`
      })
    }

    // Step 5: Create the project
    const project = await Project.create({
      name: name.trim(),
      description: description ? description.trim() : '',
      team: teamId,
      createdBy: req.user._id,
      members: [req.user._id], // Creator auto-added as project member
      deadline: deadline || null,
      priority: priority || 'medium',
      coverColor: coverColor || '#6366f1',
      status: 'active'
    })

    // Step 6: Populate references for response
    await project.populate('createdBy', 'name email avatar')
    await project.populate('members', 'name email avatar')
    await project.populate('team', 'name')

    res.status(201).json({
      success: true,
      message: `Project "${project.name}" created successfully! 🎉`,
      project
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Get all projects inside a team
// @route   GET /api/projects/team/:teamId
// @access  Protected — Team members only
// ─────────────────────────────────────────────────────────────
export const getProjectsByTeam = async (req, res, next) => {
  try {
    const { teamId } = req.params

    // Step 1: Check team exists
    const team = await Team.findById(teamId)
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found.'
      })
    }

    // Step 2: Check user is a team member
    if (!isTeamMember(team, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You must be a team member to view projects.'
      })
    }

    // Step 3: Build filter — optional ?status=active query param
    const filter = { team: teamId }
    if (req.query.status) {
      filter.status = req.query.status
    }

    const projects = await Project.find(filter)
      .populate('createdBy', 'name email avatar')
      .populate('members', 'name email avatar')
      .sort({ createdAt: -1 }) // Newest first

    res.status(200).json({
      success: true,
      count: projects.length,
      projects
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Get single project by ID
// @route   GET /api/projects/:id
// @access  Protected — Team members only
// ─────────────────────────────────────────────────────────────
export const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('createdBy', 'name email avatar')
      .populate('members', 'name email avatar')
      .populate('team', 'name description members')

    // Step 1: Check project exists
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.'
      })
    }

    // Step 2: Check user is a member of the parent team
    const team = await Team.findById(project.team._id)
    if (!isTeamMember(team, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You are not a member of this project's team."
      })
    }

    res.status(200).json({
      success: true,
      project
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Update a project
// @route   PUT /api/projects/:id
// @access  Protected — Team Admin/Lead or Project Creator
// ─────────────────────────────────────────────────────────────
export const updateProject = async (req, res, next) => {
  try {
    const {
      name,
      description,
      deadline,
      priority,
      coverColor,
      status,
      members
    } = req.body

    // Step 1: Find project
    const project = await Project.findById(req.params.id)
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.'
      })
    }

    // Step 2: Check permissions — creator OR team admin/lead
    const team = await Team.findById(project.team)
    const teamRole = getTeamRole(team, req.user._id)

    const isCreator = project.createdBy.toString() === req.user._id.toString()
    const isAdminOrLead = teamRole === 'admin' || teamRole === 'lead'

    if (!isCreator && !isAdminOrLead) {
      return res.status(403).json({
        success: false,
        message:
          'Access denied. Only project creator or team admin/lead can update this project.'
      })
    }

    // Step 3: Validate status if provided
    const allowedStatuses = ['active', 'on-hold', 'completed', 'archived']
    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed: ${allowedStatuses.join(', ')}`
      })
    }

    // Step 4: Validate priority if provided
    const allowedPriorities = ['low', 'medium', 'high']
    if (priority && !allowedPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: `Invalid priority. Allowed: ${allowedPriorities.join(', ')}`
      })
    }

    // Step 5: Build update object — only include fields that were sent
    const updateFields = {}
    if (name) updateFields.name = name.trim()
    if (description !== undefined) updateFields.description = description.trim()
    if (deadline) updateFields.deadline = deadline
    if (priority) updateFields.priority = priority
    if (coverColor) updateFields.coverColor = coverColor
    if (status) updateFields.status = status

    // Only admin/lead can update project members list
    if (members && isAdminOrLead) {
      updateFields.members = members
    }

    // Step 6: Save and return updated project
    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    )
      .populate('createdBy', 'name email avatar')
      .populate('members', 'name email avatar')
      .populate('team', 'name')

    res.status(200).json({
      success: true,
      message: 'Project updated successfully! ✅',
      project: updatedProject
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Delete a project permanently
// @route   DELETE /api/projects/:id
// @access  Protected — Team Admin or Project Creator only
// ─────────────────────────────────────────────────────────────
export const deleteProject = async (req, res, next) => {
  try {
    // Step 1: Find project
    const project = await Project.findById(req.params.id)
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.'
      })
    }

    // Step 2: Check permissions
    const team = await Team.findById(project.team)
    const teamRole = getTeamRole(team, req.user._id)

    const isCreator = project.createdBy.toString() === req.user._id.toString()
    const isTeamAdmin = teamRole === 'admin'

    if (!isCreator && !isTeamAdmin) {
      return res.status(403).json({
        success: false,
        message:
          'Access denied. Only the project creator or team admin can delete this project.'
      })
    }

    // Step 3: Delete the project
    await Project.findByIdAndDelete(req.params.id)

    res.status(200).json({
      success: true,
      message: `Project "${project.name}" deleted successfully.`
    })
  } catch (error) {
    next(error)
  }
}
