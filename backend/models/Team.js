import mongoose from 'mongoose'

const memberSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // References the User model
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'lead', 'member'],
    default: 'member'
  },
  joinedAt: {
    type: Date,
    default: Date.now
  }
})

const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Team name is required'],
      trim: true,
      maxlength: [100, 'Team name cannot exceed 100 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    members: [memberSchema], // Array of embedded member objects
    inviteCode: {
      type: String,
      unique: true // Unique code to join team via link
    },
    avatar: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
)

const Team = mongoose.model('Team', teamSchema)
export default Team
