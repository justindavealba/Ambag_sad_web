import { BarChart, Bar, XAxis, YAxis, Cell, ResponsiveContainer, Tooltip, PieChart, Pie } from 'recharts'
import { TrendingUp } from 'lucide-react'
import Card from '../../components/ui/Card.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import EmptyState from '../../components/EmptyState.jsx'
import { buildObjectiveStats, CATEGORY_LABELS, CATEGORY_COLORS } from '../../lib/helpers'

export default function InsightsTab({ members, tasks }) {
  const stats = buildObjectiveStats(members, tasks)
  const rows = Object.values(stats).sort((a, b) => b.share - a.share)
  const doneTasks = tasks.filter((t) => t.status === 'done')

  if (doneTasks.length === 0)
    return <Card className="p-2"><EmptyState icon={TrendingUp} title="No completed tasks yet" hint="Once your group starts finishing tasks, the contribution breakdown shows up here in real time." /></Card>

  // category pie
  const catData = Object.entries(
    doneTasks.reduce((acc, t) => { acc[t.category] = (acc[t.category] || 0) + 1; return acc }, {})
  ).map(([k, v]) => ({ name: CATEGORY_LABELS[k], value: v, color: CATEGORY_COLORS[k] }))

  const shareData = rows.map((r) => ({ name: r.name.split(' ')[0], share: r.share, color: r.color }))

  return (
    <div className="space-y-5">
      {/* Contribution share */}
      <Card className="p-5">
        <h3 className="font-display text-xl font-600 mb-1">Contribution share</h3>
        <p className="text-sm text-muted mb-4">Based on completed tasks, weighted by difficulty + on-time bonus.</p>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={shareData} layout="vertical" margin={{ left: 10, right: 30 }}>
              <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} stroke="#7A7363" fontSize={12} />
              <YAxis type="category" dataKey="name" width={70} stroke="#7A7363" fontSize={13} />
              <Tooltip formatter={(v) => [`${v}%`, 'Share']} contentStyle={{ borderRadius: 12, border: '1px solid #D9CFBD', background: '#F4EFE6' }} />
              <Bar dataKey="share" radius={[0, 8, 8, 0]} barSize={26}>
                {shareData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid md:grid-cols-2 gap-5">
        {/* Per-member stat cards */}
        <Card className="p-5">
          <h3 className="font-display text-xl font-600 mb-4">By member</h3>
          <div className="space-y-3">
            {rows.map((r) => (
              <div key={r.userId} className="flex items-center gap-3">
                <Avatar name={r.name} color={r.color} size={36} />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium truncate">{r.name.split(' ')[0]}</span>
                    <span className="text-muted tabular">{r.share}% · {r.done}/{r.assigned} done{r.late ? ` · ${r.late} late` : ''}</span>
                  </div>
                  <div className="h-2 mt-1 rounded-full bg-paper overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${r.share}%`, background: r.color }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Category breakdown */}
        <Card className="p-5">
          <h3 className="font-display text-xl font-600 mb-2">Work by category</h3>
          <div className="h-52 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={catData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={2}>
                  {catData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #D9CFBD', background: '#F4EFE6' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-2 justify-center mt-2">
            {catData.map((d) => (
              <span key={d.name} className="flex items-center gap-1.5 text-xs text-muted">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} /> {d.name} ({d.value})
              </span>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
