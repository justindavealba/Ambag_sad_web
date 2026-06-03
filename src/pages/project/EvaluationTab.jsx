import { useState } from 'react'
import { Star, Check } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { logActivity } from '../../lib/activity'
import Card from '../../components/ui/Card.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import Button from '../../components/ui/Button.jsx'
import Badge from '../../components/ui/Badge.jsx'
import { Textarea } from '../../components/ui/Input.jsx'

const CRITERIA = [
  { key: 'effort', label: 'Effort', hint: 'How much work did they put in?' },
  { key: 'reliability', label: 'Reliability', hint: 'Did they deliver on time, as promised?' },
  { key: 'quality', label: 'Quality', hint: 'How good was their output?' },
]

export default function EvaluationTab({ project, members, evaluations, userId, reload }) {
  const others = members.filter((m) => m.user_id !== userId)
  const mine = Object.fromEntries(
    evaluations.filter((e) => e.evaluator_id === userId).map((e) => [e.evaluatee_id, e])
  )

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 text-sm text-amber-dark bg-amber-soft/60 border border-amber/30 rounded-xl px-4 py-3">
        <Star size={18} />
        Reviews stay private from your teammates. They feed 30% of the final fair score — task receipts make up the other 70%.
      </div>

      {others.length === 0 ? (
        <Card className="p-8 text-center text-muted">You're the only member so far — invite teammates to enable peer review.</Card>
      ) : (
        others.map((m) => (
          <EvalCard key={m.user_id} member={m} existing={mine[m.user_id]} project={project} userId={userId} reload={reload} />
        ))
      )}
    </div>
  )
}

function EvalCard({ member, existing, project, userId, reload }) {
  const [scores, setScores] = useState({
    effort: existing?.effort || 0,
    reliability: existing?.reliability || 0,
    quality: existing?.quality || 0,
  })
  const [comment, setComment] = useState(existing?.comment || '')
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)

  const complete = scores.effort && scores.reliability && scores.quality

  async function save() {
    if (!complete) return
    setBusy(true)
    const payload = {
      project_id: project.id, evaluator_id: userId, evaluatee_id: member.user_id,
      ...scores, comment: comment.trim() || null,
    }
    const { error } = await supabase
      .from('evaluations')
      .upsert(payload, { onConflict: 'project_id,evaluator_id,evaluatee_id' })
    if (!error && !existing) await logActivity(project.id, userId, 'submitted_evaluation', {})
    setBusy(false)
    if (!error) { setSaved(true); setTimeout(() => setSaved(false), 1500); reload() }
  }

  return (
    <Card className="p-5">
      <div className="flex items-center gap-3 mb-4">
        <Avatar name={member.profiles?.full_name} color={member.profiles?.avatar_color} size={40} />
        <p className="font-medium flex-1">{member.profiles?.full_name}</p>
        {existing && <Badge color="green"><Check size={12} /> Reviewed</Badge>}
      </div>

      <div className="space-y-4">
        {CRITERIA.map((c) => (
          <div key={c.key} className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">{c.label}</p>
              <p className="text-xs text-muted">{c.hint}</p>
            </div>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onClick={() => setScores((s) => ({ ...s, [c.key]: n }))}
                  className="p-0.5 transition hover:scale-110"
                  title={`${n}/5`}
                >
                  <Star size={22} className={n <= scores[c.key] ? 'fill-amber text-amber' : 'text-line'} />
                </button>
              ))}
            </div>
          </div>
        ))}
        <Textarea label="Private note (optional)" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Anything the leader should know…" />
        <Button variant="teal" className="w-full" onClick={save} disabled={busy || !complete}>
          {saved ? 'Saved ✓' : busy ? 'Saving…' : existing ? 'Update review' : 'Submit review'}
        </Button>
      </div>
    </Card>
  )
}
