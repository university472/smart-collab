import useOnlineStore from '@/store/onlineStore'

/**
 * Shows a green dot if user is online, grey if offline.
 * Usage: <OnlineBadge userId={member._id} />
 */
const OnlineBadge = ({ userId, size = 'sm', showLabel = false }) => {
  const { onlineUsers } = useOnlineStore()
  const isOnline = onlineUsers.has(userId)

  const sizes = {
    xs: 'w-1.5 h-1.5',
    sm: 'w-2.5 h-2.5',
    md: 'w-3.5 h-3.5'
  }

  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="relative flex-shrink-0">
        <span
          className={`${sizes[size] || sizes.sm} rounded-full block
            ${isOnline ? 'bg-green-500' : 'bg-slate-600'}`}
        />
        {/* Pulse animation when online */}
        {isOnline && (
          <span
            className={`${sizes[size] || sizes.sm} rounded-full block absolute inset-0
              bg-green-500 opacity-75 animate-ping`}
          />
        )}
      </span>
      {showLabel && (
        <span
          className={`text-xs ${isOnline ? 'text-green-400' : 'text-slate-500'}`}
        >
          {isOnline ? 'Online' : 'Offline'}
        </span>
      )}
    </span>
  )
}

export default OnlineBadge
