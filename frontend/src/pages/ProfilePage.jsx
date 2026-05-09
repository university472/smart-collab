import { useState } from 'react'
import {
  User,
  Lock,
  Save,
  Eye,
  EyeOff,
  Loader2,
  Shield,
  Mail
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import useAuthStore from '@/store/authStore'
import { updateProfile } from '@/api/userApi'
import { updatePassword as changePassword } from '@/api/userApi'

// ✅ FIX 2: PasswordInput defined OUTSIDE ProfilePage.
// If defined inside the component body, React treats it as a new component
// on every render → unmounts + remounts on every keystroke → focus lost.
const PasswordInput = ({
  field,
  placeholder,
  value,
  onChange,
  error,
  showPasswords,
  onToggle
}) => (
  <div className="space-y-2">
    <Label className="text-slate-300">{placeholder}</Label>
    <div className="relative">
      <Input
        type={showPasswords[field] ? 'text' : 'password'}
        placeholder="••••••••"
        value={value}
        onChange={onChange}
        className={`bg-slate-800 border-slate-600 text-white placeholder:text-slate-500 pr-10
          ${error ? 'border-red-500' : ''}`}
      />
      <button
        type="button"
        onClick={() => onToggle(field)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
      >
        {showPasswords[field] ? (
          <EyeOff className="w-4 h-4" />
        ) : (
          <Eye className="w-4 h-4" />
        )}
      </button>
    </div>
    {error && <p className="text-red-400 text-xs">{error}</p>}
  </div>
)

const ProfilePage = () => {
  const { user, updateUser } = useAuthStore()

  // ✅ FIX: Backend updateProfile only accepts 'name' and 'avatar' — NOT email
  // The email field is removed from the update form entirely
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    avatar: user?.avatar || ''
  })
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileErrors, setProfileErrors] = useState({})

  // Password form
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordErrors, setPasswordErrors] = useState({})
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    newPass: false,
    confirm: false
  })

  // ── Profile Validation ──
  const validateProfile = () => {
    const e = {}
    if (!profileData.name.trim()) e.name = 'Name is required'
    else if (profileData.name.trim().length < 2) e.name = 'Minimum 2 characters'
    else if (profileData.name.trim().length > 50)
      e.name = 'Maximum 50 characters'
    setProfileErrors(e)
    return Object.keys(e).length === 0
  }

  // ── Password Validation ──
  const validatePassword = () => {
    const e = {}
    if (!passwordData.currentPassword)
      e.currentPassword = 'Current password is required'
    if (!passwordData.newPassword) e.newPassword = 'New password is required'
    else if (passwordData.newPassword.length < 6)
      e.newPassword = 'Minimum 6 characters'
    if (!passwordData.confirmPassword)
      e.confirmPassword = 'Please confirm your password'
    else if (passwordData.newPassword !== passwordData.confirmPassword)
      e.confirmPassword = 'Passwords do not match'
    setPasswordErrors(e)
    return Object.keys(e).length === 0
  }

  // ── Submit Profile ──
  // ✅ FIX: Only send name (and optionally avatar) — backend ignores email
  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    if (!validateProfile()) return
    setProfileLoading(true)
    try {
      const payload = { name: profileData.name.trim() }
      if (profileData.avatar.trim()) payload.avatar = profileData.avatar.trim()

      const res = await updateProfile(payload)
      updateUser(res.data.user)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      toast.success('Profile updated successfully! ✅')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.')
    } finally {
      setProfileLoading(false)
    }
  }

  // ── Submit Password ──
  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    if (!validatePassword()) return
    setPasswordLoading(true)
    try {
      await changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
        confirmPassword: passwordData.confirmPassword
      })
      toast.success('Password changed! Please log in again. 🔐')
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password.')
    } finally {
      setPasswordLoading(false)
    }
  }

  const toggleShow = (field) =>
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }))

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* ── Page Header ── */}
      <div>
        <h2 className="text-white text-xl font-bold">My Profile</h2>
        <p className="text-slate-400 text-sm mt-0.5">
          Manage your account information and security settings.
        </p>
      </div>

      {/* ── Avatar + Info Banner ── */}
      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="p-6">
          <div className="flex items-center gap-5">
            {/* Avatar */}
            <div className="relative">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-20 h-20 rounded-2xl object-cover shadow-lg"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/25">
                  <span className="text-white text-3xl font-bold">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h3 className="text-white text-lg font-bold truncate">
                {user?.name}
              </h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                <p className="text-slate-400 text-sm truncate">{user?.email}</p>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 rounded-full px-3 py-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  <span className="text-green-400 text-xs font-medium">
                    Active
                  </span>
                </div>
                <div className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 rounded-full px-3 py-1">
                  <Shield className="w-3 h-3 text-primary" />
                  <span className="text-primary text-xs font-medium capitalize">
                    {user?.role || 'Member'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Profile Info Form ── */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader className="pb-4">
          <CardTitle className="text-white text-base flex items-center gap-2">
            <User className="w-4 h-4 text-primary" />
            Personal Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleProfileSubmit} className="space-y-4">
            {/* Name */}
            <div className="space-y-2">
              <Label className="text-slate-300">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input
                  placeholder="Your full name"
                  value={profileData.name}
                  onChange={(e) => {
                    setProfileData({ ...profileData, name: e.target.value })
                    if (profileErrors.name) setProfileErrors({})
                  }}
                  className={`pl-9 bg-slate-800 border-slate-600 text-white placeholder:text-slate-500
                    ${profileErrors.name ? 'border-red-500' : ''}`}
                />
              </div>
              {profileErrors.name && (
                <p className="text-red-400 text-xs">{profileErrors.name}</p>
              )}
            </div>

            {/* Email — read only, cannot be changed from frontend */}
            <div className="space-y-2">
              <Label className="text-slate-300">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="pl-9 bg-slate-800/50 border-slate-700 text-slate-500 cursor-not-allowed"
                />
              </div>
              <p className="text-slate-600 text-xs">
                Email cannot be changed from here.
              </p>
            </div>

            {/* Avatar URL */}
            <div className="space-y-2">
              <Label className="text-slate-300">Avatar URL (optional)</Label>
              <Input
                placeholder="https://example.com/avatar.png"
                value={profileData.avatar}
                onChange={(e) =>
                  setProfileData({ ...profileData, avatar: e.target.value })
                }
                className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
              />
              <p className="text-slate-600 text-xs">
                Paste a direct image URL to set your avatar.
              </p>
            </div>

            <Button
              type="submit"
              disabled={profileLoading}
              className="w-full bg-primary hover:bg-primary/90 text-white h-10"
            >
              {profileLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* ── Change Password Form ── */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader className="pb-4">
          <CardTitle className="text-white text-base flex items-center gap-2">
            <Lock className="w-4 h-4 text-primary" />
            Change Password
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <PasswordInput
              field="current"
              placeholder="Current Password"
              value={passwordData.currentPassword}
              onChange={(e) => {
                setPasswordData({
                  ...passwordData,
                  currentPassword: e.target.value
                })
                if (passwordErrors.currentPassword) setPasswordErrors({})
              }}
              error={passwordErrors.currentPassword}
              showPasswords={showPasswords}
              onToggle={toggleShow}
            />

            <PasswordInput
              field="newPass"
              placeholder="New Password"
              value={passwordData.newPassword}
              onChange={(e) => {
                setPasswordData({
                  ...passwordData,
                  newPassword: e.target.value
                })
                if (passwordErrors.newPassword) setPasswordErrors({})
              }}
              error={passwordErrors.newPassword}
              showPasswords={showPasswords}
              onToggle={toggleShow}
            />

            <PasswordInput
              field="confirm"
              placeholder="Confirm New Password"
              value={passwordData.confirmPassword}
              onChange={(e) => {
                setPasswordData({
                  ...passwordData,
                  confirmPassword: e.target.value
                })
                if (passwordErrors.confirmPassword) setPasswordErrors({})
              }}
              error={passwordErrors.confirmPassword}
              showPasswords={showPasswords}
              onToggle={toggleShow}
            />

            {/* Password strength */}
            {passwordData.newPassword.length > 0 && (
              <div className="bg-slate-800 rounded-lg p-3">
                <p className="text-slate-400 text-xs mb-2">
                  Password strength:
                </p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className={`h-1.5 flex-1 rounded-full transition-all ${
                        passwordData.newPassword.length >= i * 3
                          ? i <= 1
                            ? 'bg-red-500'
                            : i <= 2
                              ? 'bg-orange-500'
                              : i <= 3
                                ? 'bg-yellow-500'
                                : 'bg-green-500'
                          : 'bg-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-slate-500 text-xs mt-1.5">
                  {passwordData.newPassword.length < 6
                    ? 'Too short — minimum 6 characters'
                    : passwordData.newPassword.length < 9
                      ? 'Decent — try adding numbers'
                      : passwordData.newPassword.length < 12
                        ? 'Good password!'
                        : 'Strong password! 💪'}
                </p>
              </div>
            )}

            <Button
              type="submit"
              disabled={passwordLoading}
              className="w-full bg-slate-700 hover:bg-slate-600 text-white h-10 border border-slate-600"
            >
              {passwordLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 mr-2" />
                  Update Password
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* ── Account Info ── */}
      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white text-sm font-medium">Account ID</p>
              <p className="text-slate-500 text-xs mt-0.5 font-mono">
                {user?._id}
              </p>
            </div>
            <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-slate-400" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ProfilePage
