/**
 * Content, Apostrophe, Reference-Solver, Failing-Fixture & Brand-Hygiene CI validator (`npm run content:check`).
 */
import fs from 'node:fs';
import path from 'node:path';
import { traceAlgo } from '../src/engine/algo';
import { BADGES } from '../src/engine/badges';
import {
  GLOSSARY,
  GLOSSARY_BY_ID,
  LESSON_SUMMARIES,
  TRACKS,
  TRACK_BY_ID,
} from '../src/content';
import { evaluateLessonCode } from '../src/content/lessonEvaluator';
import { STAGE_CHECKPOINT_BY_TRACK } from '../src/content/stationExtras';
import type { LessonStep } from '../src/content/types';
import { SAMARQAND_LESSONS } from '../src/content/tracks/samarqand';
import { BUXORO_LESSONS } from '../src/content/tracks/buxoro';
import { XIVA_LESSONS } from '../src/content/tracks/xiva';
import { SHAHRISABZ_LESSONS } from '../src/content/tracks/shahrisabz';
import { TERMIZ_LESSONS } from '../src/content/tracks/termiz';
import { ANDIJON_LESSONS } from '../src/content/tracks/andijon';
import { NAMANGAN_LESSONS } from '../src/content/tracks/namangan';
import { FARGONA_LESSONS } from '../src/content/tracks/fargona';
import { NUKUS_LESSONS } from '../src/content/tracks/nukus';
import { TOSHKENT_LESSONS } from '../src/content/tracks/toshkent';
import { GAME_CATALOG } from '../src/games/catalog';
import { runRobotProgram } from '../src/games/robot-labirint/engine';
import { getRobotLevels } from '../src/games/robot-labirint/levels';
import { runConveyorProgram } from '../src/games/sikl-konveyeri/engine';
import { getConveyorLevels } from '../src/games/sikl-konveyeri/levels';
import { countWords, findUzbekApostropheIssues } from '../src/i18n/apostrophe';
import { UZ } from '../src/i18n/uz';

const ALL_LESSONS_FULL = [
  ...SAMARQAND_LESSONS,
  ...BUXORO_LESSONS,
  ...XIVA_LESSONS,
  ...SHAHRISABZ_LESSONS,
  ...TERMIZ_LESSONS,
  ...ANDIJON_LESSONS,
  ...NAMANGAN_LESSONS,
  ...FARGONA_LESSONS,
  ...NUKUS_LESSONS,
  ...TOSHKENT_LESSONS,
];

const EXPECTED_STAGE_COUNTS: Record<string, { status: 'done' | 'map'; lessons: number }> = {
  samarqand: { status: 'done', lessons: 12 },
  buxoro: { status: 'done', lessons: 12 },
  xiva: { status: 'done', lessons: 12 },
  shahrisabz: { status: 'done', lessons: 6 },
  termiz: { status: 'done', lessons: 6 },
  andijon: { status: 'map', lessons: 2 },
  namangan: { status: 'map', lessons: 2 },
  fargona: { status: 'map', lessons: 2 },
  nukus: { status: 'map', lessons: 2 },
  toshkent: { status: 'map', lessons: 2 },
};

const REQUIRED_STEP_KINDS: ReadonlyArray<LessonStep['kind']> = [
  'maqsad',
  'hikoya',
  'namuna',
  'taxmin',
  'tartibla',
  'yoz',
  'xato',
  'xulosa',
];

const errors: string[] = [];

function checkUzProse(label: string, text: string) {
  for (const issue of findUzbekApostropheIssues(text)) {
    errors.push(`Apostrophe issue in ${label}: "${issue.snippet}" (${issue.char})`);
  }
}

function walkStrings(label: string, val: unknown) {
  if (typeof val === 'string') {
    checkUzProse(label, val);
  } else if (Array.isArray(val)) {
    val.forEach((v, i) => walkStrings(`${label}[${i}]`, v));
  } else if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) {
      walkStrings(`${label}.${k}`, v);
    }
  }
}

