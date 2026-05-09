import { useState } from 'react'
import {
  X,
  Users,
  Crown,
  Shield,
  User,
  Trash2,
  RefreshCw,
  Copy,
  ChevronDown,
  Check,
  Info
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import useAuthStore from '@/store/authStore'
import useOnlineStore from '@/store/onlineStore'
import { updateMemberRole, removeMember } from '@/api/teamApi'
import api from '@/api/axios'

const roleConfig = {
  admin: {
    label: 'Admin',
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10 border-yellow-500/20',
    Icon: Crown
  },
  lead: {
    label: 'Lead',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10 border-blue-500/20',
    Icon: Shield
  },
  member: {
    label: 'Member',
    color: 'text-slate-400',
    bg: 'bg-slate-500/10 border-slate-500/20',
    Icon: User
  }
}

// ── Role dropdown (admin-only) ────────────────────────────────
const RoleDropdown = ({ currentRole, memberId, teamId, onRoleChanged }) => {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = async (newRole) => {
    if (newRole === currentRole) {
      setOpen(false)
      return
    }
    setLoading(true)
    try {
      await updateMemberRole(teamId, memberId, newRole)
      onRoleChanged(memberId, newRole)
      toast.success(`Role changed to ${newRole}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role.')
    } finally {
      setLoading(false)
      setOpen(false)
    }
  }

  const cfg = roleConfig[currentRole] || roleConfig.member
  const { Icon } = cfg

  return (
    <div className="relative flex-shrink-0">
      <button
        onClick={() => setOpen(!open)}
        disabled={loading}
        className={`flex items-center gap-1 px-2 py-1 rounded-full border text-xs font-medium
          cursor-pointer transition-all hover:opacity-80 ${cfg.bg} ${cfg.color}`}
      >
        <Icon className="w-3 h-3" />
        {cfg.label}
        <ChevronDown className="w-2.5 h-2.5" />
      </button>
      {open && (
        <div
          className="absolute right-0 top-8 bg-slate-800 border border-slate-700
          rounded-xl shadow-2xl z-20 overflow-hidden w-28"
        >
          {Object.entries(roleConfig).map(([r, rc]) => (
            <button
              key={r}
              onClick={() => handleChange(r)}
              className="flex items-center gap-2 w-full px-3 py-2 text-xs text-slate-300
                hover:bg-slate-700 transition-all"
            >
              <rc.Icon className="w-3 h-3" />
              {rc.label}
              {r === currentRole && (
                <Check className="w-3 h-3 ml-auto text-primary" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Main Panel ────────────────────────────────────────────────
const TeamDetailPanel = ({ team, onClose, onTeamUpdated }) => {
  const { user } = useAuthStore()
  const { onlineUsers } = useOnlineStore()
  const [tab, setTab] = useState('members')
  const [members, setMembers] = useState(team?.members || [])
  const [inviteCode, setInviteCode] = useState(team?.inviteCode || '')
  const [regenerating, setRegenerating] = useState(false)
  const [removingId, setRemovingId] = useState(null)

  const myMembership = members.find(
    (m) => (m.user?._id || m.user) === user?._id
  )
  const isAdmin = myMembership?.role === 'admin'
  const isOwner =
    team?.createdBy?._id === user?._id || team?.createdBy === user?._id

  const getMemberId = (m) =>
    m.user?._id || (typeof m.user === 'string' ? m.user : null)
  const getMemberUser = (m) =>
    m.user && typeof m.user === 'object' ? m.user : { _id: m.user }

  const fmt = (d) =>
    d
      ? new Date(d).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        })
      : 'Unknown'

  // ── Regenerate invite code ─────────────────────────────────
  const handleRegenerate = async () => {
    if (!confirm('Old invite code will stop working immediately. Continue?'))
      return
    setRegenerating(true)
    try {
      const res = await api.post(`/teams/${team._id}/invite`)
      setInviteCode(res.data.inviteCode)
      onTeamUpdated?.({ ...team, inviteCode: res.data.inviteCode })
      toast.success('New invite code generated!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to regenerate.')
    } finally {
      setRegenerating(false)
    }
  }

  const copyCode = () => {
    navigator.clipboard.writeText(inviteCode)
    toast.success('Invite code copied!')
  }

  // ── Remove member ──────────────────────────────────────────
  const handleRemove = async (memberId, name) => {
    if (
      !confirm(
        `Remove ${name} from this team? They will lose access to all projects.`
      )
    )
      return
    setRemovingId(memberId)
    try {
      await removeMember(team._id, memberId)
      const updated = members.filter((m) => getMemberId(m) !== memberId)
      setMembers(updated)
      onTeamUpdated?.({ ...team, members: updated })
      toast.success(`${name} removed.`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove member.')
    } finally {
      setRemovingId(null)
    }
  }

  // ── Role changed callback ──────────────────────────────────
  const handleRoleChanged = (memberId, newRole) => {
    setMembers((prev) =>
      prev.map((m) =>
        getMemberId(m) === memberId ? { ...m, role: newRole } : m
      )
    )
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-end"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm h-full bg-slate-900 border-l border-slate-800 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 flex-shrink-0">
          <div>
            <h3 className="text-white font-bold">{team?.name}</h3>
            <p className="text-slate-400 text-xs">
              {members.length} member{members.length !== 1 ? 's' : ''}
              {isAdmin && (
                <span className="text-yellow-400 ml-1.5">· Admin</span>
              )}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-800 flex-shrink-0">
          {[
            { id: 'members', label: 'Members', Icon: Users },
            { id: 'info', label: 'Team Info', Icon: Info }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium
                border-b-2 transition-all
                ${
                  tab === t.id
                    ? 'text-primary border-primary'
                    : 'text-slate-400 border-transparent hover:text-white'
                }`}
            >
              <t.Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* ── MEMBERS TAB ── */}
          {tab === 'members' && (
            <>
              {isAdmin && (
                <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-3">
                  <p className="text-slate-400 text-xs leading-relaxed">
                    Click a role badge to change it. Use the
                    <span className="text-red-400"> trash icon</span> to remove
                    a member.
                  </p>
                </div>
              )}

              {members.length === 0 ? (
                <div className="text-center py-16">
                  <Users className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                  <p className="text-slate-400 text-sm">No members yet.</p>
                </div>
              ) : (
                members.map((m) => {
                  const memberUser = getMemberUser(m)
                  const memberId = getMemberId(m)
                  const isSelf = memberId === user?._id
                  const isThisOwner =
                    team?.createdBy?._id === memberId ||
                    team?.createdBy === memberId
                  const isOnline = onlineUsers?.has(memberId)
                  const cfg = roleConfig[m.role] || roleConfig.member

                  return (
                    <div
                      key={memberId || Math.random()}
                      className="flex items-center gap-3 bg-slate-800 rounded-xl p-3 border border-slate-700"
                    >
                      {/* Avatar + online indicator */}
                      <div className="relative flex-shrink-0">
                        <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center">
                          {memberUser?.avatar ? (
                            <img
                              src={memberUser.avatar}
                              alt={memberUser.name}
                              className="w-9 h-9 rounded-full object-cover"
                            />
                          ) : (
                            <span className="text-primary text-sm font-bold">
                              {memberUser?.name?.charAt(0)?.toUpperCase() ||
                                '?'}
                            </span>
                          )}
                        </div>
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full
                          border-2 border-slate-900 transition-colors
                          ${isOnline ? 'bg-green-500' : 'bg-slate-600'}`}
                          title={isOnline ? 'Online' : 'Offline'}
                        />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-white text-sm font-medium truncate">
                            {memberUser?.name || 'Unknown'}
                          </p>
                          {isSelf && (
                            <span className="text-primary text-xs flex-shrink-0">
                              (you)
                            </span>
                          )}
                          {isThisOwner && (
                            <Crown
                              className="w-3 h-3 text-yellow-400 flex-shrink-0"
                              title="Team owner"
                            />
                          )}
                        </div>
                        <p className="text-slate-500 text-xs truncate">
                          {memberUser?.email || ''}
                        </p>
                        <p
                          className={`text-xs mt-0.5 ${isOnline ? 'text-green-500' : 'text-slate-600'}`}
                        >
                          {isOnline
                            ? 'Online now'
                            : `Joined ${fmt(m.joinedAt)}`}
                        </p>
                      </div>

                      {/* Role — dropdown for admin on others, static badge for self */}
                      {isAdmin && !isSelf ? (
                        <RoleDropdown
                          currentRole={m.role}
                          memberId={memberId}
                          teamId={team._id}
                          onRoleChanged={handleRoleChanged}
                        />
                      ) : (
                        <div
                          className={`flex items-center gap-1 px-2 py-1 rounded-full border
                          text-xs font-medium flex-shrink-0 ${cfg.bg} ${cfg.color}`}
                        >
                          <cfg.Icon className="w-3 h-3" />
                          {cfg.label}
                        </div>
                      )}

                      {/* Remove — admin only, not self, not owner */}
                      {isAdmin && !isSelf && !isThisOwner && (
                        <button
                          onClick={() =>
                            handleRemove(
                              memberId,
                              memberUser?.name || 'this member'
                            )
                          }
                          disabled={removingId === memberId}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-red-400
                            hover:bg-red-400/10 transition-all flex-shrink-0 ml-1"
                          title="Remove from team"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )
                })
              )}
            </>
          )}

          {/* ── INFO TAB ── */}
          {tab === 'info' && (
            <div className="space-y-3">
              <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
                <p className="text-slate-500 text-xs mb-1">Team name</p>
                <p className="text-white font-semibold">{team?.name}</p>
                {team?.description && (
                  <p className="text-slate-400 text-sm mt-2 leading-relaxed">
                    {team.description}
                  </p>
                )}
              </div>

              {/* Invite code */}
              <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-slate-500 text-xs">Invite code</p>
                  {isAdmin && (
                    <button
                      onClick={handleRegenerate}
                      disabled={regenerating}
                      className="flex items-center gap-1 text-xs text-slate-400
                        hover:text-white transition-colors"
                    >
                      <RefreshCw
                        className={`w-3 h-3 ${regenerating ? 'animate-spin' : ''}`}
                      />
                      Regenerate
                    </button>
                  )}
                </div>
                <div
                  onClick={copyCode}
                  className="flex items-center justify-between bg-slate-900 rounded-lg
                    px-3 py-2 cursor-pointer hover:bg-slate-700 transition-all group"
                >
                  <p className="text-white font-mono font-bold tracking-widest text-base">
                    {inviteCode}
                  </p>
                  <Copy className="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-colors" />
                </div>
                <p className="text-slate-600 text-xs mt-1.5">
                  Click to copy and share with new members
                </p>
              </div>

              {/* Created */}
              <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
                <p className="text-slate-500 text-xs mb-1">Created</p>
                <p className="text-white text-sm">{fmt(team?.createdAt)}</p>
                {team?.createdBy?.name && (
                  <p className="text-slate-500 text-xs mt-0.5">
                    by {isOwner ? 'you' : team.createdBy.name}
                  </p>
                )}
              </div>

              {/* Live stats */}
              <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
                <p className="text-slate-500 text-xs mb-3">Live statistics</p>
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: 'Members', value: members.length },
                    {
                      label: 'Online',
                      value: members.filter((m) =>
                        onlineUsers?.has(getMemberId(m))
                      ).length
                    },
                    {
                      label: 'Admins',
                      value: members.filter((m) => m.role === 'admin').length
                    }
                  ].map((s) => (
                    <div key={s.label} className="bg-slate-900 rounded-lg p-2">
                      <p className="text-white text-lg font-bold">{s.value}</p>
                      <p className="text-slate-500 text-xs">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TeamDetailPanel
