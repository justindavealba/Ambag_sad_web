import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Users, LogIn, FolderOpen, ArrowRight } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import Card from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'
import Badge from '../components/ui/Badge.jsx'
import Modal from '../components/ui/Modal.jsx'
import Spinner from '../components/Spinner.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { Input, Textarea } from '../components/ui/Input.jsx'

export default function Dashboard() {
  const { user, profile } = useAuth()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [showJoin, setShowJoin] = useState(false)

  async function load() {
    setLoading(true)
    // projects where I'm a member, with member count
    const { data: memberships } = await supabase
      .from('project_members')
      .select('role, projects(*, project_members(count))')
      .eq('user_id', user.id)
    const rows = (memberships || [])
      .filter((m) => m.projects)
      .map((m) => ({
        ...m.projects,
        myRole: m.role,
        memberCount: m.projects.project_members?.[0]?.count ?? 1,
      }))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    setProjects(rows)
    setLoading(false)
  }

  useEffect(() => { if (user) load() }, [user])

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-muted">Kumusta, {profile?.full_name?.split(' ')[0] || 'there'} 👋</p>
          <h1 className="font-display text-4xl font-700 tracking-tight">Your projects</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowJoin(true)}><LogIn size={16} /> Join</Button>
          <Button variant="amber" onClick={() => setShowCreate(true)}><Plus size={16} /> New project</Button>
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading projects…" />
      ) : projects.length === 0 ? (
        <Card className="p-2">
          <EmptyState
            icon={FolderOpen}
            title="No projects yet"
            hint="Create a project for your group, or join an existing one with a code from your leader."
            action={
              <div className="flex gap-2">
                <Button variant="amber" onClick={() => setShowCreate(true)}><Plus size={16} /> Create</Button>
                <Button variant="outline" onClick={() => setShowJoin(true)}><LogIn size={16} /> Join</Button>
              </div>
            }
          />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {projects.map((p, i) => (
            <Link key={p.id} to={`/project/${p.id}`} className="group animate-rise" style={{ animationDelay: `${i * 40}ms` }}>
              <Card className="p-5 h-full hover:shadow-lift hover:-translate-y-0.5 transition-all">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-600 leading-tight">{p.name}</h3>
                    {p.subject && <p className="text-sm text-muted mt-0.5">{p.subject}</p>}
                  </div>
                  <Badge color={p.status === 'active' ? 'green' : 'muted'}>
                    {p.status === 'active' ? 'Active' : 'Closed'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between mt-5 pt-4 border-t border-line">
                  <span className="flex items-center gap-3 text-sm text-muted">
                    <span className="flex items-center gap-1"><Users size={15} /> {p.memberCount}</span>
                    {p.myRole === 'leader' && <Badge color="amber">Leader</Badge>}
                  </span>
                  <span className="text-ink/40 group-hover:text-amber group-hover:translate-x-1 transition-all"><ArrowRight size={18} /></span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <CreateModal open={showCreate} onClose={() => setShowCreate(false)} onDone={load} />
      <JoinModal open={showJoin} onClose={() => setShowJoin(false)} onDone={load} />
    </div>
  )
}

function CreateModal({ open, onClose, onDone }) {
  const [name, setName] = useState('')
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  async function create() {
    if (!name.trim()) return
    setBusy(true); setErr('')
    const { error } = await supabase.rpc('create_project', {
      p_name: name.trim(), p_subject: subject.trim() || null, p_description: description.trim() || null,
    })
    setBusy(false)
    if (error) { setErr(error.message); return }
    setName(''); setSubject(''); setDescription('')
    onClose(); onDone()
  }

  return (
    <Modal open={open} onClose={onClose} title="New project">
      <div className="space-y-4">
        <Input label="Project name" value={name} onChange={(e) => setName(e.target.value)} placeholder="EaseBarangay Capstone" />
        <Input label="Subject / course (optional)" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Capstone 1 — IT3A" />
        <Textarea label="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What's this project about?" />
        {err && <p className="text-sm text-[#A93226]">{err}</p>}
        <Button variant="amber" className="w-full" onClick={create} disabled={busy || !name.trim()}>
          {busy ? 'Creating…' : 'Create project'}
        </Button>
      </div>
    </Modal>
  )
}

function JoinModal({ open, onClose, onDone }) {
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  async function join() {
    if (!code.trim()) return
    setBusy(true); setErr('')
    const { error } = await supabase.rpc('join_project', { p_code: code.trim() })
    setBusy(false)
    if (error) { setErr('Invalid join code. Double-check with your leader.'); return }
    setCode(''); onClose(); onDone()
  }

  return (
    <Modal open={open} onClose={onClose} title="Join a project">
      <div className="space-y-4">
        <Input label="Join code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="AMB-7K3Q" className="tracking-widest font-medium" />
        {err && <p className="text-sm text-[#A93226]">{err}</p>}
        <Button variant="teal" className="w-full" onClick={join} disabled={busy || !code.trim()}>
          {busy ? 'Joining…' : 'Join project'}
        </Button>
      </div>
    </Modal>
  )
}
