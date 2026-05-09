import { useState } from 'react'
import { Loader2, Hash } from 'lucide-react'
import { toast } from 'react-hot-toast'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { joinTeam } from '@/api/teamApi'

const JoinTeamModal = ({ open, onClose, onJoined }) => {
  const [inviteCode, setInviteCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const code = inviteCode.trim().toUpperCase()

    if (!code) {
      setError('Invite code is required')
      return
    }
    if (code.length !== 8) {
      setError('Invite code must be 8 characters')
      return
    }

    setLoading(true)
    setError('')
    try {
      // ✅ Backend: POST /api/teams/join/:inviteCode
      const res = await joinTeam(code)
      toast.success(`Joined "${res.data.team.name}"! 🎉`)
      onJoined(res.data.team)
      setInviteCode('')
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid invite code. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setInviteCode('')
    setError('')
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-slate-900 border-slate-700 text-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white">Join a Team</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label className="text-slate-300">Invite Code *</Label>
            <div className="relative">
              <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input
                placeholder="e.g. ABCD1234"
                value={inviteCode}
                onChange={(e) => {
                  // Auto-uppercase the code as the user types
                  setInviteCode(e.target.value.toUpperCase())
                  if (error) setError('')
                }}
                maxLength={8}
                className={`pl-9 bg-slate-800 border-slate-600 text-white placeholder:text-slate-500
                  font-mono tracking-widest uppercase ${error ? 'border-red-500' : ''}`}
              />
            </div>
            {error && <p className="text-red-400 text-xs">{error}</p>}
            <p className="text-slate-500 text-xs">
              Enter the 8-character code shared by the team owner.
            </p>
          </div>

          {/* Visual code preview */}
          {inviteCode.length > 0 && (
            <div className="bg-slate-800 rounded-xl p-4 text-center border border-slate-700">
              <p className="text-slate-500 text-xs mb-1">Code entered</p>
              <p className="text-white font-mono font-bold text-2xl tracking-widest">
                {inviteCode.padEnd(8, '·')}
              </p>
              <p className="text-slate-600 text-xs mt-1">
                {inviteCode.length}/8 characters
              </p>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={handleClose}
              className="flex-1 text-slate-400 hover:text-white border border-slate-700 hover:bg-slate-800"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || inviteCode.trim().length !== 8}
              className="flex-1 bg-primary hover:bg-primary/90 text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Joining...
                </>
              ) : (
                'Join Team'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default JoinTeamModal
