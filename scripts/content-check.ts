/**
 * Content, Apostrophe, Reference-Solver & Brand-Hygiene CI validator (`npm run content:check`).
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
import { STATION_BOSS_BY_TRACK } from '../src/content/stationExtras';
import { SAMARQAND_LESSONS } from '../src/content/tracks/samarqand';
import { BUXORO_LESSONS } from '../src/content/tracks/buxoro';
import { XIVA_LESSONS } from '../src/content/tracks/xiva';
import { NUKUS_LESSONS } from '../src/content/tracks/nukus';
import { NAVOIY_LESSONS } from '../src/content/tracks/navoiy';
import { QARSHI_LESSONS } from '../src/content/tracks/qarshi';
import { TERMIZ_LESSONS } from '../src/content/tracks/termiz';
import { JIZZAX_LESSONS } from '../src/content/tracks/jizzax';
import { GULISTON_LESSONS } from '../src/content/tracks/guliston';
import { ANDIJON_LESSONS } from '../src/content/tracks/andijon';
import { FARGONA_LESSONS } from '../src/content/tracks/fargona';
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
  ...NUKUS_LESSONS,
  ...NAVOIY_LESSONS,
  ...QARSHI_LESSONS,
  ...TERMIZ_LESSONS,
  ...JIZZAX_LESSONS,
  ...GULISTON_LESSONS,
  ...ANDIJON_LESSONS,
  ...FARGONA_LESSONS,
  ...TOSHKENT_LESSONS,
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

// 1. UI copy, badges, glossary, catalog, tracks, station boss specs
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

if (TRACKS.length !== 12) {
  errors.push(`Expected 12 tracks, got ${TRACKS.length}`);
}

for (const t of TRACKS) {
  if (t.status !== 'done') errors.push(`Track(${t.id}) status must be 'done', got '${t.status}'`);
  checkUzProse(`track(${t.id}).city`, t.city);
  checkUzProse(`track(${t.id}).title`, t.title);
  checkUzProse(`track(${t.id}).subtitle`, t.subtitle);
  const boss = STATION_BOSS_BY_TRACK[t.id];
  if (!boss) {
    errors.push(`Missing STATION_BOSS_BY_TRACK for track ${t.id}`);
  } else {
    checkUzProse(`boss(${t.id}).question`, boss.question);
    checkUzProse(`boss(${t.id}).winNote`, boss.winNote);
    checkUzProse(`boss(${t.id}).retryHint`, boss.retryHint);
    checkUzProse(`boss(${t.id}).projectDesc`, boss.projectDesc);
    boss.options.forEach((o, i) => checkUzProse(`boss(${t.id}).opt[${i}]`, o));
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

// 2. Lessons completeness, summaries sync, word count, glossary coverage, and Algo trace checks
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

  for (const termId of lesson.terms) {
    if (!GLOSSARY_BY_ID.has(termId)) errors.push(`Lesson(${lesson.id}) missing glossary term: ${termId}`);
  }

  checkUzProse(`lesson(${lesson.id}).title`, lesson.title);
  lesson.objectives.forEach((o, i) => checkUzProse(`lesson(${lesson.id}).obj[${i}]`, o));

  let hasInteract = false;
  let hasPredict = false;
  let hasCheck = false;

  for (const step of lesson.steps) {
    checkUzProse(`lesson(${lesson.id}).step.title`, step.title);
    if (step.kind === 'hook') {
      checkUzProse(`lesson(${lesson.id}).hook.prompt`, step.prompt);
      checkUzProse(`lesson(${lesson.id}).hook.exampleNote`, step.exampleNote);
    } else if (step.kind === 'predict') {
      hasPredict = true;
      checkUzProse(`lesson(${lesson.id}).predict.q`, step.question);
      checkUzProse(`lesson(${lesson.id}).predict.reveal`, step.revealNote);
    } else if (step.kind === 'interact') {
      hasInteract = true;
      checkUzProse(`lesson(${lesson.id}).interact.instr`, step.instruction);
      if (step.mode === 'stepper' && step.initialCode) {
        const res = traceAlgo(step.initialCode);
        if (!res.ok) errors.push(`Lesson(${lesson.id}) stepper initialCode failed: ${res.error}`);
      }
    } else if (step.kind === 'explain') {
      checkUzProse(`lesson(${lesson.id}).explain.body`, step.body);
      checkUzProse(`lesson(${lesson.id}).explain.takeaway`, step.takeaway);
      if (countWords(step.body) > 60) {
        errors.push(`Lesson(${lesson.id}) explain body > 60 words (${countWords(step.body)})`);
      }
    } else if (step.kind === 'check') {
      hasCheck = true;
      checkUzProse(`lesson(${lesson.id}).check.q`, step.question);
    }
  }

  if (!hasInteract) errors.push(`Lesson(${lesson.id}) missing interact step`);
  if (!hasPredict) errors.push(`Lesson(${lesson.id}) missing predict step`);
  if (!hasCheck) errors.push(`Lesson(${lesson.id}) missing check step`);
}

// 3. Verify Robot & Conveyor levels against their reference solvers
const robotLevels = getRobotLevels('2026-11-28');
for (const lvl of robotLevels) {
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

// 4. Zero deprecated mascot & legacy grade marker scan across codebase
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

for (const file of filesToScan) {
  const content = fs.readFileSync(file, 'utf8');
  if (FORBIDDEN_MASCOT.test(content)) {
    errors.push(`Forbidden mascot reference found in ${file}`);
  }
  if (FORBIDDEN_GRADE.test(content)) {
    errors.push(`Forbidden legacy grade marker found in ${file}`);
  }
}

if (errors.length > 0) {
  console.error('CONTENT CHECK FAILED:');
  for (const e of errors) console.error(` - ${e}`);
  process.exit(1);
}

console.log(
  `content:check PASSED — ${TRACKS.length} tracks, ${ALL_LESSONS_FULL.length} lessons, ${GAME_CATALOG.length} playable games, ${GLOSSARY.length} glossary terms, ${robotLevels.length} Robot levels, ${conveyorLevels.length} Conveyor levels, 0 deprecated mascot/grade hits.`
);