async function main() {
  // 1. UI copy, badges, glossary, catalog, tracks, stage checkpoints
  walkStrings('UZ', UZ);
  for (const b of BADGES) {
    checkUzProse(`badge(${b.id}).title`, b.title);
    checkUzProse(`badge(${b.id}).desc`, b.desc);
  }

  const seenGlossary = new Set<string>();
  for (const g of GLOSSARY) {
    if (seenGlossary.has(g.id)) errors.push(`Duplicate glossary id: ${g.id}`);
    seenGlossary.add(g.id);
    checkUzProse(`glossary(${g.id}).term`, g.term);
    checkUzProse(`glossary(${g.id}).uzTranslation`, g.uzTranslation);
    checkUzProse(`glossary(${g.id}).definition`, g.definition);
    if (countWords(g.definition) > 25) {
      errors.push(`Glossary(${g.id}) definition too long (${countWords(g.definition)} > 25 words)`);
    }
  }

  if (TRACKS.length !== 10) {
    errors.push(`Expected 10 Silk Road stages, got ${TRACKS.length}`);
  }

  for (const t of TRACKS) {
    const expected = EXPECTED_STAGE_COUNTS[t.id];
    if (!expected) {
      errors.push(`Unexpected track id: ${t.id}`);
    } else {
      if (t.status !== expected.status) {
        errors.push(`Track(${t.id}) status must be '${expected.status}', got '${t.status}'`);
      }
      if (t.lessonIds.length !== expected.lessons) {
        errors.push(`Track(${t.id}) expected ${expected.lessons} lessons, got ${t.lessonIds.length}`);
      }
    }
    if (t.outcomes.length < 5 || t.outcomes.length > 8) {
      errors.push(`Track(${t.id}) outcomes count must be 5..8, got ${t.outcomes.length}`);
    }
    checkUzProse(`track(${t.id}).city`, t.city);
    checkUzProse(`track(${t.id}).title`, t.title);
    checkUzProse(`track(${t.id}).subtitle`, t.subtitle);
    t.outcomes.forEach((o, i) => checkUzProse(`track(${t.id}).outcomes[${i}]`, o));

    const checkpoint = STAGE_CHECKPOINT_BY_TRACK[t.id];
    if (!checkpoint) {
      errors.push(`Missing STAGE_CHECKPOINT_BY_TRACK for track ${t.id}`);
    } else {
      checkUzProse(`checkpoint(${t.id}).question`, checkpoint.question);
      checkUzProse(`checkpoint(${t.id}).winNote`, checkpoint.winNote);
      checkUzProse(`checkpoint(${t.id}).retryHint`, checkpoint.retryHint);
      checkUzProse(`checkpoint(${t.id}).projectDesc`, checkpoint.projectDesc);
      checkpoint.options.forEach((o, i) => checkUzProse(`checkpoint(${t.id}).opt[${i}]`, o));
    }
  }

  if (GAME_CATALOG.length !== 23) {
    errors.push(`Expected 23 games in catalog, got ${GAME_CATALOG.length}`);
  }
  for (const g of GAME_CATALOG) {
    if (!g.playable) errors.push(`Game(${g.id}) is not marked playable: true`);
    if (!TRACK_BY_ID.has(g.trackId)) errors.push(`Game(${g.id}) references unknown track ${g.trackId}`);
    checkUzProse(`game(${g.id}).title`, g.title);
    checkUzProse(`game(${g.id}).shortDesc`, g.shortDesc);
    checkUzProse(`game(${g.id}).ruleOneLine`, g.ruleOneLine);
  }

  // 2. Lessons completeness (58 lessons, 8 steps each, referenceSolution PASS + failingFixture FAIL)
  if (ALL_LESSONS_FULL.length !== 58) {
    errors.push(`Expected 58 total lessons across 10 stages, got ${ALL_LESSONS_FULL.length}`);
  }
  if (ALL_LESSONS_FULL.length !== LESSON_SUMMARIES.length) {
    errors.push(
      `LESSON_SUMMARIES mismatch: ${LESSON_SUMMARIES.length} summaries vs ${ALL_LESSONS_FULL.length} full lessons`
    );
  }

  const seenLessons = new Set<string>();
  for (const lesson of ALL_LESSONS_FULL) {
    if (seenLessons.has(lesson.id)) errors.push(`Duplicate lesson id: ${lesson.id}`);
    seenLessons.add(lesson.id);
    if (!TRACK_BY_ID.has(lesson.track)) errors.push(`Lesson(${lesson.id}) invalid track: ${lesson.track}`);
    if (!lesson.skillId) errors.push(`Lesson(${lesson.id}) missing skillId`);

    for (const termId of lesson.terms) {
      if (!GLOSSARY_BY_ID.has(termId)) errors.push(`Lesson(${lesson.id}) missing glossary term: ${termId}`);
    }

    checkUzProse(`lesson(${lesson.id}).title`, lesson.title);
    lesson.objectives.forEach((o, i) => checkUzProse(`lesson(${lesson.id}).obj[${i}]`, o));

    const kindsPresent = new Set<LessonStep['kind']>();
    for (const step of lesson.steps) {
      kindsPresent.add(step.kind);
      checkUzProse(`lesson(${lesson.id}).${step.kind}.title`, step.title);

      if (step.kind === 'maqsad') {
        if (!step.whyNote.trim()) errors.push(`Lesson(${lesson.id}) maqsad missing whyNote`);
        checkUzProse(`lesson(${lesson.id}).maqsad.goal`, step.goal);
        checkUzProse(`lesson(${lesson.id}).maqsad.whyNote`, step.whyNote);
      } else if (step.kind === 'hikoya') {
        checkUzProse(`lesson(${lesson.id}).hikoya.narrative`, step.narrative);
        checkUzProse(`lesson(${lesson.id}).hikoya.example`, step.realWorldExample);
      } else if (step.kind === 'namuna') {
        checkUzProse(`lesson(${lesson.id}).namuna.expl`, step.explanation);
        checkUzProse(`lesson(${lesson.id}).namuna.takeaway`, step.takeaway);
        if (step.mode === 'algo') {
          const trace = traceAlgo(step.code);
          if (!trace.ok) errors.push(`Lesson(${lesson.id}) namuna algo failed: ${trace.error}`);
        }
      } else if (step.kind === 'taxmin') {
        checkUzProse(`lesson(${lesson.id}).taxmin.q`, step.question);
        checkUzProse(`lesson(${lesson.id}).taxmin.reveal`, step.revealNote);
        step.options.forEach((o, i) => {
          checkUzProse(`lesson(${lesson.id}).taxmin.opt[${i}]`, o.label);
          if (o.whyWrong) checkUzProse(`lesson(${lesson.id}).taxmin.why[${i}]`, o.whyWrong);
        });
      } else if (step.kind === 'tartibla') {
        if (step.hints.length !== 3) errors.push(`Lesson(${lesson.id}) tartibla needs 3 hints`);
        checkUzProse(`lesson(${lesson.id}).tartibla.prompt`, step.prompt);
        step.hints.forEach((h, i) => checkUzProse(`lesson(${lesson.id}).tartibla.hint[${i}]`, h));
      } else if (step.kind === 'yoz' || step.kind === 'xato') {
        if (step.hints.length !== 3) errors.push(`Lesson(${lesson.id}) ${step.kind} needs 3 hints`);
        if (!step.whyNote.trim()) errors.push(`Lesson(${lesson.id}) ${step.kind} missing whyNote`);
        checkUzProse(`lesson(${lesson.id}).${step.kind}.prompt`, step.prompt);
        checkUzProse(`lesson(${lesson.id}).${step.kind}.whyNote`, step.whyNote);
        step.hints.forEach((h, i) => checkUzProse(`lesson(${lesson.id}).${step.kind}.hint[${i}]`, h));

        const passRes = await evaluateLessonCode(
          step.mode,
          step.referenceSolution,
          step.checks,
          step.sqlTables,
          false
        );
        if (!passRes.passed) {
          errors.push(
            `Lesson(${lesson.id}).${step.kind} referenceSolution FAILED: ${passRes.feedbackUz}`
          );
        }

        const failRes = await evaluateLessonCode(
          step.mode,
          step.failingFixture,
          step.checks,
          step.sqlTables,
          false
        );
        if (failRes.passed) {
          errors.push(`Lesson(${lesson.id}).${step.kind} failingFixture unexpectedly PASSED!`);
        }
      } else if (step.kind === 'xulosa') {
        if (step.questions.length !== 3) errors.push(`Lesson(${lesson.id}) xulosa needs 3 questions`);
        checkUzProse(`lesson(${lesson.id}).xulosa.transfer`, step.transferPrompt);
        checkUzProse(`lesson(${lesson.id}).xulosa.summary`, step.summaryNote);
        step.questions.forEach((q, qi) => {
          checkUzProse(`lesson(${lesson.id}).xulosa.q[${qi}]`, q.question);
          q.options.forEach((o, oi) => {
            checkUzProse(`lesson(${lesson.id}).xulosa.q[${qi}].opt[${oi}]`, o.label);
            if (o.whyWrong) checkUzProse(`lesson(${lesson.id}).xulosa.q[${qi}].why[${oi}]`, o.whyWrong);
          });
        });
      }
    }

    for (const k of REQUIRED_STEP_KINDS) {
      if (!kindsPresent.has(k)) {
        errors.push(`Lesson(${lesson.id}) missing required step kind: ${k}`);
      }
    }
  }

  // 3. Verify Robot & Conveyor levels against their reference solvers
  const robotLevels = getRobotLevels('2026-11-28');
  if (robotLevels.length !== 37) {
    errors.push(`Expected 37 Robot levels (36 + daily), got ${robotLevels.length}`);
  }
  for (const lvl of robotLevels) {
    checkUzProse(`robot(${lvl.id}).title`, lvl.title);
    lvl.hints.forEach((h, i) => checkUzProse(`robot(${lvl.id}).hints[${i}]`, h));
    const res = runRobotProgram(lvl, lvl.referenceCode);
    if (!res.solved) {
      errors.push(`Robot level(${lvl.id}) failed referenceCode: ${res.error}`);
    }
  }

  const conveyorLevels = getConveyorLevels('2026-11-28');
  for (const lvl of conveyorLevels) {
    const res = runConveyorProgram(lvl, lvl.referenceCode);
    if (!res.solved) {
      errors.push(`Conveyor level(${lvl.id}) failed referenceCode: ${res.error}`);
    }
  }

  // 4. Zero deprecated mascot, grade marker & zero-points leakage scan (G1/G2)
  function collectFiles(dir: string): string[] {
    if (!fs.existsSync(dir)) return [];
    const out: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...collectFiles(full));
      else if (/\.(ts|tsx|html|css|svg|json|mjs|md)$/.test(entry.name)) out.push(full);
    }
    return out;
  }

  const filesToScan = [
    ...collectFiles('src'),
    ...collectFiles('scripts'),
    ...collectFiles('docs'),
    'index.html',
    'metadata.json',
    'public/icon.svg',
  ].filter((f) => fs.existsSync(f));

  const FORBIDDEN_MASCOT = new RegExp(['mir', 'zo'].join(''), 'i');
  const FORBIDDEN_GRADE = new RegExp(['5[–-]', '6[–-]si', 'nf'].join(''), 'i');
  const FORBIDDEN_POINTS = /\b(xp|ochko|ball|seriya)\b|★|\byulduz/i;

  for (const file of filesToScan) {
    const content = fs.readFileSync(file, 'utf8');
    if (FORBIDDEN_MASCOT.test(content)) {
      errors.push(`Forbidden mascot reference found in ${file}`);
    }
    if (FORBIDDEN_GRADE.test(content)) {
      errors.push(`Forbidden legacy grade marker found in ${file}`);
    }
    if (
      !file.startsWith('scripts/') &&
      !file.startsWith('docs/') &&
      !file.endsWith('.test.ts') &&
      file !== 'src/engine/store.ts' &&
      FORBIDDEN_POINTS.test(content)
    ) {
      errors.push(`Forbidden points/streak/star marker found in ${file}`);
    }
  }

  if (errors.length > 0) {
    console.error('CONTENT CHECK FAILED:');
    for (const e of errors) console.error(` - ${e}`);
    process.exit(1);
  }

  console.log(
    `content:check PASSED — ${TRACKS.length} stages, ${ALL_LESSONS_FULL.length} lessons (8 steps + pass/fail fixtures verified), ${GAME_CATALOG.length} playable games, ${GLOSSARY.length} glossary terms, ${robotLevels.length} Robot levels, ${conveyorLevels.length} Conveyor levels, 0 G1/G2 violations.`
  );
}

void main();
