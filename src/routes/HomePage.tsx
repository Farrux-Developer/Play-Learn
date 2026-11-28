import type { JSX } from 'preact';
import { getNextRecommendedLesson, LESSON_SUMMARY_BY_ID, TRACK_BY_ID } from '@/content';
import { navigate } from '@/engine/router';
import { getIsoDate, progress } from '@/engine/store';
import { GAME_CATALOG } from '@/games/catalog';
import { UZ } from '@/i18n/uz';
import { FirstRunScreen } from '@/ui/FirstRunScreen';
import { QadamlabBajar } from '@/ui/QadamlabBajar';
import { EmberStreakIcon, PlayIcon } from '@/ui/icons';

export function HomePage(): JSX.Element {
  const state = progress.value;

  if (!state.onboarded) {
    return <FirstRunScreen />;
  }

  const today = getIsoDate();
  const nextLesson = getNextRecommendedLesson(state);
  const track = TRACK_BY_ID.get(nextLesson.track);
  const dailyDone = state.daily.date === today ? state.daily.lessonsDone : 0;
  const dueReviews = state.reviewQueue.filter((r) => r.dueDate <= today);
  const featuredGames = GAME_CATALOG.slice(0, 3);

  const previewCode = nextLesson.previewCode ?? 'x = 4\ny = x * 2\nchopEt(y)';

  const openHref = (e: Event, href: string) => {
    e.preventDefault();
    navigate(href);
  };

  return (
    <div className="space-y-8">
      {/* Greeting + primary Continue card */}
      <section className="grid gap-6 lg:grid-cols-[1.3fr_1fr] items-start">
        <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-6 shadow-[var(--sh-2)] space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--info-ink)]">
              {UZ.home.continueEyebrow} · {track?.order}. {track?.city}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--on-surface)] mt-1">
              {state.profile.name ? `Salom, ${state.profile.name}! ` : ''}
              {nextLesson.title}
            </h1>
            <p className="text-base text-[var(--on-surface-muted)] mt-2">
              {nextLesson.objectives[0]}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-[var(--on-surface-muted)]">
            <span>{nextLesson.minutes} daqiqa</span>
            <span>·</span>
            <span>{UZ.game.tierLabels[nextLesson.difficulty]}</span>
            <span>·</span>
            <span>{nextLesson.stepCount} qadam</span>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={`/dars/${nextLesson.id}`}
              onClick={(e) => openHref(e, `/dars/${nextLesson.id}`)}
              className="ws-key ws-key--primary no-underline"
            >
              <PlayIcon size={18} />
              <span>{UZ.home.continueBtn}</span>
            </a>
            <a
              href="/yol"
              onClick={(e) => openHref(e, '/yol')}
              className="ws-key bg-[var(--surface)] text-[var(--on-surface)] no-underline"
            >
              Ipak yoʻlini koʻrish
            </a>
          </div>
        </div>

        {/* Daily Goal + Gentle Streak Card */}
        <div className="space-y-4">
          <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 shadow-[var(--sh-2)] flex items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--on-surface-muted)]">
                {UZ.home.dailyGoal}
              </p>
              <h2 className="text-xl font-extrabold text-[var(--on-surface)]">
                {dailyDone >= 1 ? UZ.home.dailyDone : UZ.home.dailyTodo}
              </h2>
              <p className="text-sm text-[var(--on-surface-muted)] ws-tabular">
                Bugun: {dailyDone}/1 dars
              </p>
            </div>
            {/* Progress Ring */}
            <svg width="68" height="68" viewBox="0 0 68 68" aria-label={`Kunlik maqsad ${Math.min(1, dailyDone)} dan 1`}>
              <circle cx="34" cy="34" r="27" fill="none" stroke="var(--surface-inset)" stroke-width="7" />
              <circle
                cx="34"
                cy="34"
                r="27"
                fill="none"
                stroke={dailyDone >= 1 ? 'var(--ok)' : 'var(--accent)'}
                stroke-width="7"
                stroke-linecap="round"
                stroke-dasharray="170"
                stroke-dashoffset={dailyDone >= 1 ? '0' : '155'}
                transform="rotate(-90 34 34)"
              />
              <text
                x="34"
                y="39"
                text-anchor="middle"
                font-size="16"
                font-weight="800"
                fill="var(--on-surface)"
              >
                {Math.min(1, dailyDone)}/1
              </text>
            </svg>
          </div>

          <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 shadow-[var(--sh-2)] flex items-center gap-4">
            <div className="w-12 h-12 rounded-[var(--r-card)] bg-[var(--surface-inset)] flex items-center justify-center shrink-0">
              <EmberStreakIcon active={state.streak.count > 0} size={28} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--on-surface-muted)]">
                {UZ.home.streakLabel}
              </p>
              <p className="text-lg font-extrabold text-[var(--on-surface)] ws-tabular">
                {state.streak.count > 0
                  ? `${state.streak.count} ${UZ.home.streakActive}`
                  : UZ.home.streakZero}
              </p>
              {state.streak.freezeUsedWeek && (
                <p className="text-xs font-semibold text-[var(--ok-ink)]">{UZ.home.streakFrozen}</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive preview of "Qadamlab bajar" right on Home */}
      <section className="space-y-2">
        <h2 className="text-xl font-extrabold text-[var(--on-surface)]">
          Kod qanday bajarilishini jonli kuzating
        </h2>
        <QadamlabBajar initialCode={previewCode} editable={false} compact />
      </section>

      {/* Daily Challenge + Spaced Review Queue */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 shadow-[var(--sh-2)] space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--reward-ink)]">
            {today}
          </p>
          <h2 className="text-xl font-extrabold text-[var(--on-surface)]">{UZ.home.dailyChallengeTitle}</h2>
          <p className="text-sm text-[var(--on-surface-muted)]">{UZ.home.dailyChallengeDesc}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href="/oyin/robot-labirint?level=kunlik"
              onClick={(e) => openHref(e, '/oyin/robot-labirint?level=kunlik')}
              className="ws-key ws-key--primary no-underline text-sm"
            >
              Robot labirint (Kunlik)
            </a>
            <a
              href="/oyin/sikl-konveyeri?level=kunlik"
              onClick={(e) => openHref(e, '/oyin/sikl-konveyeri?level=kunlik')}
              className="ws-key bg-[var(--surface)] text-[var(--on-surface)] no-underline text-sm"
            >
              Sikl konveyeri (Kunlik)
            </a>
          </div>
        </div>

        <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 shadow-[var(--sh-2)] space-y-3">
          <p className="text-xs font-bold uppercase tracking-wide text-[var(--info-ink)]">
            Oraliqli takrorlash
          </p>
          <h2 className="text-xl font-extrabold text-[var(--on-surface)]">{UZ.home.reviewTitle}</h2>
          {dueReviews.length === 0 ? (
            <p className="text-sm text-[var(--on-surface-muted)]">{UZ.home.reviewEmpty}</p>
          ) : (
            <div className="space-y-2">
              {dueReviews.slice(0, 2).map((item) => {
                const l = LESSON_SUMMARY_BY_ID.get(item.lessonId);
                if (!l) return null;
                return (
                  <div
                    key={item.lessonId}
                    className="flex items-center justify-between gap-3 rounded-[var(--r-card)] bg-[var(--surface-inset)] px-3 py-2.5"
                  >
                    <span className="font-bold text-sm text-[var(--on-surface)]">{l.title}</span>
                    <a
                      href={`/dars/${l.id}`}
                      onClick={(e) => openHref(e, `/dars/${l.id}`)}
                      className="ws-key ws-key--glaze text-xs min-h-[40px] px-3 py-1 no-underline"
                    >
                      Takrorlash
                    </a>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Recommended Games Strip */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold text-[var(--on-surface)]">
            {UZ.home.recommendedGames}
          </h2>
          <a
            href="/oyinlar"
            onClick={(e) => openHref(e, '/oyinlar')}
            className="text-sm font-bold text-[var(--accent)] hover:underline"
          >
            {UZ.home.allGamesLink} →
          </a>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {featuredGames.map((g) => (
            <article
              key={g.id}
              className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 shadow-[var(--sh-2)] flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--info-ink)]">
                  {UZ.game.tierLabels[g.defaultTier]} · {g.levelCount} daraja
                </p>
                <h3 className="text-lg font-extrabold text-[var(--on-surface)]">{g.title}</h3>
                <p className="text-sm text-[var(--on-surface-muted)]">{g.shortDesc}</p>
              </div>
              {g.playable ? (
                <a
                  href={`/oyin/${g.id}`}
                  onClick={(e) => openHref(e, `/oyin/${g.id}`)}
                  className="ws-key ws-key--primary no-underline text-sm w-full"
                >
                  {UZ.game.playBtn}
                </a>
              ) : (
                <span className="text-sm font-bold text-[var(--on-surface-muted)]">
                  {UZ.game.soonBtn}
                </span>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
