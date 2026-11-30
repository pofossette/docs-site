create table if not exists public.quiz_progress (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  course text not null check (course in ('compiler', 'se-req')),
  question_id text not null check (char_length(question_id) between 1 and 200),
  progress jsonb not null check (
    jsonb_typeof(progress) = 'object'
    and progress ? 'kind'
    and progress ? 'updatedAt'
  ),
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  primary key (user_id, course, question_id)
);

alter table public.quiz_progress enable row level security;

revoke all on table public.quiz_progress from anon, authenticated;
grant select, insert, update, delete on table public.quiz_progress to authenticated;

drop policy if exists "Users can view their own quiz progress" on public.quiz_progress;
create policy "Users can view their own quiz progress"
on public.quiz_progress for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own quiz progress" on public.quiz_progress;
create policy "Users can insert their own quiz progress"
on public.quiz_progress for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own quiz progress" on public.quiz_progress;
create policy "Users can update their own quiz progress"
on public.quiz_progress for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own quiz progress" on public.quiz_progress;
create policy "Users can delete their own quiz progress"
on public.quiz_progress for delete
to authenticated
using ((select auth.uid()) = user_id);
