import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Copy, Check, ListChecks, Users, Activity, BarChart3, Star, FileCheck } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import Spinner from '../components/Spinner.jsx'
import Badge from '../components/ui/Badge.jsx'
import TasksTab from './project/TasksTab.jsx'
import MembersTab from './project/MembersTab.jsx'
import ActivityTab from './project/ActivityTab.jsx'
import InsightsTab from './project/InsightsTab.jsx'
import EvaluationTab from './project/EvaluationTab.jsx'
import ReportTab from './project/ReportTab.jsx'

const TABS = [
  { key: 'tasks', label: 'Tasks', icon: ListChecks },
  { key: 'members', label: 'Members', icon: Users },
  { key: 'activity', label: 'Activity', icon: Activity },
  { key: 'insights', label: 'Insights', icon: BarChart3 },
  { key: 'evaluation', label: 'Peer Review', icon: Star },
  { key: 'report', label: 'Fair Report', icon: FileCheck },
]

export default function ProjectView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [tab, setTab] = useState('tasks')
  const [loading, setLoading] = useState(true)
  const [project, setProject] = useState(null)
  const [members, setMembers] = useState([])
  const [tasks, setTasks] = useState([])
  const [activity, setActivity] = useState([])
  const [evaluations, setEvaluations] = useState([])
  const [copied, setCopied] = useState(false)

  const load = useCallback(async () => {
    const [{ data: proj }, { data: mem }, { data: tsk }, { data: act }, { data: evals }] =
      await Promise.all([
        supabase.from('projects').select('*').eq('id', id).single(),
        supabase.from('project_members').select('*, profiles(*)').eq('project_id', id),
        supabase.from('tasks').select('*').eq('project_id', id).order('created_at', { ascending: false }),
        supabase.from('activity_log').select('*, profiles(full_name, avatar_color)').eq('project_id', id).order('created_at', { ascending: false }).limit(80),
        supabase.from('evaluations').select('*').eq('project_id', id),
      ])
    setProject(proj)
    setMembers(mem || [])
    setTasks(tsk || [])
    setActivity(act || [])
    setEvaluations(evals || [])
    setLoading(false)
  }, [id])

  useEffect(() => { load() }, [load])

  if (loading) return <Spinner label="Opening project…" />
  if (!project) return (
    <div className="text-center py-16">
      <p className="font-display text-2xl">Project not found</p>
      <button onClick={() => navigate('/')} className="text-teal-dark mt-2 hover:underline">Back to dashboard</button>
    </div>
  )

  const isLeader = project.owner_id === user.id
  const ctx = { project, members, tasks, activity, evaluations, isLeader, reload: load, userId: user.id }

  function copyCode() {
    navigator.clipboard?.writeText(project.join_code)
    setCopied(true); setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div>
      <button onClick={() => navigate('/')} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink mb-4 transition">
        <ArrowLeft size={16} /> All projects
      </button>

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-display text-3xl sm:text-4xl font-700 tracking-tight">{project.name}</h1>
            <Badge color={project.status === 'active' ? 'green' : 'muted'}>
              {project.status === 'active' ? 'Active' : 'Closed'}
            </Badge>
          </div>
          {project.subject && <p className="text-muted mt-1">{project.subject}</p>}
        </div>
        <button
          onClick={copyCode}
          className="inline-flex items-center gap-2 bg-clay border border-line rounded-full pl-4 pr-3 py-2 shadow-card hover:shadow-lift transition group self-start"
          title="Copy join code"
        >
          <span className="text-xs text-muted">Join code</span>
          <span className="font-medium tracking-widest tabular">{project.join_code}</span>
          {copied ? <Check size={16} className="text-teal" /> : <Copy size={16} className="text-muted group-hover:text-ink" />}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-line mb-6 -mx-1 px-1">
        {TABS.map((t) => {
          const Icon = t.icon
          const active = tab === t.key
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`relative flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition ${active ? 'text-ink' : 'text-muted hover:text-ink'}`}
            >
              <Icon size={16} /> {t.label}
              {active && <span className="absolute left-2 right-2 -bottom-px h-0.5 bg-amber rounded-full" />}
            </button>
          )
        })}
      </div>

      <div className="animate-rise">
        {tab === 'tasks' && <TasksTab {...ctx} />}
        {tab === 'members' && <MembersTab {...ctx} />}
        {tab === 'activity' && <ActivityTab {...ctx} />}
        {tab === 'insights' && <InsightsTab {...ctx} />}
        {tab === 'evaluation' && <EvaluationTab {...ctx} />}
        {tab === 'report' && <ReportTab {...ctx} />}
      </div>
    </div>
  )
}
