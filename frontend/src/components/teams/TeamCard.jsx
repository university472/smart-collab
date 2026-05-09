import { useNavigate } from 'react-router-dom'
import {
  Users,
  FolderKanban,
  Crown,
  LogOut,
  Trash2,
  Copy,
  ArrowRight,
  MessageSquare
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toast } from 'react-hot-toast'
import useAuthStore from '@/store/authStore'

const TeamCard = ({ team, onLeave, onDelete, onViewDetail }) => {
  const navigate = useNavigate()
  const { user } = useAuthStore()

  // ✅ FIX: Backend sends createdBy, not owner
  const isOwner =
    team.createdBy?._id === user?._id || team.createdBy === user?._id

  const copyCode = () => {
    navigator.clipboard.writeText(team.inviteCode)
    toast.success('Invite code copied! 📋')
  }

  return (
    <Card className="bg-slate-900 border-slate-800 hover:border-slate-600 transition-all duration-200">
      <CardContent className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
              <span className="text-primary font-bold text-sm">
                {team.name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h3 className="text-white font-semibold text-sm">{team.name}</h3>
              {isOwner && (
                <span className="flex items-center gap-1 text-yellow-400 text-xs">
                  <Crown className="w-3 h-3" /> Owner
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        {team.description && (
          <p className="text-slate-400 text-xs mb-4 line-clamp-2">
            {team.description}
          </p>
        )}

        {/* Stats */}
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-1.5 text-slate-400 text-xs">
            <Users className="w-3.5 h-3.5" />
            <span>{team.members?.length || 0} members</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400 text-xs">
            <FolderKanban className="w-3.5 h-3.5" />
            <span>{team.projectCount || 0} projects</span>
          </div>
        </div>

        {/* Invite Code */}
        <div
          onClick={copyCode}
          className="flex items-center justify-between bg-slate-800 rounded-lg px-3 py-2 mb-4 cursor-pointer hover:bg-slate-700 transition-all"
        >
          <div>
            <p className="text-slate-500 text-xs">Invite Code</p>
            <p className="text-white text-xs font-mono font-medium tracking-widest">
              {team.inviteCode}
            </p>
          </div>
          <Copy className="w-3.5 h-3.5 text-slate-400" />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Open Projects */}
          <Button
            onClick={() => navigate(`/projects/${team._id}`)}
            className="flex-1 bg-primary hover:bg-primary/90 text-white text-xs h-8"
          >
            Open <ArrowRight className="w-3 h-3 ml-1" />
          </Button>

          {/* Announcements Panel */}
          {onViewDetail && (
            <Button
              onClick={() => onViewDetail(team)}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-slate-400 hover:text-purple-400 hover:bg-purple-400/10"
              title="Announcements & Activity"
            >
              <MessageSquare className="w-3.5 h-3.5" />
            </Button>
          )}

          {/* Delete or Leave */}
          {isOwner ? (
            <Button
              onClick={() => onDelete(team)}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-red-400 hover:text-red-400 hover:bg-red-400/10"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          ) : (
            <Button
              onClick={() => onLeave(team)}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-slate-400 hover:text-orange-400 hover:bg-orange-400/10"
            >
              <LogOut className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default TeamCard