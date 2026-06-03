// ============================================================
//  Fair-scoring + fairness-flag logic (the heart of Ambag)
// ============================================================

export const CATEGORIES = ['research', 'writing', 'coding', 'design', 'admin', 'other']

export const CATEGORY_LABELS = {
  research: 'Research',
  writing: 'Writing',
  coding: 'Coding',
  design: 'Design',
  admin: 'Admin',
  other: 'Other',
}

export const CATEGORY_COLORS = {
  research: '#0E6B62',
  writing: '#E08A2B',
  coding: '#3A6EA5',
  design: '#B5536B',
  admin: '#7A7363',
  other: '#9AA07E',
}

// A done task is worth its weight; on-time done tasks get a small bonus.
function taskPoints(task) {
  if (task.status !== 'done') return 0
  let pts = task.weight || 1
  const onTime =
    !task.due_date ||
    (task.completed_at && new Date(task.completed_at) <= new Date(task.due_date + 'T23:59:59'))
  if (onTime) pts += 0.25 * (task.weight || 1)
  return pts
}

// Build per-member objective stats from the task list.
export function buildObjectiveStats(members, tasks) {
  const stats = {}
  members.forEach((m) => {
    stats[m.user_id] = {
      userId: m.user_id,
      name: m.profiles?.full_name || 'Member',
      color: m.profiles?.avatar_color || '#0E6B62',
      role: m.role,
      assigned: 0,
      done: 0,
      late: 0,
      points: 0,
      byCategory: {},
    }
  })

  tasks.forEach((t) => {
    if (!t.assigned_to || !stats[t.assigned_to]) return
    const s = stats[t.assigned_to]
    s.assigned += 1
    if (t.status === 'done') {
      s.done += 1
      s.points += taskPoints(t)
      const cat = t.category || 'other'
      s.byCategory[cat] = (s.byCategory[cat] || 0) + 1
      const late =
        t.due_date && t.completed_at &&
        new Date(t.completed_at) > new Date(t.due_date + 'T23:59:59')
      if (late) s.late += 1
    }
  })

  const totalPoints = Object.values(stats).reduce((a, s) => a + s.points, 0) || 1
  Object.values(stats).forEach((s) => {
    s.share = +((s.points / totalPoints) * 100).toFixed(1)
    s.completion = s.assigned ? Math.round((s.done / s.assigned) * 100) : 0
  })
  return stats
}

// Average peer ratings received by each member.
export function buildPeerStats(members, evaluations) {
  const peer = {}
  members.forEach((m) => {
    peer[m.user_id] = { received: [], avg: null, count: 0 }
  })
  evaluations.forEach((e) => {
    if (!peer[e.evaluatee_id]) return
    const mean = (e.effort + e.reliability + e.quality) / 3
    peer[e.evaluatee_id].received.push(mean)
  })
  Object.values(peer).forEach((p) => {
    p.count = p.received.length
    p.avg = p.count ? +(p.received.reduce((a, b) => a + b, 0) / p.count).toFixed(2) : null
  })
  return peer
}

// FINAL FAIR SCORE: objective work (weighted 70%) + peer eval (30%).
// Objective is weighted heavier so a freeloader can't hide behind nice ratings.
export function buildFinalScores(objective, peer) {
  const ids = Object.keys(objective)
  const maxShare = Math.max(...ids.map((id) => objective[id].share), 1)

  return ids
    .map((id) => {
      const o = objective[id]
      const p = peer[id] || { avg: null }
      const objScore = (o.share / maxShare) * 100        // 0..100 from work share
      const peerScore = p.avg != null ? (p.avg / 5) * 100 : objScore // fallback if no eval
      const final = +(objScore * 0.7 + peerScore * 0.3).toFixed(1)
      return {
        userId: id,
        name: o.name,
        color: o.color,
        role: o.role,
        share: o.share,
        completion: o.completion,
        done: o.done,
        assigned: o.assigned,
        late: o.late,
        peerAvg: p.avg,
        final,
      }
    })
    .sort((a, b) => b.final - a.final)
}

// Fairness flags — surface gaming / red-flags for the leader & prof.
export function detectFlags(members, objective, peer, evaluations) {
  const flags = []
  const memCount = members.length || 1
  const evenShare = 100 / memCount

  Object.values(objective).forEach((s) => {
    if (s.assigned === 0) {
      flags.push({ level: 'high', user: s.name, msg: 'Has no assigned tasks at all.' })
    } else if (s.share < evenShare * 0.4) {
      flags.push({ level: 'high', user: s.name, msg: `Contributed only ${s.share}% of total work (expected ~${evenShare.toFixed(0)}%).` })
    } else if (s.share > evenShare * 1.8) {
      flags.push({ level: 'info', user: s.name, msg: `Carrying a heavy load — ${s.share}% of total work.` })
    }
    if (s.assigned >= 3 && s.completion < 40) {
      flags.push({ level: 'mid', user: s.name, msg: `Low completion rate (${s.completion}% of assigned tasks done).` })
    }
  })

  // Detect a member rating everyone unusually low (possible self-serving)
  const byEvaluator = {}
  evaluations.forEach((e) => {
    const m = (e.effort + e.reliability + e.quality) / 3
    ;(byEvaluator[e.evaluator_id] ||= []).push(m)
  })
  Object.entries(byEvaluator).forEach(([uid, arr]) => {
    if (arr.length >= 2) {
      const avg = arr.reduce((a, b) => a + b, 0) / arr.length
      if (avg <= 2) {
        const name = members.find((m) => m.user_id === uid)?.profiles?.full_name || 'A member'
        flags.push({ level: 'mid', user: name, msg: 'Rated all teammates very low — review for bias.' })
      }
    }
  })

  return flags
}

export function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || '?'
}

export function fmtDate(d) {
  if (!d) return ''
  return new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}
