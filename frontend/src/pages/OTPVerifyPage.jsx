import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import {
  Loader2,
  Zap,
  Mail,
  ArrowLeft,
  RefreshCw,
  CheckCircle2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from '@/components/ui/card'
import api from '@/api/axios'

// ✅ FIX 1: No auto-login after OTP. Correct flow:
//   Register → OTP Verify → /login (user must log in manually)

const OTPVerifyPage = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const email = location.state?.email || ''

  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [countdown, setCountdown] = useState(60)
  const [canResend, setCanResend] = useState(false)
  const [verified, setVerified] = useState(false)

  const inputRefs = useRef([])

  useEffect(() => {
    if (!email) navigate('/register', { replace: true })
  }, [email, navigate])

  // Countdown timer for resend button
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown((c) => c - 1), 1000)
      return () => clearTimeout(timer)
    } else {
      setCanResend(true)
    }
  }, [countdown])

  // ── Handle individual digit input ──
  const handleChange = (index, value) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) return

    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  // ── Handle backspace ──
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  // ── Handle paste ──
  const handlePaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, 6)
    if (pasted.length === 6) {
      setOtp(pasted.split(''))
      inputRefs.current[5]?.focus()
    }
  }

  // ── Submit OTP ──
  const handleSubmit = async (e) => {
    e.preventDefault()
    const otpString = otp.join('')
    if (otpString.length !== 6) {
      toast.error('Please enter all 6 digits.')
      return
    }
    setLoading(true)
    try {
      // ✅ Only verify — do NOT store token or navigate to dashboard
      await api.post('/auth/verify-otp', { email, otp: otpString })
      setVerified(true)
      toast.success('Email verified! 🎉')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed.')
      if (err.response?.status === 400) {
        setOtp(['', '', '', '', '', ''])
        inputRefs.current[0]?.focus()
      }
    } finally {
      setLoading(false)
    }
  }

  // ── Resend OTP ──
  const handleResend = async () => {
    if (!canResend) return
    setResending(true)
    try {
      await api.post('/auth/resend-otp', { email })
      toast.success('New OTP sent! Check your inbox 📧')
      setCountdown(60)
      setCanResend(false)
      setOtp(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resend OTP.')
    } finally {
      setResending(false)
    }
  }

  const otpComplete = otp.every((d) => d !== '')

  // ── Success Screen shown after verification ──
  if (verified) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md z-10 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-primary rounded-2xl mb-6 shadow-lg shadow-primary/25">
            <Zap className="w-7 h-7 text-white" />
          </div>
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur-xl shadow-2xl">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-green-500/10 border border-green-500/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-400" />
              </div>
              <h2 className="text-white text-xl font-bold mb-2">
                Email Verified!
              </h2>
              <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                Your account is now active. Please log in with your credentials
                to continue.
              </p>
              <Button
                onClick={() => navigate('/login', { replace: true })}
                className="w-full bg-primary hover:bg-primary/90 text-white h-11 font-medium"
              >
                Go to Login
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      {/* Background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500 rounded-full blur-3xl opacity-10 animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500 rounded-full blur-3xl opacity-10 animate-pulse" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-primary rounded-2xl mb-4 shadow-lg shadow-primary/25">
            <Zap className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Smart Collab</h1>
          <p className="text-slate-400 text-sm mt-1">Email Verification</p>
        </div>

        <Card className="border-slate-700 bg-slate-800/50 backdrop-blur-xl shadow-2xl">
          <CardHeader className="pb-4 text-center">
            <div className="w-14 h-14 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Mail className="w-7 h-7 text-primary" />
            </div>
            <CardTitle className="text-xl text-white">
              Check your email
            </CardTitle>
            <CardDescription className="text-slate-400 mt-1">
              We sent a 6-digit code to
              <br />
              <span className="text-white font-medium">{email}</span>
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* 6-digit OTP Input */}
              <div
                className="flex items-center justify-center gap-3"
                onPaste={handlePaste}
              >
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    autoFocus={index === 0}
                    className={`w-12 h-14 text-center text-xl font-bold rounded-xl border-2 
                      bg-slate-900 text-white outline-none transition-all duration-200
                      ${digit ? 'border-primary shadow-lg shadow-primary/20' : 'border-slate-600'}
                      focus:border-primary focus:shadow-lg focus:shadow-primary/20`}
                  />
                ))}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={loading || !otpComplete}
                className="w-full bg-primary hover:bg-primary/90 text-white h-11 font-medium"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  'Verify Email'
                )}
              </Button>

              {/* Resend OTP */}
              <div className="text-center">
                {canResend ? (
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resending}
                    className="flex items-center gap-1.5 text-primary hover:text-primary/80 text-sm font-medium mx-auto transition-colors"
                  >
                    {resending ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    Resend OTP
                  </button>
                ) : (
                  <p className="text-slate-500 text-sm">
                    Resend code in{' '}
                    <span className="text-white font-medium">{countdown}s</span>
                  </p>
                )}
              </div>

              {/* Back to register */}
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="flex items-center gap-1.5 text-slate-500 hover:text-slate-300 text-sm mx-auto transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Register
              </button>
            </form>
          </CardContent>
        </Card>

        {/* Dev hint */}
        <p className="text-slate-600 text-xs text-center mt-4">
          Didn&apos;t receive the email? Check your spam folder.
        </p>
      </div>
    </div>
  )
}

export default OTPVerifyPage
