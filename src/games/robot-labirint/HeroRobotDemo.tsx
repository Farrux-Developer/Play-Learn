import { useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { recordGameSolve } from '@/engine/store';
import { PlayIcon, ResetIcon } from '@/ui/icons';

/**
 * Ultra-lightweight (< 3 KB) playable World 1 Level 1 preview embedded directly in the landing Hero.
 * Demonstrates immediate first action within 60 seconds without blowing the 70 KB gz landing budget.
 */
export function HeroRobotDemo(): JSX.Element {
  const [commands, setCommands] = useState<Array<'yur' | 'chap' | 'ong'>>(['yur', 'yur']);
  const [robotX, setRobotX] = useState(0);
  const [robotDir, setRobotDir] = useState<0 | 1 | 2 | 3>(1);
  const [crashed, setCrashed] = useState(false);
  const [solved, setSolved] = useState(false);
  const [msg, setMsg] = useState('Bayroq 3 katak narida. Yana 1 ta "yur()" qoʻshing va "Ishga tushir" ni bosing.');

  const runDemo = () => {
    let x = 0;
    let y = 1;
    let dir: 0 | 1 | 2 | 3 = 1;
    const dx = [0, 1, 0, -1];
    const dy = [-1, 0, 1, 0];

    for (const cmd of commands) {
      if (cmd === 'chap') dir = ((dir + 3) % 4) as 0 | 1 | 2 | 3;
      else if (cmd === 'ong') dir = ((dir + 1) % 4) as 0 | 1 | 2 | 3;
      else {
        const nx = x + dx[dir]!;
        const ny = y + dy[dir]!;
        if (nx < 0 || nx > 4 || ny !== 1) {
          setRobotX(x);
          setRobotDir(dir);
          setCrashed(true);
          setSolved(false);
          playSound('softError');
          setMsg('Robot devorga tegdi! Qayta urinib koʻring.');
          return;
        }
        x = nx;
        y = ny;
      }
    }

    setRobotX(x);
    setRobotDir(dir);
    setCrashed(false);
    if (x === 3) {
      setSolved(true);
      playSound('success');
      recordGameSolve('robot-labirint', '1', commands.length, 1500, {
        unassisted: true,
        skillId: 'algo-sequence',
      });
      setMsg('Barakalla! Ilk buyruqlar zanjiringiz ishladi.');
    } else {
      setSolved(false);
      playSound('softError');
      setMsg(`Robot ${x + 1}-katakda toʻxtadi. Bayroq 4-katakda (3 qadam narida).`);
    }
  };

  const resetDemo = () => {
    setCommands(['yur', 'yur']);
    setRobotX(0);
    setRobotDir(1);
    setCrashed(false);
    setSolved(false);
    setMsg('Bayroq 3 katak narida. Yana 1 ta "yur()" qoʻshing va "Ishga tushir" ni bosing.');
  };

  return (
    <div className="rounded-[var(--r-panel)] bg-[var(--c-blueprint-deep)] text-[var(--c-chalk)] border-2 border-[var(--line-strong)] p-4 sm:p-5 shadow-[var(--sh-3)] space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-[#6CE5DC]">
          Robot labirinti · 1-dunyo, 1-topshiriq
        </span>
        <button
          type="button"
          onClick={() => navigate('/oyin/robot-labirint?level=1')}
          className="text-xs font-bold text-[#FFE08A] underline cursor-pointer bg-transparent border-0"
        >
          Toʻliq maydon (36+ topshiriq)
        </button>
      </div>

      {/* Samarkand majolica 5x3 grid */}
      <svg
        viewBox="0 0 300 180"
        className="w-full max-w-[360px] mx-auto block rounded-[var(--r-card)] bg-[#081530] border border-[#233D75]"
        role="img"
        aria-label="5 ga 3 oʻlchamli robot maydoni"
      >
        {[0, 1, 2].map((row) =>
          [0, 1, 2, 3, 4].map((col) => {
            const isWall = row !== 1;
            const isGoal = row === 1 && col === 3;
            return (
              <g key={`${col}-${row}`} transform={`translate(${col * 60}, ${row * 60})`}>
                <rect
                  x="2"
                  y="2"
                  width="56"
                  height="56"
                  rx="8"
                  fill={isWall ? '#1B3A9E' : '#0F244D'}
                  stroke={isWall ? '#4C76DB' : 'rgba(234,242,255,0.22)'}
                  stroke-width={isWall ? '2' : '1'}
                />
                {isWall && (
                  <path
                    d="M30 12L48 30L30 48L12 30Z"
                    fill="none"
                    stroke="rgba(18,163,154,0.45)"
                    stroke-width="2"
                  />
                )}
                {isGoal && (
                  <g>
                    <rect x="22" y="14" width="4" height="34" rx="2" fill="#F5F8FC" />
                    <path d="M26 14L46 22L26 30Z" fill="#12A39A" />
                  </g>
                )}
              </g>
            );
          })
        )}

        <g
          transform={`translate(${robotX * 60 + 30}, 90) rotate(${robotDir * 90})`}
          style={{ transition: 'transform 200ms ease-out' }}
        >
          <circle
            r="19"
            fill={crashed ? '#C2412D' : solved ? '#12A39A' : '#E3A21A'}
            stroke="#0F1A33"
            stroke-width="3"
          />
          <polygon points="0,-13 10,8 0,3 -10,8" fill="#0F1A33" />
        </g>
      </svg>

      {/* 3-tile quick builder */}
      <div className="flex flex-wrap items-center gap-1.5" aria-label="Tanlangan buyruqlar">
        {commands.map((cmd, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setCommands((prev) => prev.filter((_, i) => i !== idx))}
            title="Oʻchirish uchun bosing"
            className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#163063] border border-[#4C76DB] text-xs font-mono font-bold text-[#F5F8FC] cursor-pointer"
          >
            {cmd}() ×
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCommands((prev) => (prev.length < 7 ? [...prev, 'yur'] : prev))}
          className="min-h-[44px] px-3 rounded-[var(--r-card)] bg-[#142852] border border-[#6CE5DC] text-xs font-bold text-[#F5F8FC] cursor-pointer"
        >
          + yur()
        </button>
        <button
          type="button"
          onClick={() => setCommands((prev) => (prev.length < 7 ? [...prev, 'chap'] : prev))}
          className="min-h-[44px] px-3 rounded-[var(--r-card)] bg-[#142852] border border-[#4C76DB] text-xs font-bold text-[#F5F8FC] cursor-pointer"
        >
          + chap()
        </button>
        <button
          type="button"
          onClick={runDemo}
          className="ws-key ws-key--glaze min-h-[44px] px-4 py-1.5 text-sm flex-1"
        >
          <PlayIcon size={16} />
          <span>Ishga tushir</span>
        </button>
        <button
          type="button"
          onClick={resetDemo}
          aria-label="Qayta boshlash"
          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[var(--r-card)] bg-[#142852] border border-[#4C76DB] text-[#F5F8FC] cursor-pointer"
        >
          <ResetIcon size={16} />
        </button>
      </div>

      <p className="text-xs font-semibold text-[#D6E4FF]" aria-live="polite">
        {msg}
      </p>
    </div>
  );
}
