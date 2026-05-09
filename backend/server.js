import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import { createServer } from 'http'
import { Server } from 'socket.io'
import connectDB from './config/db.js'
import User from './models/User.js'

// ─── Route Imports ────────────────────────────────────────────
import authRoutes from './routes/auth.routes.js'
import userRoutes from './routes/user.routes.js'
import teamRoutes from './routes/team.routes.js'
import projectRoutes from './routes/project.routes.js'
import taskRoutes from './routes/task.routes.js'
import commentRoutes from './routes/comment.routes.js'
import notificationRoutes from './routes/notification.routes.js'

import errorHandler from './middleware/error.middleware.js'

dotenv.config()
connectDB()

const app = express()
const httpServer = createServer(app)

// ─── Socket.io Setup ──────────────────────────────────────────
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL,
    credentials: true
  }
})

app.set('io', io)

// ─── Middlewares ──────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

// ─── Routes ───────────────────────────────────────────────────
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/teams', teamRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/comments', commentRoutes)
app.use('/api/notifications', notificationRoutes)

// ─── Health Check ─────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🚀 Smart Collab API is Running!',
    version: '2.0.0'
  })
})

app.all('/{*splat}', (req, res) => {
  res
    .status(404)
    .json({ success: false, message: `Route ${req.originalUrl} not found.` })
})

app.use(errorHandler)

// ─── Socket.io Events ─────────────────────────────────────────
// Track connected users: { userId → Set of socketIds }
const onlineUsers = new Map()

io.on('connection', (socket) => {
  console.log(`🔗 Socket connected: ${socket.id}`)

  // ── User comes online ──
  socket.on('join', async (userId) => {
    socket.join(userId)
    socket.userId = userId

    // Add to online map
    if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set())
    onlineUsers.get(userId).add(socket.id)

    // Update DB
    try {
      await User.findByIdAndUpdate(userId, {
        isOnline: true,
        lastSeen: new Date()
      })
    } catch {}

    // Broadcast to everyone that this user is online
    io.emit('userOnline', { userId })
    console.log(`👤 User ${userId} is now online`)
  })

  // ── Join team room ──
  socket.on('joinTeam', (teamId) => {
    socket.join(teamId)
    console.log(`👥 Socket joined team room: ${teamId}`)
  })

  // ── Join project room ──
  socket.on('joinProject', (projectId) => {
    socket.join(projectId)
    console.log(`📁 Socket joined project room: ${projectId}`)
  })

  // ── Get online users list ──
  socket.on('getOnlineUsers', () => {
    const onlineList = Array.from(onlineUsers.keys())
    socket.emit('onlineUsersList', onlineList)
  })

  // ── Disconnect ──
  socket.on('disconnect', async () => {
    console.log(`❌ Socket disconnected: ${socket.id}`)

    if (socket.userId) {
      const userSockets = onlineUsers.get(socket.userId)
      if (userSockets) {
        userSockets.delete(socket.id)
        // Only go offline if no more sockets for this user
        if (userSockets.size === 0) {
          onlineUsers.delete(socket.userId)
          try {
            await User.findByIdAndUpdate(socket.userId, {
              isOnline: false,
              lastSeen: new Date()
            })
          } catch {}
          io.emit('userOffline', { userId: socket.userId })
          console.log(`👤 User ${socket.userId} is now offline`)
        }
      }
    }
  })
})

// ─── Start Server ─────────────────────────────────────────────
const PORT = process.env.PORT || 5000
httpServer.listen(PORT, () => {
  console.log(
    `🌐 Server running in ${process.env.NODE_ENV} mode on http://localhost:${PORT}`
  )
})

export { io }
