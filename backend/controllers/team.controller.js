import Team from '../models/Team.js'
import generateInviteCode from '../utils/generateInviteCode.js'

// ─────────────────────────────────────────────────────────────
// @desc    Create a new team
// @route   POST /api/teams
// @access  Protected
// ─────────────────────────────────────────────────────────────
export const createTeam = async (req, res, next) => {
  try {
    const { name, description } = req.body

    // Step 1: Validate required fields
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Team name is required.'
      })
    }

    // Step 2: Generate a unique invite code
    let inviteCode
    let isUnique = false

    while (!isUnique) {
      inviteCode = generateInviteCode()
      const existing = await Team.findOne({ inviteCode })
      if (!existing) isUnique = true
    }

    // Step 3: Create team — auto-add creator as 'admin' member
    const team = await Team.create({
      name: name.trim(),
      description: description ? description.trim() : '',
      createdBy: req.user._id,
      inviteCode,
      members: [
        {
          user: req.user._id,
          role: 'admin' // Creator is always admin
        }
      ]
    })

    // Step 4: Populate member user details for response
    await team.populate('members.user', 'name email avatar')
    await team.populate('createdBy', 'name email avatar')

    res.status(201).json({
      success: true,
      message: `Team "${team.name}" created successfully! 🎉`,
      team
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Get all teams the logged-in user belongs to
// @route   GET /api/teams
// @access  Protected
// ─────────────────────────────────────────────────────────────
export const getAllTeams = async (req, res, next) => {
  try {
    const teams = await Team.find({ 'members.user': req.user._id })
      .populate('members.user', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .sort({ createdAt: -1 }) // Newest first

    res.status(200).json({
      success: true,
      count: teams.length,
      teams
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Get single team by ID
// @route   GET /api/teams/:id
// @access  Protected
// ─────────────────────────────────────────────────────────────
export const getTeamById = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('members.user', 'name email avatar role')
      .populate('createdBy', 'name email avatar')

    // Step 1: Check team exists
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found.'
      })
    }

    // Step 2: Check requesting user is a member of this team
    const isMember = team.members.some(
      (m) => m.user._id.toString() === req.user._id.toString()
    )

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You are not a member of this team.'
      })
    }

    res.status(200).json({
      success: true,
      team
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Update team name or description
// @route   PUT /api/teams/:id
// @access  Protected — Admin only
// ─────────────────────────────────────────────────────────────
export const updateTeam = async (req, res, next) => {
  try {
    const { name, description } = req.body

    const team = await Team.findById(req.params.id)
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found.'
      })
    }

    // Only team admin can update
    const member = team.members.find(
      (m) => m.user.toString() === req.user._id.toString()
    )

    if (!member || member.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only team admins can update team details.'
      })
    }

    if (name) team.name = name.trim()
    if (description !== undefined) team.description = description.trim()

    await team.save()
    await team.populate('members.user', 'name email avatar')
    await team.populate('createdBy', 'name email avatar')

    res.status(200).json({
      success: true,
      message: 'Team updated successfully! ✅',
      team
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Delete a team
// @route   DELETE /api/teams/:id
// @access  Protected — Creator only
// ─────────────────────────────────────────────────────────────
export const deleteTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id)
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found.'
      })
    }

    // Only the original creator can delete the team
    if (team.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only the team creator can delete this team.'
      })
    }

    await Team.findByIdAndDelete(req.params.id)

    res.status(200).json({
      success: true,
      message: 'Team deleted successfully.'
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Regenerate team invite code
// @route   POST /api/teams/:id/invite
// @access  Protected — Admin only
// ─────────────────────────────────────────────────────────────
export const generateInviteLink = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id)
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found.'
      })
    }

    // Only admin can regenerate invite code
    const member = team.members.find(
      (m) => m.user.toString() === req.user._id.toString()
    )

    if (!member || member.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only team admins can generate invite codes.'
      })
    }

    // Generate new unique invite code
    let newCode
    let isUnique = false
    while (!isUnique) {
      newCode = generateInviteCode()
      const existing = await Team.findOne({ inviteCode: newCode })
      if (!existing) isUnique = true
    }

    team.inviteCode = newCode
    await team.save()

    res.status(200).json({
      success: true,
      message: 'New invite code generated! ✅',
      inviteCode: team.inviteCode
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Join a team using invite code
// @route   POST /api/teams/join/:inviteCode
// @access  Protected
// ─────────────────────────────────────────────────────────────
export const joinTeamByCode = async (req, res, next) => {
  try {
    const { inviteCode } = req.params

    const team = await Team.findOne({ inviteCode })
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Invalid invite code. Please check and try again.'
      })
    }

    // Check if user is already a member
    const alreadyMember = team.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    )

    if (alreadyMember) {
      return res.status(400).json({
        success: false,
        message: 'You are already a member of this team.'
      })
    }

    // Add user as member with default role 'member'
    team.members.push({
      user: req.user._id,
      role: 'member'
    })

    await team.save()
    await team.populate('members.user', 'name email avatar')
    await team.populate('createdBy', 'name email avatar')

    res.status(200).json({
      success: true,
      message: `You have successfully joined "${team.name}"! 🎉`,
      team
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Remove a member from team
// @route   DELETE /api/teams/:id/members/:userId
// @access  Protected — Admin only
// ─────────────────────────────────────────────────────────────
export const removeMember = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id)
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found.'
      })
    }

    // Only admin can remove members
    const requestingMember = team.members.find(
      (m) => m.user.toString() === req.user._id.toString()
    )

    if (!requestingMember || requestingMember.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only team admins can remove members.'
      })
    }

    // Cannot remove the team creator
    if (req.params.userId === team.createdBy.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Team creator cannot be removed from the team.'
      })
    }

    // Check target user is actually a member
    const targetMember = team.members.find(
      (m) => m.user.toString() === req.params.userId
    )

    if (!targetMember) {
      return res.status(404).json({
        success: false,
        message: 'This user is not a member of the team.'
      })
    }

    // Remove member using filter
    team.members = team.members.filter(
      (m) => m.user.toString() !== req.params.userId
    )

    await team.save()

    res.status(200).json({
      success: true,
      message: 'Member removed from the team successfully.'
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Update a member's role in the team
// @route   PUT /api/teams/:id/members/:userId/role
// @access  Protected — Admin only
// ─────────────────────────────────────────────────────────────
export const updateMemberRole = async (req, res, next) => {
  try {
    const { role } = req.body
    const allowedRoles = ['admin', 'lead', 'member']

    // Validate role value
    if (!role || !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: `Invalid role. Allowed roles: ${allowedRoles.join(', ')}`
      })
    }

    const team = await Team.findById(req.params.id)
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found.'
      })
    }

    // Only admin can update roles
    const requestingMember = team.members.find(
      (m) => m.user.toString() === req.user._id.toString()
    )

    if (!requestingMember || requestingMember.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only team admins can update member roles.'
      })
    }

    // Find target member and update their role
    const targetMember = team.members.find(
      (m) => m.user.toString() === req.params.userId
    )

    if (!targetMember) {
      return res.status(404).json({
        success: false,
        message: 'This user is not a member of the team.'
      })
    }

    targetMember.role = role
    await team.save()
    await team.populate('members.user', 'name email avatar')
    await team.populate('createdBy', 'name email avatar')

    res.status(200).json({
      success: true,
      message: `Member role updated to "${role}" successfully! ✅`,
      team
    })
  } catch (error) {
    next(error)
  }
}
