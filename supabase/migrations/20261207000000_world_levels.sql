-- Levels of the learning worlds join the facts: kind 'world_level', item 'world-<world>-<level>',
-- 60 XP each the first time a level is won, less 20 for each of its challenges whose last hint
-- was opened (kind 'hint_opened', item '<level item>-<n>'), and never below 0. A hint of a level
-- not won gives and takes nothing.
--
-- Apply this before deploying the app that sends such facts: the old check rejects the new kinds.

alter table public.progress_completions
  drop constraint progress_completions_kind_check;

alter table public.progress_completions
  add constraint progress_completions_kind_check
  check (kind in ('task', 'lesson', 'quiz_passed', 'quiz_perfect', 'game_level', 'world_level', 'hint_opened'));

-- The same view as before, with the new kinds in the XP sum. `create or replace` keeps its grants.
create or replace view public.progress_stats with (security_invoker = true) as
with xp as (
  select
    completion.user_id,
    sum(
      case completion.kind
        when 'task' then 20
        when 'lesson' then 50
        when 'quiz_perfect' then 30
        when 'game_level' then 40
        -- A won level, less 20 for each of its challenges whose last hint was opened. A
        -- challenge's id is the level's id, a hyphen and a number, and nothing more: a level
        -- whose slug begins as another's does is not charged for its hints. No time is compared.
        when 'world_level' then greatest(0, 60 - 20 * (
          select count(*)
          from public.progress_completions as hint
          where hint.user_id = completion.user_id
            and hint.kind = 'hint_opened'
            and starts_with(hint.item_id, completion.item_id || '-')
            and substr(hint.item_id, length(completion.item_id) + 2) ~ '^[0-9]+$'
        ))
        else 0
      end
    )::int as xp
  from public.progress_completions as completion
  group by completion.user_id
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
