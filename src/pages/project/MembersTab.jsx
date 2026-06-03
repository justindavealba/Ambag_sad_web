import { UserMinus, Crown, ShieldCheck } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { logActivity } from '../../lib/activity'
import Card from '../../components/ui/Card.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import Badge from '../../components/ui/Badge.jsx'

export default function MembersTab({ project, members, tasks, isLeader, userId, reload }) {
  async function removeMember(m) {
    if (!confirm(`Remove ${m.profiles?.full_name} from this project?`)) return
    await supabase.from('project_members').delete().eq('id', m.id)
    await logActivity(project.id, userId, 'removed_member', { name: m.profiles?.full_name })
    reload()
  }

  return (
    <div>
      <div className="flex items-center gap-2 text-sm text-teal-dark bg-teal-soft/50 border border-teal/20 rounded-xl px-4 py-3 mb-5">
        <ShieldCheck size={18} />
        Share the join code with groupmates so they can join — no manual adding needed.
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {members.map((m) => {
          const assigned = tasks.filter((t) => t.assigned_to === m.user_id).length
          const done = tasks.filter((t) => t.assigned_to === m.user_id && t.status === 'done').length
          return (
            <Card key={m.id} className="p-4 flex items-center gap-3">
              <Avatar name={m.profiles?.full_name} color={m.profiles?.avatar_color} size={44} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium truncate">{m.profiles?.full_name}</p>
                  {m.role === 'leader' && <Badge color="amber"><Crown size={11} /> Leader</Badge>}
                  {m.user_id === userId && <Badge color="muted">You</Badge>}
                </div>
                <p className="text-sm text-muted">{done}/{assigned} tasks done</p>
              </div>
              {isLeader && m.user_id !== userId && m.role !== 'leader' && (
                <button onClick={() => removeMember(m)} className="text-muted hover:text-[#A93226] p-2 rounded-full hover:bg-paper transition" title="Remove member">
                  <UserMinus size={16} />
                </button>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}
