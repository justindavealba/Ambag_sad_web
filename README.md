# Ambag — Fair Group Contribution Tracker

> *"Si _______ wala jud nag-ambag."* — Not anymore.

**Ambag** ("contribution" in Filipino) is a web app that fairly tracks who actually did the work in a group project. It combines an **objective layer** (tasks + timestamps + an automatic activity trail) with a **subjective layer** (private peer reviews), then produces a **Fair Contribution Report** you can attach to your submission.

The key idea: most trackers rely on *only* peer ratings, which get gamed. Ambag weights **objective work 70%** and **peer review 30%**, so a freeloader can't hide behind nice ratings — and a hardworking member can't be unfairly downvoted.

---

## Tech stack

- **Frontend:** React 18 + Vite, Tailwind CSS, React Router, Recharts, lucide-react
- **Backend / DB / Auth:** Supabase (PostgreSQL + Row Level Security + Auth)
- **Architecture:** SPA client → Supabase (BaaS). RLS enforces that members only see their own projects.

---

## Setup (≈ 10 minutes)

### 1. Create a Supabase project
Go to [supabase.com](https://supabase.com), create a free project, and wait for it to provision.

### 2. Create the database
In the Supabase dashboard → **SQL Editor → New query**, paste the entire contents of
[`supabase/schema.sql`](supabase/schema.sql) and click **Run**. This creates all tables,
security policies, and helper functions.

### 3. Disable email confirmation (optional, for quick demos)
Supabase → **Authentication → Providers → Email** → turn off *"Confirm email"* so you can
sign in immediately during your defense demo. (Leave it on for real use.)

### 4. Configure environment variables
```bash
cp .env.example .env
```
Open `.env` and paste your values from **Supabase → Project Settings → API**:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

### 5. Install & run
```bash
npm install
npm run dev
```
Open the printed `localhost` URL. Sign up, create a project, and share the join code.

---

## How it works (for your defense)

**Objective scoring** (`src/lib/helpers.js`)
- Each completed task is worth its **difficulty weight** (×1 to ×5).
- On-time completion adds a **25% bonus** of the weight.
- A member's **contribution share** = their points ÷ total points.

**Final fair score**
```
final = 0.70 × (work share, normalized to the top contributor)
      + 0.30 × (average peer rating, scaled to 100)
```

**Fairness flags** automatically surface:
- Members with no tasks or very low contribution share
- Members carrying an unusually heavy load
- Low completion rates
- A reviewer rating *everyone* very low (possible bias)

**Tamper-resistance**
- The **activity log** auto-records task creation/completion, joins, and reviews with timestamps.
- **Row Level Security** ensures users can only read/write data for projects they belong to, and can only submit reviews as themselves.

---

## Project structure
```
ambag/
├─ supabase/schema.sql          # full DB schema + RLS + functions
├─ src/
│  ├─ lib/
│  │  ├─ supabase.js            # client + config guard
│  │  ├─ helpers.js             # scoring + fairness logic (pure functions)
│  │  └─ activity.js            # activity-trail logger
│  ├─ context/AuthContext.jsx   # auth state
│  ├─ components/               # layout, navbar, guards
│  │  └─ ui/                     # Button, Card, Input, Modal, Badge, Avatar…
│  └─ pages/
│     ├─ Login.jsx / Signup.jsx
│     ├─ Dashboard.jsx          # project list + create/join
│     ├─ ProjectView.jsx        # tab shell
│     └─ project/
│        ├─ TasksTab.jsx        # kanban + assignment
│        ├─ MembersTab.jsx
│        ├─ ActivityTab.jsx
│        ├─ InsightsTab.jsx     # contribution charts
│        ├─ EvaluationTab.jsx   # peer review
│        └─ ReportTab.jsx       # final fair report + flags
```

---

## Possible thesis extensions
- Real-time updates via Supabase subscriptions
- File-upload proof (Supabase Storage) instead of links
- Export the Fair Report as a styled PDF
- Instructor/admin role that oversees multiple groups
- Email reminders for overdue tasks (Supabase Edge Functions)
