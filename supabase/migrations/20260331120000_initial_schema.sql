-- DebateMaster: profiles + debates with RLS
-- Apply via Supabase Dashboard (SQL Editor) or: supabase db push / supabase migration up

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null default '',
  email text not null default '',
  avatar_url text not null default '',
  rank_label text not null default 'Novice',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'App user profile; row created when auth.users row is inserted.';

-- Auto-create profile when a new auth user is created
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, email, avatar_url, rank_label)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'username',
      nullif(trim(split_part(coalesce(new.email, ''), '@', 1)), ''),
      'User'
    ),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'avatar_url', ''),
    coalesce(new.raw_user_meta_data->>'rank_label', 'Novice')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute procedure public.handle_new_user();

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using (id = (select auth.uid()));

create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Debates (per-user history; messages stored as JSONB)
-- ---------------------------------------------------------------------------
create table public.debates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  topic text not null,
  opponent_display text not null,
  opponent_model text not null,
  duration_minutes int not null,
  started_at timestamptz not null,
  ended_at timestamptz not null,
  outcome text not null,
  score numeric not null,
  judge_reason text not null,
  analysis text not null,
  league text,
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint debates_opponent_model_check
    check (opponent_model in ('kimi', 'llama', 'mistral')),
  constraint debates_outcome_check
    check (outcome in ('win', 'loss', 'tie', 'forfeit'))
);

comment on table public.debates is 'Completed debate sessions; messages JSON matches app DebateMessage[].';
comment on column public.debates.messages is 'JSON array of { id, role, content, createdAt }.';

create index debates_user_id_ended_at_idx
  on public.debates (user_id, ended_at desc);

alter table public.debates enable row level security;

create policy "debates_select_own"
  on public.debates
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "debates_insert_own"
  on public.debates
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy "debates_update_own"
  on public.debates
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "debates_delete_own"
  on public.debates
  for delete
  to authenticated
  using (user_id = (select auth.uid()));
