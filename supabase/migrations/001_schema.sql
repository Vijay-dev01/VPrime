-- VPrime schema: profiles, habits, habit_completions, tasks, goals
-- Run this in Supabase SQL Editor (Dashboard -> SQL Editor -> New query)

-- Enable UUID extension if not already
create extension if not exists "uuid-ossp";

-- Profiles (1:1 with auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  updated_at timestamptz not null default now()
);

-- Habits
create table public.habits (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  emoji text,
  target_time time,
  sort_order int not null default 0,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

-- Habit completions (one row per habit per day)
create table public.habit_completions (
  id uuid primary key default uuid_generate_v4(),
  habit_id uuid not null references public.habits(id) on delete cascade,
  completion_date date not null,
  completed boolean not null default true,
  updated_at timestamptz not null default now(),
  unique(habit_id, completion_date)
);

create index habit_completions_habit_date on public.habit_completions(habit_id, completion_date);
create index habit_completions_date on public.habit_completions(completion_date);

-- Tasks
create table public.tasks (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  due_date date,
  completed boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index tasks_user_due on public.tasks(user_id, due_date);

-- Goals (e.g. 30 completions per month per habit)
create table public.goals (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  habit_id uuid not null references public.habits(id) on delete cascade,
  target_count int not null,
  period text not null check (period in ('weekly', 'monthly')),
  period_start date not null,
  created_at timestamptz not null default now()
);

-- RLS
alter table public.profiles enable row level security;
alter table public.habits enable row level security;
alter table public.habit_completions enable row level security;
alter table public.tasks enable row level security;
alter table public.goals enable row level security;

-- Profiles: own row only
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Habits: own rows only
create policy "Users can manage own habits"
  on public.habits for all
  using (auth.uid() = user_id);

-- Habit completions: via habit ownership
create policy "Users can manage habit_completions for own habits"
  on public.habit_completions for all
  using (
    exists (
      select 1 from public.habits h
      where h.id = habit_completions.habit_id and h.user_id = auth.uid()
    )
  );

-- Tasks: own rows only
create policy "Users can manage own tasks"
  on public.tasks for all
  using (auth.uid() = user_id);

-- Goals: own rows only
create policy "Users can manage own goals"
  on public.goals for all
  using (auth.uid() = user_id);

-- Trigger: create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
