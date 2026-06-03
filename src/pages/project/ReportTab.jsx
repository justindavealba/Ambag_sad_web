import { AlertTriangle, Info, Printer, Lock, Trophy } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { logActivity } from '../../lib/activity'
import Card from '../../components/ui/Card.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import Badge from '../../components/ui/Badge.jsx'
import Button from '../../components/ui/Button.jsx'
import {
  buildObjectiveStats, buildPeerStats, buildFinalScores, detectFlags,
} from '../../lib/helpers'

export default function ReportTab({ project, members, tasks, evaluations, isLeader, userId, reload }) {
  const objective = buildObjectiveStats(members, tasks)
  const peer = buildPeerStats(members, evaluations)
  const scores = buildFinalScores(objective, peer)
  const flags = detectFlags(members, objective, peer, evaluations)
  const doneCount = tasks.filter((t) => t.status === 'done').length

  async function toggleClose() {
    const next = project.status === 'active' ? 'closed' : 'active'
    await supabase.from('projects').update({ status: next }).eq('id', project.id)
    if (next === 'closed') await logActivity(project.id, userId, 'closed_project', {})
    reload()
  }

  const FLAG_STYLE = {
    high: { icon: AlertTriangle, color: 'red', label: 'Red flag' },
    mid: { icon: AlertTriangle, color: 'amber', label: 'Watch' },
    info: { icon: Info, color: 'teal', label: 'Note' },
  }

  return (
    <div className="space-y-5">
      {/* Header / actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
        <p className="text-sm text-muted max-w-md">
          Final score blends <span className="font-medium text-ink">objective work (70%)</span> with{' '}
          <span className="font-medium text-ink">peer review (30%)</span> — so a freeloader can't hide behind nice ratings.
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}><Printer size={15} /> Export / Print</Button>
          {isLeader && (
            <Button variant={project.status === 'active' ? 'primary' : 'ghost'} size="sm" onClick={toggleClose}>
              <Lock size={15} /> {project.status === 'active' ? 'Close project' : 'Reopen'}
            </Button>
          )}
        </div>
      </div>

      {doneCount === 0 ? (
        <Card className="p-8 text-center text-muted">No completed work yet — the fair report fills in as tasks get done and reviews come in.</Card>
      ) : (
        <>
          {/* Ranking */}
          <Card className="p-5">
            <h3 className="font-display text-2xl font-700 mb-4">Final Contribution Report</h3>
            <div className="space-y-3">
              {scores.map((s, i) => (
                <div key={s.userId} className={`flex items-center gap-4 p-3 rounded-xl ${i === 0 ? 'bg-amber-soft/50 border border-amber/30' : 'bg-paper border border-line'}`}>
                  <span className="w-7 text-center font-display text-xl font-700 text-muted">{i + 1}</span>
                  <Avatar name={s.name} color={s.color} size={42} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium truncate">{s.name}</p>
                      {i === 0 && <Trophy size={15} className="text-amber-dark" />}
                      {s.role === 'leader' && <Badge color="amber">Leader</Badge>}
                    </div>
                    <p className="text-xs text-muted tabular">
                      {s.share}% of work · {s.done}/{s.assigned} tasks{s.late ? ` · ${s.late} late` : ''}
                      {s.peerAvg != null ? ` · peer ${s.peerAvg}/5` : ' · no peer reviews'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-2xl font-700 tabular">{s.final}</p>
                    <p className="text-[10px] uppercase tracking-wide text-muted">score</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Fairness flags */}
          <Card className="p-5">
            <h3 className="font-display text-xl font-600 mb-3">Fairness flags</h3>
            {flags.length === 0 ? (
              <p className="text-sm text-muted">No issues detected — contribution looks balanced. 🎉</p>
            ) : (
              <div className="space-y-2">
                {flags.map((f, i) => {
                  const st = FLAG_STYLE[f.level]
                  const Icon = st.icon
                  return (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-paper border border-line">
                      <Icon size={18} className={f.level === 'high' ? 'text-[#A93226]' : f.level === 'mid' ? 'text-amber-dark' : 'text-teal'} />
                      <p className="text-sm flex-1"><span className="font-medium">{f.user}</span> — {f.msg}</p>
                      <Badge color={st.color}>{st.label}</Badge>
                    </div>
                  )
                })}
              </div>
            )}
          </Card>

          <p className="text-xs text-muted print:hidden">
            Tip: "Export / Print" gives you a clean PDF (via your browser's Save as PDF) to attach to your group submission.
          </p>
        </>
      )}
    </div>
  )
}
