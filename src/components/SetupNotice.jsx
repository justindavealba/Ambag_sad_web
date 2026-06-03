import Logo from './Logo.jsx'

export default function SetupNotice() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-lg w-full bg-clay border border-line rounded-xl2 shadow-card p-8">
        <div className="flex items-center gap-3 mb-4">
          <Logo size={40} />
          <h1 className="font-display text-3xl font-700">Ambag</h1>
        </div>
        <p className="text-ink mb-4">
          Almost there! Connect your Supabase project to start.
        </p>
        <ol className="text-sm text-ink/90 space-y-2 list-decimal list-inside mb-5">
          <li>Create a free project at <span className="font-medium">supabase.com</span></li>
          <li>Run <code className="bg-paper px-1.5 py-0.5 rounded border border-line">supabase/schema.sql</code> in the SQL Editor</li>
          <li>Copy <code className="bg-paper px-1.5 py-0.5 rounded border border-line">.env.example</code> → <code className="bg-paper px-1.5 py-0.5 rounded border border-line">.env</code></li>
          <li>Paste your Project URL + anon key, then restart <code className="bg-paper px-1.5 py-0.5 rounded border border-line">npm run dev</code></li>
        </ol>
        <p className="text-xs text-muted">Full steps are in the README.</p>
      </div>
    </div>
  )
}
