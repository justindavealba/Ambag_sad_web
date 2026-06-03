import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { AuthShell } from './Login.jsx'
import Button from '../components/ui/Button.jsx'
import { Input } from '../components/ui/Input.jsx'

export default function Signup() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setErr(''); setMsg(''); setBusy(true)
    const { data, error } = await signUp(email, password, name)
    setBusy(false)
    if (error) { setErr(error.message); return }
    if (data?.session) navigate('/')
    else setMsg('Account created! Check your email to confirm, then sign in.')
  }

  return (
    <AuthShell>
      <h2 className="font-display text-3xl font-700 mb-1">Create your account</h2>
      <p className="text-muted mb-6">Start tracking contributions in minutes.</p>
      <form onSubmit={submit} className="space-y-4">
        <Input label="Full name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Juan Dela Cruz" />
        <Input label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@school.edu" />
        <Input label="Password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" />
        {err && <p className="text-sm text-[#A93226]">{err}</p>}
        {msg && <p className="text-sm text-teal-dark">{msg}</p>}
        <Button type="submit" variant="amber" size="lg" className="w-full" disabled={busy}>
          {busy ? 'Creating…' : 'Create account'}
        </Button>
      </form>
      <p className="text-sm text-muted mt-6 text-center">
        Already have an account?{' '}
        <Link to="/login" className="text-teal-dark font-medium hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  )
}
