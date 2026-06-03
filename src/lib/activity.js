import { supabase } from './supabase'

// Append to the tamper-resistant activity trail.
export async function logActivity(projectId, actorId, action, detail = {}) {
  await supabase.from('activity_log').insert({
    project_id: projectId, actor_id: actorId, action, detail,
  })
}
