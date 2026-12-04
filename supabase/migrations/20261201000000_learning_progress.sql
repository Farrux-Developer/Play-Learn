-- Learning progress.
--
-- Only facts are stored: what was completed, and on which days. They are only ever added, so
-- several devices merge without conflicts; that is why there are no update or delete policies.
-- XP, levels and streaks are derived from the facts by the view at the end.

create table public.progress_completions (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('task', 'lesson', 'quiz_passed', 'quiz_perfect')),
  -- A task or lesson id from content/.
  item_id text not null check (char_length(item_id) between 1 and 200),
  completed_at timestamptz not null,
  primary key (user_id, kind, item_id)
);

create table public.progress_activity_days (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- A calendar day in the learner's own time zone.
  day date not null,
  primary key (user_id, day)
);

alter table public.progress_completions enable row level security;
alter table public.progress_activity_days enable row level security;

create policy "Learners read their own completions"
  on public.progress_completions for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learners add their own completions"
  on public.progress_completions for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Learners read their own active days"
  on public.progress_activity_days for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learners add their own active days"
  on public.progress_activity_days for insert to authenticated
  with check ((select auth.uid()) = user_id);

-- Supabase grants everything on new tables to the API roles: narrow it to what the app does.
revoke all on public.progress_completions, public.progress_activity_days from anon, authenticated;
grant select, insert on public.progress_completions, public.progress_activity_days to authenticated;

-- XP, level and streaks per learner. `security_invoker` makes the view obey the policies above.
-- The current streak is judged by the database's date, so near midnight it can differ from the
-- app, which uses the learner's own date.
create view public.progress_stats with (security_invoker = true) as
with xp as (
  select
    user_id,
    sum(
      case kind
        when 'task' then 20
        when 'lesson' then 50
        when 'quiz_perfect' then 30
        else 0
      end
    )::int as xp
  from public.progress_completions
  group by user_id
),
runs as (
  -- Within a run of consecutive days, a day minus its position is the same date.
  select user_id, count(*)::int as length, max(day) as last_day
  from (
    select
      user_id,
      day,
      day - (row_number() over (partition by user_id order by day))::int as run
    from public.progress_activity_days
    -- Time zones ahead of the database can already be on tomorrow.
    where day <= current_date + 1
  ) as numbered
  group by user_id, run
),
streaks as (
  select
    user_id,
    max(length) as longest_streak,
    coalesce(max(length) filter (where last_day >= current_date - 1), 0) as current_streak
  from runs
  group by user_id
)
select
  coalesce(xp.user_id, streaks.user_id) as user_id,
  coalesce(xp.xp, 0) as xp,
  floor(sqrt(coalesce(xp.xp, 0) / 100.0))::int as level,
  coalesce(streaks.current_streak, 0) as current_streak,
  coalesce(streaks.longest_streak, 0) as longest_streak
from xp
full join streaks on streaks.user_id = xp.user_id;

revoke all on public.progress_stats from anon, authenticated;
grant select on public.progress_stats to authenticated;
