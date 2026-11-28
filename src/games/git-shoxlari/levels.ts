import { getDailySeed } from '../rng';
import { generateSeededGitLevel, isAncestor, type GitLevel, type GitState } from './engine';

const BASE_STATE: GitState = {
  commits: [{ id: 'c1', message: 'boshlangʻich loyiha', parents: [], branchHint: 'main' }],
  branches: { main: 'c1' },
  headBranch: 'main',
  nextIdx: 2,
};

export const HANDCRAFTED_GIT_LEVELS: GitLevel[] = [
  {
    id: '1',
    order: 1,
    title: 'Birinchi commit',
    tier: 'oson',
    mission: '"main" shoxida 1 ta yangi commit yarating.',
    initialState: BASE_STATE,
    parCommands: 1,
    quickCommands: ['git commit sarlavha'],
    hints: ['Commit loyiha tarixida yangi nuqta saqlaydi.', '"git commit sarlavha" buyrugʻini bajaring.', 'c2 nuqtasi paydo boʻladi.'],
    checkSolved: (st) => st.commits.length >= 2 && st.branches.main !== 'c1',
  },
  {
    id: '2',
    order: 2,
    title: 'Yangi shox ochish',
    tier: 'oson',
    mission: '"yangilik" nomli shox yarating (HEAD main da qolishi mumkin).',
    initialState: BASE_STATE,
    parCommands: 1,
    quickCommands: ['git branch yangilik'],
    hints: ['Shox ochish uchun git branch <nom> ishlatiladi.', '"git branch yangilik" buyrugʻini yozing.', 'Shox roʻyxatida yangilik koʻrinadi.'],
    checkSolved: (st) => Boolean(st.branches.yangilik),
  },
  {
    id: '3',
    order: 3,
    title: 'Shoxga oʻtish (checkout)',
    tier: 'oson',
    mission: '"dizayn" shoxini oching va HEAD ni unga koʻchiring.',
    initialState: BASE_STATE,
    parCommands: 1,
    quickCommands: ['git checkout -b dizayn', 'git branch dizayn', 'git checkout dizayn'],
    hints: ['"git checkout -b dizayn" bir yoʻla shox ochib oʻtadi.', 'Yoki avval branch, keyin checkout yozing.', 'Faol shox dizayn boʻlishi kerak.'],
    checkSolved: (st) => Boolean(st.branches.dizayn) && st.headBranch === 'dizayn',
  },
  {
    id: '4',
    order: 4,
    title: 'Shoxda ishlash',
    tier: 'oson',
    mission: '"menyu" shoxiga oʻtib, unda 1 ta commit yarating ("main" c1 da qolsin).',
    initialState: BASE_STATE,
    parCommands: 2,
    quickCommands: ['git checkout -b menyu', 'git commit tugmalar'],
    hints: ['Avval "git checkout -b menyu" bajaring.', 'Keyin "git commit tugmalar" kiriting.', 'main shoxi oʻzgarishsiz c1 da qoladi.'],
    checkSolved: (st) => Boolean(st.branches.menyu) && st.branches.menyu !== 'c1' && st.branches.main === 'c1',
  },
  {
    id: '5',
    order: 5,
    title: 'Ketma-ket 2 commit',
    tier: 'orta',
    mission: '"ranglar" shoxini oching va unda 2 ta alohida commit saqlang.',
    initialState: BASE_STATE,
    parCommands: 3,
    quickCommands: ['git checkout -b ranglar', 'git commit palitra', 'git commit kontrast'],
    hints: ['Shox ochish: git checkout -b ranglar.', 'Ikki marta git commit bajaring.', 'ranglar shoxida c2 va c3 boʻladi.'],
    checkSolved: (st) => {
      const tip = st.branches.ranglar;
      return Boolean(tip) && tip !== 'c1' && st.commits.filter((c) => c.branchHint === 'ranglar').length >= 2;
    },
  },
  {
    id: '6',
    order: 6,
    title: 'Asosiy shoxga qaytish',
    tier: 'orta',
    mission: '"feat" shoxida commit qilib, soʻng HEAD ni "main" ga qaytaring.',
    initialState: BASE_STATE,
    parCommands: 3,
    quickCommands: ['git checkout -b feat', 'git commit rasm', 'git checkout main'],
    hints: ['"git checkout -b feat" bilan shoxga oʻting.', 'Commit qiling, keyin "git checkout main" yozing.', 'Oxirida HEAD main da turishi kerak.'],
    checkSolved: (st) => Boolean(st.branches.feat) && st.branches.feat !== 'c1' && st.headBranch === 'main',
  },
  {
    id: '7',
    order: 7,
    title: 'Birinchi merge (birlashtirish)',
    tier: 'orta',
    mission: 'Tayyor "xarita" shoxini "main" shoxiga birlashtiring.',
    initialState: {
      commits: [
        { id: 'c1', message: 'asos', parents: [], branchHint: 'main' },
        { id: 'c2', message: 'bekatlar', parents: ['c1'], branchHint: 'xarita' },
      ],
      branches: { main: 'c1', xarita: 'c2' },
      headBranch: 'main',
      nextIdx: 3,
    },
    parCommands: 1,
    quickCommands: ['git merge xarita'],
    hints: ['Siz allaqachon main shoxidasiz.', '"git merge xarita" buyrugʻini bering.', 'c2 endi main tarixiga qoʻshiladi.'],
    checkSolved: (st) => st.headBranch === 'main' && isAncestor(st, 'c2', st.branches.main!),
  },
  {
    id: '8',
    order: 8,
    title: 'Toʻliq ish sikli',
    tier: 'orta',
    mission: '"footer" shoxini oching, commit qiling va "main" ga birlashtiring.',
    initialState: BASE_STATE,
    parCommands: 4,
    quickCommands: ['git checkout -b footer', 'git commit manzil', 'git checkout main', 'git merge footer'],
    hints: ['1) git checkout -b footer 2) git commit manzil.', '3) git checkout main bilan asosiy shoxga qayting.', '4) git merge footer bilan birlashtiring.'],
    checkSolved: (st) =>
      st.headBranch === 'main' &&
      Boolean(st.branches.footer) &&
      st.branches.footer !== 'c1' &&
      isAncestor(st, st.branches.footer!, st.branches.main!),
  },
  {
    id: '9',
    order: 9,
    title: 'Parallel rivojlantirish',
    tier: 'qiyin',
    mission: '"main" ga 1 commit, "api" ga 1 commit qoʻshib, "api" ni "main" ga birlashtiring.',
    initialState: BASE_STATE,
    parCommands: 5,
    quickCommands: [
      'git commit asosiy',
      'git checkout -b api',
      'git commit endpoint',
      'git checkout main',
      'git merge api',
    ],
    hints: ['Avval main da commit qiling.', 'Keyin api shoxini ochib commit yozing.', 'main ga qaytib git merge api bajaring.'],
    checkSolved: (st) => {
      const apiTip = st.branches.api;
      const mainTip = st.branches.main;
      return Boolean(apiTip && mainTip && apiTip !== 'c1' && st.headBranch === 'main' && isAncestor(st, apiTip, mainTip) && st.commits.length >= 4);
    },
  },
  {
    id: '10',
    order: 10,
    title: 'Ikki shoxni main ga yigʻish',
    tier: 'qiyin',
    mission: 'Mavjud "ui" va "test" shoxlarining ikkalasini ham "main" ga birlashtiring.',
    initialState: {
      commits: [
        { id: 'c1', message: 'asos', parents: [], branchHint: 'main' },
        { id: 'c2', message: 'tugma', parents: ['c1'], branchHint: 'ui' },
        { id: 'c3', message: 'tekshiruv', parents: ['c1'], branchHint: 'test' },
      ],
      branches: { main: 'c1', ui: 'c2', test: 'c3' },
      headBranch: 'main',
      nextIdx: 4,
    },
    parCommands: 2,
    quickCommands: ['git merge ui', 'git merge test'],
    hints: ['HEAD hozir main shoxida turibdi.', 'Avval "git merge ui", keyin "git merge test" bajaring.', 'Har ikkala commit main ajdodiga aylanadi.'],
    checkSolved: (st) =>
      st.headBranch === 'main' &&
      isAncestor(st, 'c2', st.branches.main!) &&
      isAncestor(st, 'c3', st.branches.main!),
  },
];

export function getGitLevels(isoDate: string): GitLevel[] {
  return [
    ...HANDCRAFTED_GIT_LEVELS,
    generateSeededGitLevel('git-proc-11', 11),
    generateSeededGitLevel(`${getDailySeed(isoDate)}-git`, 12),
  ];
}
