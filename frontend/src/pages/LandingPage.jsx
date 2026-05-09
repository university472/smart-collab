import { useNavigate } from 'react-router-dom'
import {
  Zap,
  Users,
  FolderKanban,
  CheckSquare,
  ArrowRight,
  Star,
  Shield,
  Bell,
  ChevronRight
} from 'lucide-react'
import { Button } from '@/components/ui/button'

const Feature = ({ icon: Icon, title, desc, color }) => (
  <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 hover:border-primary/40 transition-all duration-300 group">
    <div
      className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${color}`}
    >
      <Icon className="w-6 h-6 text-white" />
    </div>
    <h3 className="text-white font-semibold text-base mb-2">{title}</h3>
    <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
  </div>
)

const Stat = ({ value, label }) => (
  <div className="text-center">
    <p className="text-3xl font-bold text-white">{value}</p>
    <p className="text-slate-400 text-sm mt-1">{label}</p>
  </div>
)

const LandingPage = () => {
  const navigate = useNavigate()

  const isLoggedIn = !!localStorage.getItem('token')

  const handleGetStarted = () => {
    if (isLoggedIn) {
      navigate('/dashboard')
    } else {
      navigate('/register')
    }
  }

  const handleLogin = () => {
    if (isLoggedIn) {
      navigate('/dashboard')
    } else {
      navigate('/login')
    }
  }

  const features = [
    {
      icon: Users,
      title: 'Team Collaboration',
      desc: 'Create teams, invite members with a unique code, and work together seamlessly in real time.',
      color: 'bg-purple-500'
    },
    {
      icon: FolderKanban,
      title: 'Project Management',
      desc: 'Organize your work into projects, track progress, and keep everything structured.',
      color: 'bg-blue-500'
    },
    {
      icon: CheckSquare,
      title: 'Task Tracking',
      desc: 'Create tasks, assign them to members, set priorities, and move them across a Kanban board.',
      color: 'bg-green-500'
    },
    {
      icon: Bell,
      title: 'Smart Notifications',
      desc: 'Stay updated with real-time notifications whenever something important happens.',
      color: 'bg-orange-500'
    },
    {
      icon: Shield,
      title: 'Secure & Reliable',
      desc: 'JWT-based authentication keeps your data safe. Role-based access for full control.',
      color: 'bg-red-500'
    },
    {
      icon: Star,
      title: 'Easy to Use',
      desc: 'Clean, modern interface designed for productivity. Get started in seconds.',
      color: 'bg-yellow-500'
    }
  ]

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* ── Navbar ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-bold text-lg">Smart Collab</span>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              onClick={handleLogin}
              className="text-slate-300 hover:text-white hover:bg-slate-800"
            >
              {isLoggedIn ? 'Dashboard' : 'Login'}
            </Button>
            <Button
              onClick={handleGetStarted}
              className="bg-primary hover:bg-primary/90 text-white"
            >
              {isLoggedIn ? 'Go to Dashboard' : 'Get Started'}
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      </nav>

      {/* ── Hero Section ── */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-purple-600 rounded-full blur-3xl opacity-10 animate-pulse" />
          <div className="absolute top-40 right-1/4 w-96 h-96 bg-blue-600 rounded-full blur-3xl opacity-10 animate-pulse delay-1000" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/30 rounded-full px-4 py-1.5 mb-6">
            <Zap className="w-3.5 h-3.5 text-primary" />
            <span className="text-primary text-sm font-medium">
              Smart Collaboration Platform
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            Collaborate Smarter,
            {/* ✅ FIX: bg-gradient-to-r → bg-linear-to-r */}
            <span className="bg-linear-to-r from-primary via-purple-400 to-blue-400 bg-clip-text text-transparent">
              {' '}
              Deliver Faster
            </span>
          </h1>

          <p className="text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Manage teams, projects, and tasks all in one place. Built for
            developers, designers, and teams that ship fast.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              onClick={handleGetStarted}
              size="lg"
              className="bg-primary hover:bg-primary/90 text-white px-8 h-12 text-base font-medium w-full sm:w-auto"
            >
              {isLoggedIn ? 'Go to Dashboard' : 'Start for Free'}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            {!isLoggedIn && (
              <Button
                onClick={handleLogin}
                variant="outline"
                size="lg"
                className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 bg-transparent px-8 h-12 text-base w-full sm:w-auto"
              >
                Sign In
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="py-12 px-4 sm:px-6 border-y border-slate-800 bg-slate-900/30">
        <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-8">
          <Stat value="100%" label="Free to Use" />
          <Stat value="Real-time" label="Notifications" />
          <Stat value="Kanban" label="Task Board" />
          <Stat value="Secure" label="JWT Auth" />
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Everything your team needs
            </h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">
              All the tools to manage your work, in one clean and powerful
              platform.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => (
              <Feature key={f.title} {...f} />
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="py-20 px-4 sm:px-6 bg-slate-900/30 border-y border-slate-800">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-white mb-4">
              Get started in 3 steps
            </h2>
            <p className="text-slate-400">Simple setup, powerful results.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Create Account',
                desc: 'Sign up free in seconds. No credit card needed.'
              },
              {
                step: '02',
                title: 'Create or Join Team',
                desc: 'Start a new team or join one with an invite code.'
              },
              {
                step: '03',
                title: 'Manage & Collaborate',
                desc: 'Create projects, assign tasks, and ship together.'
              }
            ].map(({ step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="w-14 h-14 bg-primary/20 border border-primary/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold text-lg">{step}</span>
                </div>
                <h3 className="text-white font-semibold mb-2">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto text-center">
          {/* ✅ FIX: bg-gradient-to-r → bg-linear-to-r */}
          <div className="bg-linear-to-r from-primary/20 via-purple-500/20 to-blue-500/20 border border-primary/30 rounded-3xl p-10">
            <h2 className="text-3xl font-bold text-white mb-4">
              Ready to boost your productivity?
            </h2>
            {/* ✅ FIX: team's apostrophe escaped as &apos; */}
            <p className="text-slate-400 mb-8 text-lg">
              Join Smart Collab today and take your team&apos;s workflow to the
              next level.
            </p>
            <Button
              onClick={handleGetStarted}
              size="lg"
              className="bg-primary hover:bg-primary/90 text-white px-10 h-12 text-base font-medium"
            >
              {isLoggedIn ? 'Go to Dashboard' : 'Get Started Free'}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-800 py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary rounded-md flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-slate-400 text-sm">
              Smart Collab &copy; 2026
            </span>
          </div>
          <div className="flex items-center gap-6">
            <button
              onClick={handleLogin}
              className="text-slate-400 hover:text-white text-sm transition-colors"
            >
              {isLoggedIn ? 'Dashboard' : 'Login'}
            </button>
            <button
              onClick={handleGetStarted}
              className="text-slate-400 hover:text-white text-sm transition-colors"
            >
              {isLoggedIn ? 'Dashboard' : 'Register'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
