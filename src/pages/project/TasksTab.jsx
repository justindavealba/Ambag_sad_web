import { useState } from 'react'
import { Plus, Trash2, CheckCircle2, Circle, Clock, Link2, CalendarDays } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { logActivity } from '../../lib/activity'
import { CATEGORIES, CATEGORY_LABELS, CATEGORY_COLORS, fmtDate } from '../../lib/helpers'
import Card from '../../components/ui/Card.jsx'
import Button from '../../components/ui/Button.jsx'
import Badge from '../../components/ui/Badge.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import Modal from '../../components/ui/Modal.jsx'
import EmptyState from '../../components/EmptyState.jsx'
import { Input, Textarea, Select } from '../../components/ui/Input.jsx'

const STATUS_FLOW = { todo: 'in_progress', in_progress: 'done', done: 'todo' }
const COLUMNS = [
  { key: 'todo', label: 'To do', icon: Circle },
  { key: 'in_progress', label: 'In progress', icon: Clock },
  { key: 'done', label: 'Done', icon: CheckCircle2 },
]

export default function TasksTab({ project, members, tasks, userId, reload }) {
  const [showAdd, setShowAdd] = useState(false)
  const memberById = Object.fromEntries(members.map((m) => [m.user_id, m.profiles]))

  async function advance(task) {
    const next = STATUS_FLOW[task.status]
    const patch = { status: next, completed_at: next === 'done' ? new Date().toISOString() : null }
    await supabase.from('tasks').update(patch).eq('id', task.id)
    await logActivity(project.id, userId, next === 'done' ? 'completed_task' : 'moved_task',
      { title: task.title, status: next })
    reload()
  }

  async function remove(task) {
    await supabase.from('tasks').delete().eq('id', task.id)
    await logActivity(project.id, userId, 'deleted_task', { title: task.title })
    reload()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-muted text-sm">{tasks.length} task{tasks.length !== 1 && 's'} · {tasks.filter(t => t.status === 'done').length} done</p>
        <Button variant="amber" size="sm" onClick={() => setShowAdd(true)}><Plus size={16} /> Add task</Button>
      </div>

      {tasks.length === 0 ? (
        <Card className="p-2"><EmptyState icon={CheckCircle2} title="No tasks yet" hint="Break the project into tasks and assign them. Every completed task becomes part of the contribution record." action={<Button variant="amber" onClick={() => setShowAdd(true)}><Plus size={16} /> Add the first task</Button>} /></Card>
      ) : (
        <div className="grid md:grid-cols-3 gap-4">
          {COLUMNS.map((col) => {
            const items = tasks.filter((t) => t.status === col.key)
            const Icon = col.icon
            return (
              <div key={col.key}>
                <div className="flex items-center gap-2 mb-3 text-sm font-medium text-muted">
                  <Icon size={16} /> {col.label}
                  <span className="ml-auto text-xs bg-clay border border-line rounded-full px-2 py-0.5">{items.length}</span>
                </div>
                <div className="space-y-3">
                  {items.map((t) => (
                    <Card key={t.id} className="p-4 group">
                      <div className="flex items-start justify-between gap-2">
                        <p className={`font-medium leading-snug ${t.status === 'done' ? 'line-through text-muted' : ''}`}>{t.title}</p>
                        <button onClick={() => remove(t)} className="opacity-0 group-hover:opacity-100 text-muted hover:text-[#A93226] transition shrink-0"><Trash2 size={15} /></button>
                      </div>
                      {t.description && <p className="text-sm text-muted mt-1">{t.description}</p>}

                      <div className="flex flex-wrap items-center gap-1.5 mt-3">
                        <Badge className="!gap-1" color="muted">
                          <span className="h-2 w-2 rounded-full" style={{ background: CATEGORY_COLORS[t.category] }} />
                          {CATEGORY_LABELS[t.category]}
                        </Badge>
                        <Badge color="amber" title="Difficulty weight">×{t.weight}</Badge>
                        {t.due_date && <Badge color="muted"><CalendarDays size={12} /> {fmtDate(t.due_date)}</Badge>}
                        {t.proof_url && (
                          <a href={t.proof_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-teal-dark hover:underline">
                            <Link2 size={12} /> proof
                          </a>
                        )}
                      </div>

                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-line">
                        {t.assigned_to && memberById[t.assigned_to] ? (
                          <span className="flex items-center gap-1.5 text-xs text-muted">
                            <Avatar name={memberById[t.assigned_to].full_name} color={memberById[t.assigned_to].avatar_color} size={22} />
                            {memberById[t.assigned_to].full_name.split(' ')[0]}
                          </span>
                        ) : <span className="text-xs text-muted italic">Unassigned</span>}
                        <Button size="sm" variant={t.status === 'done' ? 'ghost' : 'outline'} onClick={() => advance(t)}>
                          {t.status === 'todo' ? 'Start' : t.status === 'in_progress' ? 'Mark done' : 'Reopen'}
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <AddTaskModal open={showAdd} onClose={() => setShowAdd(false)} members={members} project={project} userId={userId} onDone={reload} />
    </div>
  )
}

function AddTaskModal({ open, onClose, members, project, userId, onDone }) {
  const [form, setForm] = useState({ title: '', description: '', category: 'writing', assigned_to: userId, weight: 1, due_date: '', proof_url: '' })
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function add() {
    if (!form.title.trim()) return
    setBusy(true)
    const { error } = await supabase.from('tasks').insert({
      project_id: project.id,
      title: form.title.trim(),
      description: form.description.trim() || null,
      category: form.category,
      assigned_to: form.assigned_to || null,
      created_by: userId,
      weight: Number(form.weight),
      due_date: form.due_date || null,
      proof_url: form.proof_url.trim() || null,
    })
    if (!error) await logActivity(project.id, userId, 'created_task', { title: form.title.trim() })
    setBusy(false)
    if (!error) { setForm({ title: '', description: '', category: 'writing', assigned_to: userId, weight: 1, due_date: '', proof_url: '' }); onClose(); onDone() }
  }

  return (
    <Modal open={open} onClose={onClose} title="Add task" maxW="max-w-lg">
      <div className="space-y-4">
        <Input label="Task title" value={form.title} onChange={set('title')} placeholder="Write Chapter 3 — Methodology" />
        <Textarea label="Description (optional)" value={form.description} onChange={set('description')} />
        <div className="grid grid-cols-2 gap-3">
          <Select label="Category" value={form.category} onChange={set('category')}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
          </Select>
          <Select label="Assign to" value={form.assigned_to} onChange={set('assigned_to')}>
            <option value="">Unassigned</option>
            {members.map((m) => <option key={m.user_id} value={m.user_id}>{m.profiles?.full_name}</option>)}
          </Select>
          <Select label="Difficulty weight" value={form.weight} onChange={set('weight')}>
            {[1, 2, 3, 4, 5].map((w) => <option key={w} value={w}>×{w} {w === 1 ? '(easy)' : w === 5 ? '(hard)' : ''}</option>)}
          </Select>
          <Input label="Due date (optional)" type="date" value={form.due_date} onChange={set('due_date')} />
        </div>
        <Input label="Proof link (optional)" value={form.proof_url} onChange={set('proof_url')} placeholder="Google Doc / GitHub commit / Figma…" />
        <Button variant="amber" className="w-full" onClick={add} disabled={busy || !form.title.trim()}>{busy ? 'Adding…' : 'Add task'}</Button>
      </div>
    </Modal>
  )
}
