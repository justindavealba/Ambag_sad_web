-- ============================================================
--  AMBAG — Database schema for Supabase (PostgreSQL)
--  Run this in: Supabase Dashboard > SQL Editor > New query
-- ============================================================

-- ---------- Extensions ----------
create extension if not exists "pgcrypto";

-- ============================================================
--  TABLES
-- ============================================================

-- Profiles: 1:1 with auth.users
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  full_name    text not null default 'Member',
  avatar_color text not null default '#0E6B62',
  created_at   timestamptz not null default now()
);

-- Projects (a group project / capstone)
create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  subject     text,
  description text,
  owner_id    uuid not null references public.profiles(id) on delete cascade,
  join_code   text not null unique,
  status      text not null default 'active' check (status in ('active','closed')),
  created_at  timestamptz not null default now()
);

-- Membership (who is in which project + role)
create table if not exists public.project_members (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  role       text not null default 'member' check (role in ('leader','member')),
  joined_at  timestamptz not null default now(),
  unique (project_id, user_id)
);

-- Tasks (the objective layer — the receipts)
create table if not exists public.tasks (
  id           uuid primary key default gen_random_uuid(),
  project_id   uuid not null references public.projects(id) on delete cascade,
  title        text not null,
  description  text,
  category     text not null default 'other'
                 check (category in ('research','writing','coding','design','admin','other')),
  assigned_to  uuid references public.profiles(id) on delete set null,
  created_by   uuid not null references public.profiles(id) on delete set null,
  status       text not null default 'todo' check (status in ('todo','in_progress','done')),
  weight       int  not null default 1 check (weight between 1 and 5),
  proof_url    text,
  due_date     date,
  completed_at timestamptz,
  created_at   timestamptz not null default now()
);

