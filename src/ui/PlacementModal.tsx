import { useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { applyPlacementStage } from '@/engine/store';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';

interface PlacementModalProps {
  open: boolean;
  onClose: () => void;
}

interface PlacementQuestion {
  stageOrder: number;
  stageLabel: string;
  prompt: string;
  options: [string, string, string];
  correctIdx: 0 | 1 | 2;
}

const QUESTIONS: PlacementQuestion[] = [
  {
    stageOrder: 2,
    stageLabel: '1-bosqich · Samarqand (Kompyuter va xavfsizlik)',
    prompt: 'Brauzerda yangi sayt ochishdan oldin xavfli havolani (fishing) qanday belgi bilan ajratish mumkin?',
    options: [
      'Manzil (domen) harflari chalgʻituvchi (masalan, payme-login-bonus.xyz) va shoshilinch parol soʻraydi',
      'Sahifa rangi koʻk boʻlsa doim xavfsiz',
      'Havola qancha uzun boʻlsa shuncha ishonchli',
    ],
    correctIdx: 0,
  },
  {
    stageOrder: 3,
    stageLabel: '2-bosqich · Buxoro (Algoritmik fikrlash)',
    prompt: 'Robot 4 marta oldinga yurib, keyin oʻngga burilishi uchun eng ixcham tuzilma qaysi?',
    options: [
      '4 ta alohida fayl ochish',
      'takrorla(4) sikli ichida yur() va sikldan tashqarida ong()',
      'Faqat chap() ni 4 marta bosish',
    ],
    correctIdx: 1,
  },
  {
    stageOrder: 4,
    stageLabel: '3-bosqich · Xiva (Python asoslari I)',
    prompt: 'Python kodida `for i in range(3): print(i)` natijasi ekranga nimani chiqaradi?',
    options: ['1, 2, 3', '0, 1, 2', '0, 1, 2, 3'],
    correctIdx: 1,
  },
  {
    stageOrder: 6,
    stageLabel: '4-5-bosqich · Shahrisabz / Termiz (Tuzilmalar va algoritmlar)',
    prompt: 'Tartiblangan 1024 ta elementli roʻyxatda ikkilik qidirish (binary search) eng koʻpi bilan nechta taqqoslash qiladi?',
    options: ['512 ta', '10 ta', '1024 ta'],
    correctIdx: 1,
  },
  {
    stageOrder: 8,
    stageLabel: '7-8-bosqich · Namangan / Fargʻona (Git va SQL)',
    prompt: 'Asosiy main shoxini buzmasdan yangi funksiyada ishlash va keyin qoʻshish ketma-ketligi qaysi?',
    options: [
      'git switch -c feat -> commit -> git switch main -> git merge feat',
      'Barcha fayllarni oʻchirib yangidan yozish',
      'Faqat git status ishlatish',
    ],
    correctIdx: 0,
  },
];

export function PlacementModal({ open, onClose }: PlacementModalProps): JSX.Element | null {
  const [step, setStep] = useState(0);
  const [highestPassedOrder, setHighestPassedOrder] = useState(1);
  const [finishedStage, setFinishedStage] = useState<number | null>(null);

  if (!open) return null;

  const q = QUESTIONS[step]!;

  const handleChoose = (idx: number) => {
    const isCorrect = idx === q.correctIdx;
    playSound(isCorrect ? 'tap' : 'softError');
    const nextOrder = isCorrect ? Math.max(highestPassedOrder, q.stageOrder) : highestPassedOrder;
    if (isCorrect && step + 1 < QUESTIONS.length) {
      setHighestPassedOrder(nextOrder);
      setStep(step + 1);
      return;
    }
    const targetStage = isCorrect ? nextOrder : highestPassedOrder;
    applyPlacementStage(targetStage);
    setFinishedStage(targetStage);
  };

  const resetAndClose = () => {
    setStep(0);
    setHighestPassedOrder(1);
    setFinishedStage(null);
    onClose();
  };

  const STAGE_SLUGS: Record<number, string> = {
    1: 'samarqand',
    2: 'buxoro',
    3: 'xiva',
    4: 'shahrisabz',
    5: 'termiz',
    6: 'andijon',
    7: 'namangan',
    8: 'fargona',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="placement-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
    >
      <div className="max-w-lg w-full rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 sm:p-6 shadow-[var(--sh-3)] space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[var(--info-ink)]">Ballarsiz aniqlash</p>
            <h2 id="placement-title" className="text-xl font-extrabold text-[var(--on-surface)]">
              Boshlash nuqtasi
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Yopish"
            className="min-w-[44px] min-h-[44px] rounded-[var(--r-card)] border border-[var(--line-strong)] bg-[var(--surface)] font-bold text-[var(--on-surface)] cursor-pointer"
          >
            ×
          </button>
        </div>

        {finishedStage === null ? (
          <div className="space-y-3">
            <p className="text-xs font-bold text-[var(--on-surface-muted)]">
              Savol {step + 1} / {QUESTIONS.length} · {q.stageLabel}
            </p>
            <p className="text-base font-bold text-[var(--on-surface)]">{q.prompt}</p>
            <div className="space-y-2">
              {q.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleChoose(idx)}
                  className="w-full min-h-[48px] text-left px-4 py-3 rounded-[var(--r-card)] border-2 border-[var(--line-strong)] bg-[var(--surface)] hover:border-[var(--accent)] text-sm font-semibold text-[var(--on-surface)] cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm sm:text-base font-bold text-[var(--ok-ink)]">
              Siz uchun tavsiya etilgan boshlash nuqtasi: {finishedStage}-bosqich!
            </p>
            <p className="text-sm text-[var(--on-surface-muted)]">
              Xaritada 1-dan {finishedStage}-bosqichgacha barcha bekatlar ochiq. Xohlasangiz oldingi bosqichlarni ham istalgan payt koʻrib chiqishingiz mumkin.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const slug = STAGE_SLUGS[finishedStage] ?? 'samarqand';
                  resetAndClose();
                  navigate(`/yol/${slug}`);
                }}
                className="ws-key ws-key--primary flex-1 text-sm"
              >
                {finishedStage}-bosqichga oʻtish
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAndClose();
                  navigate('/yol');
                }}
                className="ws-key flex-1 text-sm bg-[var(--surface)] text-[var(--on-surface)]"
              >
                10 bosqich xaritasi
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
