import { useEffect, useState } from 'preact/hooks';
import type { ComponentType, JSX } from 'preact';
import { currentSearch, navigate } from '@/engine/router';
import { GAME_BY_ID } from '@/games/catalog';
import { UZ } from '@/i18n/uz';

interface GameRoutePageProps {
  id: string;
}

type LazyGameComponent = ComponentType<{ initialLevelId?: string }>;

const LOADERS: Record<string, () => Promise<{ default: LazyGameComponent }>> = {
  'robot-labirint': () => import('../games/robot-labirint/RobotLabirintGame'),
  'sikl-konveyeri': () => import('../games/sikl-konveyeri/SiklKonveyeriGame'),
  'mantiq-darvozalari': () => import('../games/mantiq-darvozalari/MantiqDarvozalariGame'),
  'tartiblash-poygasi': () => import('../games/tartiblash-poygasi/TartiblashPoygasiGame'),
  'son-topish': () => import('../games/son-topish/SonTopishGame'),
  'kod-yigish': () => import('../games/kod-yigish/KodYigishGame'),
  'kompyuter-yigish': () => import('../games/kompyuter-yigish/KompyuterYigishGame'),
  'papkalar-labirinti': () => import('../games/papkalar-labirinti/PapkalarLabirintiGame'),
  'paket-yoli': () => import('../games/paket-yoli/PaketYoliGame'),
  'fishing-detektori': () => import('../games/fishing-detektori/FishingDetektoriGame'),
  'parol-temirchisi': () => import('../games/parol-temirchisi/ParolTemirchisiGame'),
  'bit-lampalari': () => import('../games/bit-lampalari/BitLampalariGame'),
  'piksel-rassom': () => import('../games/piksel-rassom/PikselRassomGame'),
  'shifr-ochar': () => import('../games/shifr-ochar/ShifrOcharGame'),
  'bag-ovchisi': () => import('../games/bag-ovchisi/BagOvchisiGame'),
  'funksiya-zavodi': () => import('../games/funksiya-zavodi/FunksiyaZavodiGame'),
  'sahifa-nusxasi': () => import('../games/sahifa-nusxasi/SahifaNusxasiGame'),
  'jadval-detektivi': () => import('../games/jadval-detektivi/JadvalDetektiviGame'),
  'modelni-orgat': () => import('../games/modelni-orgat/ModelniOrgatGame'),
  'ai-yoki-inson': () => import('../games/ai-yoki-inson/AiYokiInsonGame'),
  'terminal-simulyatori': () => import('../games/terminal-simulyatori/TerminalSimulyatoriGame'),
  'git-shoxlari': () => import('../games/git-shoxlari/GitShoxlariGame'),
  'tezkor-bit': () => import('../games/tezkor-bit/TezkorBitGame'),
};

export function GameRoutePage({ id }: GameRoutePageProps): JSX.Element {
  const [GameComp, setGameComp] = useState<LazyGameComponent | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const meta = GAME_BY_ID.get(id);
  const searchParams = new URLSearchParams(currentSearch.value);
  const initialLevelId = searchParams.get('level') ?? undefined;

  useEffect(() => {
    let cancelled = false;
    setGameComp(null);
    setLoadError(null);

    const loader = LOADERS[id];
    if (loader) {
      loader()
        .then((mod) => {
          if (!cancelled) setGameComp(() => mod.default);
        })
        .catch(() => {
          if (!cancelled) setLoadError('Oʻyin modulini yuklab boʻlmadi.');
        });
    } else {
      setLoadError('Bu oʻyin moduli topilmadi.');
    }

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (!meta) {
    return (
      <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-6 space-y-4">
        <h1 className="text-2xl font-extrabold text-[var(--on-surface)]">Oʻyin topilmadi</h1>
        <button type="button" onClick={() => navigate('/oyinlar')} className="ws-key ws-key--primary">
          {UZ.game.backToCatalog}
        </button>
      </div>
    );
  }

  if (!meta.playable) {
    return (
      <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-6 space-y-4 max-w-xl">
        <h1 className="text-2xl font-extrabold text-[var(--on-surface)]">{meta.title}</h1>
        <p className="text-base text-[var(--on-surface-muted)]">{meta.shortDesc}</p>
        <p className="text-sm font-bold text-[var(--reward)]">{UZ.game.soonBtn}</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => navigate('/oyin/robot-labirint')} className="ws-key ws-key--glaze text-sm">
            Robot labirintni oʻynash
          </button>
          <button type="button" onClick={() => navigate('/oyinlar')} className="ws-key bg-[var(--surface)] text-[var(--on-surface)] text-sm">
            {UZ.game.backToCatalog}
          </button>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--warn)] p-6 space-y-3">
        <h1 className="text-xl font-extrabold text-[var(--warn-ink)]">{loadError}</h1>
        <button type="button" onClick={() => navigate('/oyinlar')} className="ws-key ws-key--primary text-sm">
          {UZ.game.backToCatalog}
        </button>
      </div>
    );
  }

  if (!GameComp) {
    return (
      <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-8 text-center">
        <p className="text-base font-bold text-[var(--on-surface)]">{meta.title} yuklanmoqda...</p>
      </div>
    );
  }

  return <GameComp initialLevelId={initialLevelId} />;
}
