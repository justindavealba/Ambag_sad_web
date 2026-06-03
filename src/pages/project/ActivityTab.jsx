import { formatDistanceToNow } from 'date-fns'
import { Activity as ActIcon } from 'lucide-react'
import Card from '../../components/ui/Card.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import EmptyState from '../../components/EmptyState.jsx'

const VERB = {
  created_project: 'created the project',
  joined_project: 'joined the project',
  created_task: 'added a task',
  completed_task: 'completed a task',
  moved_task: 'updated a task',
  deleted_task: 'deleted a task',
  removed_member: 'removed a member',
  submitted_evaluation: 'submitted a peer review',
  closed_project: 'closed the project',
}

export default function ActivityTab({ activity }) {
  if (!activity.length)
    return <Card className="p-2"><EmptyState icon={ActIcon} title="No activity yet" hint="Everything your group does — tasks created, completed, members joining — gets recorded here automatically." /></Card>

  return (
    <Card className="p-2 divide-y divide-line">
      {activity.map((a) => {
        const detail = a.detail || {}
        return (
          <div key={a.id} className="flex items-center gap-3 px-3 py-3">
            <Avatar name={a.profiles?.full_name || '?'} color={a.profiles?.avatar_color} size={32} />
            <p className="text-sm flex-1">
              <span className="font-medium">{a.profiles?.full_name || 'Someone'}</span>{' '}
              <span className="text-muted">{VERB[a.action] || a.action}</span>
              {detail.title && <span className="text-ink"> — "{detail.title}"</span>}
              {detail.name && <span className="text-ink"> — {detail.name}</span>}
            </p>
            <span className="text-xs text-muted whitespace-nowrap">
              {formatDistanceToNow(new Date(a.created_at), { addSuffix: true })}
            </span>
          </div>
        )
      })}
    </Card>
  )
}
