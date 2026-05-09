import mongoose from 'mongoose'

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    type: {
      type: String,
      enum: [
        'task_assigned',
        'task_updated',
        'task_completed',
        'comment_added',
        'deadline_reminder',
        'team_invite',
        'project_created'
      ],
      required: true
    },
    message: {
      type: String,
      required: true
    },
    link: {
      type: String, // Frontend URL to navigate to (e.g., /tasks/taskId)
      default: ''
    },
    isRead: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
)

const Notification = mongoose.model('Notification', notificationSchema)
export default Notification
