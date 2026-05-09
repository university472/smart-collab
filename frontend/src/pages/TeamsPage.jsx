import { useState, useEffect } from 'react'
import { Plus, UserPlus, Users, Search } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import TeamCard from '@/components/teams/TeamCard'
import CreateTeamModal from '@/components/teams/CreateTeamModal'
import JoinTeamModal from '@/components/teams/JoinTeamModal'
import TeamDetailPanel from '@/components/teams/TeamDetailPanel'
import { getMyTeams, deleteTeam, leaveTeam } from '@/api/teamApi'

const TeamsPage = () => {
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [showJoin, setShowJoin] = useState(false)
  const [selectedTeam, setSelectedTeam] = useState(null)
  const [showPanel, setShowPanel] = useState(false)

  useEffect(() => {
    fetchTeams()
  }, [])

  const fetchTeams = async () => {
    try {
      const res = await getMyTeams()
      setTeams(res.data.teams || [])
    } catch {
      toast.error('Failed to load teams.')
    } finally {
      setLoading(false)
    }
  }

  const handleTeamCreated = (t) => setTeams((p) => [t, ...p])
  const handleTeamJoined = (t) => setTeams((p) => [t, ...p])

  const handleLeave = async (team) => {
    if (!confirm(`Leave "${team.name}"?`)) return
    try {
      await leaveTeam(team._id)
      setTeams((p) => p.filter((t) => t._id !== team._id))
      toast.success(`Left "${team.name}"`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to leave.')
    }
  }

  const handleDelete = async (team) => {
    if (!confirm(`Delete "${team.name}"? This cannot be undone!`)) return
    try {
      await deleteTeam(team._id)
      setTeams((p) => p.filter((t) => t._id !== team._id))
      toast.success(`"${team.name}" deleted.`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete.')
    }
  }

  const handleViewDetail = (team) => {
    setSelectedTeam(team)
    setShowPanel(true)
  }

  // ✅ Feature 5 — sync team updates (invite code regeneration, member changes)
  // back into the teams list so TeamCard shows fresh data immediately
  const handleTeamUpdated = (updatedTeam) => {
    setTeams((p) =>
      p.map((t) => (t._id === updatedTeam._id ? { ...t, ...updatedTeam } : t))
    )
    setSelectedTeam((prev) =>
      prev?._id === updatedTeam._id ? { ...prev, ...updatedTeam } : prev
    )
  }

  const filtered = teams.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-white text-xl font-bold">My Teams</h2>
          <p className="text-slate-400 text-sm mt-0.5">
            {teams.length} team{teams.length !== 1 ? 's' : ''} total
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={() => setShowJoin(true)}
            variant="outline"
            className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 bg-transparent"
          >
            <UserPlus className="w-4 h-4 mr-2" /> Join Team
          </Button>
          <Button
            onClick={() => setShowCreate(true)}
            className="bg-primary hover:bg-primary/90 text-white"
          >
            <Plus className="w-4 h-4 mr-2" /> Create Team
          </Button>
        </div>
      </div>

      {/* Search */}
      {teams.length > 0 && (
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            placeholder="Search teams…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-slate-900 border-slate-700 text-white placeholder:text-slate-500"
          />
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-52 bg-slate-900 border border-slate-800 rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
            <Users className="w-8 h-8 text-slate-600" />
          </div>
          <h3 className="text-white font-semibold text-lg mb-2">
            {search ? 'No teams found' : "You're not in any teams yet"}
          </h3>
          <p className="text-slate-400 text-sm mb-6 max-w-sm">
            {search
              ? `No teams match "${search}"`
              : 'Create a new team or join one with an invite code.'}
          </p>
          {!search && (
            <div className="flex gap-3">
              <Button
                onClick={() => setShowJoin(true)}
                variant="outline"
                className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 bg-transparent"
              >
                <UserPlus className="w-4 h-4 mr-2" /> Join Team
              </Button>
              <Button
                onClick={() => setShowCreate(true)}
                className="bg-primary hover:bg-primary/90 text-white"
              >
                <Plus className="w-4 h-4 mr-2" /> Create Team
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((team) => (
            <TeamCard
              key={team._id}
              team={team}
              onLeave={handleLeave}
              onDelete={handleDelete}
              onViewDetail={handleViewDetail}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <CreateTeamModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={handleTeamCreated}
      />
      <JoinTeamModal
        open={showJoin}
        onClose={() => setShowJoin(false)}
        onJoined={handleTeamJoined}
      />

      {/* Detail Panel — ✅ passes onTeamUpdated for live sync */}
      {showPanel && selectedTeam && (
        <TeamDetailPanel
          team={selectedTeam}
          onClose={() => {
            setShowPanel(false)
            setSelectedTeam(null)
          }}
          onTeamUpdated={handleTeamUpdated}
        />
      )}
    </div>
  )
}

export default TeamsPage
