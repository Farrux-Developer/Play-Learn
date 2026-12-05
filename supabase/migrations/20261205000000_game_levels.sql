-- Levels of the Code Quest game join the facts: kind 'game_level', item 'quest-<track>-<level>',
-- 40 XP each, the first time a level is won.
--
-- Apply this before deploying the app that sends such facts: the old check rejects the new kind.

alter table public.progress_completions
  drop constraint progress_completions_kind_check;

alter table public.progress_completions
  add constraint progress_completions_kind_check
  check (kind in ('task', 'lesson', 'quiz_passed', 'quiz_perfect', 'game_level'));

-- The same view as before, with the new kind in the XP sum. `create or replace` keeps its grants.
create or replace view public.progress_stats with (security_invoker = true) as
with xp as (
  select
    user_id,
    sum(
      case kind
        when 'task' then 20
        when 'lesson' then 50
        when 'quiz_perfect' then 30
        when 'game_level' then 40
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