-- Activity log (auto-recorded trail — can't claim work with no receipts)
create table if not exists public.activity_log (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  actor_id   uuid references public.profiles(id) on delete set null,
  action     text not null,
  detail     jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Peer evaluations (the subjective layer)
create table if not exists public.evaluations (
  id           uuid primary key default gen_random_uuid(),
  project_id   uuid not null references public.projects(id) on delete cascade,
  evaluator_id uuid not null references public.profiles(id) on delete cascade,
  evaluatee_id uuid not null references public.profiles(id) on delete cascade,
  effort       int not null check (effort between 1 and 5),
  reliability  int not null check (reliability between 1 and 5),
  quality      int not null check (quality between 1 and 5),
  comment      text,
  created_at   timestamptz not null default now(),
  unique (project_id, evaluator_id, evaluatee_id)
);

-- ============================================================
--  HELPER FUNCTIONS (SECURITY DEFINER to avoid RLS recursion)
-- ============================================================

-- Is the current user a member of the given project?
create or replace function public.is_project_member(p_project uuid)
returns boolean
language sql security definer set search_path = public as $$
  select exists (
    select 1 from project_members
    where project_id = p_project and user_id = auth.uid()
  );
$$;

-- Is the current user the leader/owner of the project?
create or replace function public.is_project_leader(p_project uuid)
returns boolean
language sql security definer set search_path = public as $$
  select exists (
    select 1 from projects
    where id = p_project and owner_id = auth.uid()
  );
$$;

-- Create a profile row automatically when a user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', 'Member'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Generate a short, readable join code (e.g. "AMB-7K3Q")
create or replace function public.gen_join_code()
returns text language plpgsql as $$
declare
  alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text := '';
  i int;
begin
  for i in 1..4 loop
    code := code || substr(alphabet, floor(random()*length(alphabet)+1)::int, 1);
  end loop;
  return 'AMB-' || code;
end;
$$;

-- Atomically create a project + add owner as leader. Returns the new project id.
create or replace function public.create_project(p_name text, p_subject text, p_description text)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  new_id uuid;
  code   text;
begin
  -- ensure unique code
  loop
    code := gen_join_code();
    exit when not exists (select 1 from projects where join_code = code);
  end loop;

  insert into projects (name, subject, description, owner_id, join_code)
  values (p_name, p_subject, p_description, auth.uid(), code)
  returning id into new_id;

  insert into project_members (project_id, user_id, role)
  values (new_id, auth.uid(), 'leader');

  insert into activity_log (project_id, actor_id, action, detail)
  values (new_id, auth.uid(), 'created_project', jsonb_build_object('name', p_name));

  return new_id;
end;
$$;

-- Join a project by its code. Returns the project id.
create or replace function public.join_project(p_code text)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  target uuid;
begin
  select id into target from projects where upper(join_code) = upper(p_code);
  if target is null then
    raise exception 'Invalid join code';
  end if;

  insert into project_members (project_id, user_id, role)
  values (target, auth.uid(), 'member')
  on conflict (project_id, user_id) do nothing;

  insert into activity_log (project_id, actor_id, action, detail)
  values (target, auth.uid(), 'joined_project', '{}'::jsonb);

  return target;
end;
$$;

-- ============================================================
--  ROW LEVEL SECURITY
-- ============================================================
alter table public.profiles        enable row level security;
alter table public.projects        enable row level security;
alter table public.project_members enable row level security;
alter table public.tasks           enable row level security;
alter table public.activity_log    enable row level security;
alter table public.evaluations     enable row level security;

-- PROFILES: readable by any authenticated user; you can only edit your own
drop policy if exists "profiles_read" on public.profiles;
create policy "profiles_read" on public.profiles
  for select to authenticated using (true);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (id = auth.uid());
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (id = auth.uid());

-- PROJECTS: members can read; only owner can update/delete
drop policy if exists "projects_read" on public.projects;
create policy "projects_read" on public.projects
  for select to authenticated using (is_project_member(id) or owner_id = auth.uid());
drop policy if exists "projects_update_owner" on public.projects;
create policy "projects_update_owner" on public.projects
  for update to authenticated using (owner_id = auth.uid());
drop policy if exists "projects_delete_owner" on public.projects;
create policy "projects_delete_owner" on public.projects
  for delete to authenticated using (owner_id = auth.uid());

-- PROJECT_MEMBERS: members can read the roster; leaders can remove members
drop policy if exists "members_read" on public.project_members;
create policy "members_read" on public.project_members
  for select to authenticated using (is_project_member(project_id));
drop policy if exists "members_delete_leader" on public.project_members;
create policy "members_delete_leader" on public.project_members
  for delete to authenticated using (is_project_leader(project_id));

-- TASKS: any member can read; any member can create/update; leader or creator can delete
drop policy if exists "tasks_read" on public.tasks;
create policy "tasks_read" on public.tasks
  for select to authenticated using (is_project_member(project_id));
drop policy if exists "tasks_insert" on public.tasks;
create policy "tasks_insert" on public.tasks
  for insert to authenticated with check (is_project_member(project_id) and created_by = auth.uid());
drop policy if exists "tasks_update" on public.tasks;
create policy "tasks_update" on public.tasks
  for update to authenticated using (is_project_member(project_id));
drop policy if exists "tasks_delete" on public.tasks;
create policy "tasks_delete" on public.tasks
  for delete to authenticated using (is_project_leader(project_id) or created_by = auth.uid());

-- ACTIVITY_LOG: members can read; members can append (actor must be self)
drop policy if exists "activity_read" on public.activity_log;
create policy "activity_read" on public.activity_log
  for select to authenticated using (is_project_member(project_id));
drop policy if exists "activity_insert" on public.activity_log;
create policy "activity_insert" on public.activity_log
  for insert to authenticated with check (is_project_member(project_id) and actor_id = auth.uid());

-- EVALUATIONS: members can read all evals in their project; you can only write your own
drop policy if exists "eval_read" on public.evaluations;
create policy "eval_read" on public.evaluations
  for select to authenticated using (is_project_member(project_id));
drop policy if exists "eval_insert_own" on public.evaluations;
create policy "eval_insert_own" on public.evaluations
  for insert to authenticated with check (is_project_member(project_id) and evaluator_id = auth.uid());
drop policy if exists "eval_update_own" on public.evaluations;
create policy "eval_update_own" on public.evaluations
  for update to authenticated using (evaluator_id = auth.uid());

-- ============================================================
--  DONE. You can now use the app.
-- ============================================================
