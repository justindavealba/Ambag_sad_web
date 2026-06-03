import { Link, useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Avatar from './ui/Avatar.jsx'
import Logo from './Logo.jsx'

export default function Navbar() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-paper/80 border-b border-line">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <Logo size={30} />
          <span className="font-display text-2xl font-700 tracking-tight">Ambag</span>
        </Link>
        <div className="flex items-center gap-3">
          {profile && (
            <span className="hidden sm:flex items-center gap-2 text-sm text-ink">
              <Avatar name={profile.full_name} color={profile.avatar_color} size={30} />
              <span className="font-medium">{profile.full_name}</span>
            </span>
          )}
          <button
            onClick={async () => { await signOut(); navigate('/login') }}
            className="text-muted hover:text-ink p-2 rounded-full hover:bg-clay transition"
            title="Sign out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  )
}
