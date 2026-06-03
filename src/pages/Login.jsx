import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Logo from '../components/Logo.jsx'
import Button from '../components/ui/Button.jsx'
import { Input } from '../components/ui/Input.jsx'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setErr(''); setBusy(true)
    const { error } = await signIn(email, password)
    setBusy(false)
    if (error) setErr(error.message)
    else navigate('/')
  }

  return (
    <AuthShell>
      <h2 className="font-display text-3xl font-700 mb-1">Welcome back</h2>
      <p className="text-muted mb-6">Sign in to see who's really pulling their weight.</p>
      <form onSubmit={submit} className="space-y-4">
        <Input label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@school.edu" />
        <Input label="Password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
        {err && <p className="text-sm text-[#A93226]">{err}</p>}
        <Button type="submit" variant="amber" size="lg" className="w-full" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
      <p className="text-sm text-muted mt-6 text-center">
        No account yet?{' '}
        <Link to="/signup" className="text-teal-dark font-medium hover:underline">Create one</Link>
      </p>
    </AuthShell>
  )
}

export function AuthShell({ children }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left: brand panel */}
      <div className="hidden lg:flex flex-col justify-between bg-ink text-paper p-12 relative overflow-hidden">
        <div className="flex items-center gap-3 relative z-10">
          <Logo size={40} />
          <span className="font-display text-3xl font-700">Ambag</span>
        </div>
        <div className="relative z-10 max-w-md">
          <p className="font-display text-4xl leading-tight font-500">
            "Si <span className="text-amber">_______</span> wala jud nag-ambag."
          </p>
          <p className="text-paper/70 mt-4 text-lg">
            Not anymore. Ambag keeps the receipts — tasks, timestamps, and fair peer reviews — so credit goes where it's earned.
          </p>
        </div>
        <p className="text-paper/40 text-sm relative z-10">Fair contribution tracking for group projects.</p>
        {/* decorative rings */}
        <div className="absolute -right-24 -bottom-24 h-96 w-96 rounded-full border border-paper/10" />
        <div className="absolute -right-12 -bottom-12 h-72 w-72 rounded-full border border-amber/20" />
      </div>
      {/* Right: form */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm animate-rise">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <Logo size={34} />
            <span className="font-display text-2xl font-700">Ambag</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
