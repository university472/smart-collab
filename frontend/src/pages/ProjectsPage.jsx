import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Plus, FolderKanban, ArrowLeft, Search } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import ProjectCard from '@/components/projects/ProjectCard'
import CreateProjectModal from '@/components/projects/CreateProjectModal'
import { getTeamProjects, deleteProject } from '@/api/projectApi'
import { getTeamById } from '@/api/teamApi'

const ProjectsPage = () => {
  const { teamId } = useParams()
  const navigate = useNavigate()

  const [projects, setProjects] = useState([])
  const [team, setTeam] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)

  useEffect(() => {
    if (teamId) fetchData()
  }, [teamId])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [teamRes, projRes] = await Promise.all([
        getTeamById(teamId),
        getTeamProjects(teamId)
      ])
      setTeam(teamRes.data.team)
      setProjects(projRes.data.projects || [])
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load projects.')
      // If forbidden (not a team member), go back
      if (err.response?.status === 403) navigate('/teams')
    } finally {
      setLoading(false)
    }
  }

  const handleProjectCreated = (newProject) =>
    setProjects((prev) => [newProject, ...prev])

  const handleDelete = async (project) => {
    if (!confirm(`Delete "${project.name}"? All tasks inside will be lost!`))
      return
    try {
      await deleteProject(project._id)
      setProjects((prev) => prev.filter((p) => p._id !== project._id))
      toast.success(`"${project.name}" deleted.`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete.')
    }
  }

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/teams')}
            className="text-slate-400 hover:text-white hover:bg-slate-800 p-2"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h2 className="text-white text-xl font-bold">
              {loading ? 'Loading…' : team?.name || 'Projects'}
            </h2>
            <p className="text-slate-400 text-sm mt-0.5">
              {projects.length} project{projects.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <Button
          onClick={() => setShowCreate(true)}
          className="bg-primary hover:bg-primary/90 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Project
        </Button>
      </div>

      {/* Search */}
      {projects.length > 0 && (
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            placeholder="Search projects…"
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
              className="h-64 bg-slate-900 border border-slate-800 rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
            <FolderKanban className="w-8 h-8 text-slate-600" />
          </div>
          <h3 className="text-white font-semibold text-lg mb-2">
            {search ? 'No projects found' : 'No projects yet'}
          </h3>
          <p className="text-slate-400 text-sm mb-6 max-w-sm">
            {search
              ? `No projects match "${search}"`
              : 'Create your first project to start managing tasks.'}
          </p>
          {!search && (
            <Button
              onClick={() => setShowCreate(true)}
              className="bg-primary hover:bg-primary/90 text-white"
            >
              <Plus className="w-4 h-4 mr-2" /> Create Project
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((project) => (
            <ProjectCard
              key={project._id}
              project={project}
              teamId={teamId}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      <CreateProjectModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        teamId={teamId}
        onCreated={handleProjectCreated}
      />
    </div>
  )
}

export default ProjectsPage
