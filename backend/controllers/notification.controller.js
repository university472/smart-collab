import Notification from '../models/Notification.js'

// ─────────────────────────────────────────────────────────────
// @desc    Get all notifications for logged-in user
// @route   GET /api/notifications
// @access  Protected
// ─────────────────────────────────────────────────────────────
export const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .populate('sender', 'name email avatar')
      .sort({ createdAt: -1 }) // Newest first
      .limit(50) // Latest 50 only

    // Count unread separately for badge display
    const unreadCount = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false
    })

    res.status(200).json({
      success: true,
      count: notifications.length,
      unreadCount,
      notifications
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Mark a single notification as read
// @route   PUT /api/notifications/:id/read
// @access  Protected
// ─────────────────────────────────────────────────────────────
export const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id)

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found.'
      })
    }

    // Only the recipient can mark as read
    if (notification.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' })
    }

    notification.isRead = true
    await notification.save()

    res
      .status(200)
      .json({ success: true, message: 'Notification marked as read. ✅' })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Mark ALL notifications as read
// @route   PUT /api/notifications/read-all
// @access  Protected
// ─────────────────────────────────────────────────────────────
export const markAllAsRead = async (req, res, next) => {
  try {
    const result = await Notification.updateMany(
      { recipient: req.user._id, isRead: false },
      { $set: { isRead: true } }
    )

    res.status(200).json({
      success: true,
      message: `${result.modifiedCount} notifications marked as read. ✅`
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────
// @desc    Delete a single notification
// @route   DELETE /api/notifications/:id
// @access  Protected
// ─────────────────────────────────────────────────────────────
export const deleteNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id)

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found.'
      })
    }

    // Only the recipient can delete their notification
    if (notification.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' })
    }

    await Notification.findByIdAndDelete(req.params.id)

    res
      .status(200)
      .json({ success: true, message: 'Notification deleted successfully.' })
  } catch (error) {
    next(error)
  }
}
