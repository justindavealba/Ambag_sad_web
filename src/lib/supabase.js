import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY

// Helps catch the #1 setup mistake (missing .env) with a clear message.
export const isConfigured = Boolean(url && anon && !url.includes('YOUR-PROJECT'))

export const supabase = isConfigured
  ? createClient(url, anon)
  : null
