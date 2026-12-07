-- The third hint of a game's stage costs XP: a stage of a Code Islands game (kind 'game_level',
-- item 'quest-<island>-<stage>', the boss being stage 4) gives 40 XP the first time it is won,
-- less 20 for each of its challenges whose last hint was paid for (kind 'hint_opened', item
-- '<stage item>-<n>'), and never below 0. The penalty comes off that stage alone: never off
-- another stage, a world's level or a lesson. A hint of a stage not won takes nothing.
--
-- No kind is new, so the facts table is unchanged: only the view's sum changes, and `create or
-- replace` keeps its grants. Undo: supabase/rollbacks/20261208000000_game_hints.down.sql, which
-- restores the view of 20261207000000_world_levels.sql.
--
-- Apply this before deploying the app that charges for game hints, after taking a backup.

create or replace view public.progress_stats with (security_invoker = true) as
with xp as (
  select
    completion.user_id,
    sum(
      case completion.kind
        when 'task' then 20
        when 'lesson' then 50
        when 'quiz_perfect' then 30
        -- A won stage of a game (the boss is stage 4), less 20 for each of its challenges whose
        -- last hint was paid for: the same rule as a world's level, charged to that stage alone.
        when 'game_level' then greatest(0, 40 - 20 * (
          select count(*)
          from public.progress_completions as hint
          where hint.user_id = completion.user_id
            and hint.kind = 'hint_opened'
            and starts_with(hint.item_id, completion.item_id || '-')
            and substr(hint.item_id, length(completion.item_id) + 2) ~ '^[0-9]+$'
        ))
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
