import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { Eye, EyeOff, Loader2, Zap, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card'
import { registerUser } from '@/api/authApi'

const RegisterPage = () => {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}

    if (!formData.name.trim()) {
      e.name = 'Name is required'
    } else if (formData.name.trim().length < 2) {
      e.name = 'Name must be at least 2 characters'
    }

    if (!formData.email) {
      e.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      e.email = 'Enter a valid email'
    }

    if (!formData.password) {
      e.password = 'Password is required'
    } else if (formData.password.length < 6) {
      e.password = 'Minimum 6 characters'
    }

    if (!formData.confirmPassword) {
      e.confirmPassword = 'Please confirm your password'
    } else if (formData.password !== formData.confirmPassword) {
      e.confirmPassword = 'Passwords do not match'
    }

    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })

    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validate()) return

    setLoading(true)

    try {
      await registerUser({
        name: formData.name,
        email: formData.email,
        password: formData.password
      })

      toast.success('OTP sent to your email! 📧')
      navigate('/verify-otp', { state: { email: formData.email } })
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Registration failed. Try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const getPasswordStrength = () => {
    const p = formData.password

    if (!p) return null
    if (p.length < 6) {
      return { label: 'Weak', color: 'bg-red-500', width: 'w-1/4' }
    }
    if (p.length < 8) {
      return { label: 'Fair', color: 'bg-yellow-500', width: 'w-2/4' }
    }
    if (p.length < 12) {
      return { label: 'Good', color: 'bg-blue-500', width: 'w-3/4' }
    }

    return { label: 'Strong', color: 'bg-green-500', width: 'w-full' }
  }

  const strength = getPasswordStrength()

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500 rounded-full blur-3xl opacity-10 animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500 rounded-full blur-3xl opacity-10 animate-pulse" />
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-primary rounded-2xl mb-4 shadow-lg shadow-primary/25">
            <Zap className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Smart Collab</h1>
          <p className="text-slate-400 text-sm mt-1">
            Productivity & Collaboration Platform
          </p>
        </div>

        <Card className="border-slate-700 bg-slate-800/50 backdrop-blur-xl shadow-2xl">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-xl text-white">
              Create an account
            </CardTitle>
            <CardDescription className="text-slate-400">
              Join Smart Collab — we will send an OTP to verify your email
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-slate-300">
                  Full Name
                </Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Ali Raza"
                  value={formData.name}
                  onChange={handleChange}
                  className={`bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 ${
                    errors.name ? 'border-red-500' : ''
                  }`}
                />
                {errors.name && (
                  <p className="text-red-400 text-xs">{errors.name}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-300">
                  Email
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="ali@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className={`bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 ${
                    errors.email ? 'border-red-500' : ''
                  }`}
                />
                {errors.email && (
                  <p className="text-red-400 text-xs">{errors.email}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-slate-300">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    className={`bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 pr-10 ${
                      errors.password ? 'border-red-500' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {strength && (
                  <div className="space-y-1">
                    <div className="h-1 w-full bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${strength.color} ${strength.width}`}
                      />
                    </div>
                    <p className="text-xs text-slate-400">
                      Strength:{' '}
                      <span
                        className={`font-medium ${
                          strength.label === 'Weak'
                            ? 'text-red-400'
                            : strength.label === 'Fair'
                              ? 'text-yellow-400'
                              : strength.label === 'Good'
                                ? 'text-blue-400'
                                : 'text-green-400'
                        }`}
                      >
                        {strength.label}
                      </span>
                    </p>
                  </div>
                )}

                {errors.password && (
                  <p className="text-red-400 text-xs">{errors.password}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-slate-300">
                  Confirm Password
                </Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={`bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 pr-10 ${
                      errors.confirmPassword ? 'border-red-500' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showConfirm ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>

                  {formData.confirmPassword &&
                    formData.password === formData.confirmPassword && (
                      <CheckCircle2 className="absolute right-9 top-1/2 -translate-y-1/2 w-4 h-4 text-green-400" />
                    )}
                </div>

                {errors.confirmPassword && (
                  <p className="text-red-400 text-xs">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            </CardContent>

            <CardFooter className="flex flex-col space-y-4 pt-2">
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-primary hover:bg-primary/90 text-white font-medium h-11"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending OTP...
                  </>
                ) : (
                  'Create Account'
                )}
              </Button>

              <p className="text-slate-400 text-sm text-center">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="text-primary hover:text-primary/80 font-medium"
                >
                  Sign in
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  )
}

export default RegisterPage
