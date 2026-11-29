import type { JSX } from 'preact';
import {
  BookOpen,
  Check,
  Download,
  FolderGit2,
  Gamepad2,
  GraduationCap,
  Home,
  Lightbulb,
  Lock,
  Map as MapIcon,
  Play,
  RotateCcw,
  Search,
  SkipBack,
  SkipForward,
  Undo2,
  Upload,
  User,
} from 'lucide-react';

interface IconProps {
  className?: string;
  size?: number;
}

/**
 * Neutral geometric brand emblem: `</>` brackets + Play triangle (readable at 16px, zero mascot).
 */
export function BrandLogo({ className = '', size = 32 }: IconProps): JSX.Element {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="2" width="60" height="60" rx="14" fill="var(--c-cobalt)" />
      <rect x="4" y="4" width="56" height="56" rx="12" stroke="var(--c-glaze)" stroke-width="3" />
      <path d="M21 22L12 32L21 42" stroke="#F5F8FC" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M43 22L52 32L43 42" stroke="#F5F8FC" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
      <polygon points="28,22 41,32 28,42" fill="var(--c-saffron)" />
    </svg>
  );
}

/**
 * Geometric milestone rosette (zero-points mastery emblem).
 */
export function GirihBadgeIcon({
  tier,
  earned,
  size = 36,
}: {
  tier: 'bronza' | 'kumush' | 'oltin';
  earned: boolean;
  size?: number;
}): JSX.Element {
  const fill = !earned
    ? 'var(--surface-inset)'
    : tier === 'oltin'
      ? '#E3A21A'
      : tier === 'kumush'
        ? '#12A39A'
        : '#1B3A9E';
  const stroke = !earned ? 'var(--line-strong)' : tier === 'oltin' ? '#8A5800' : tier === 'kumush' ? '#086963' : '#10246A';
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <polygon
        points="20,3 33,10 37,20 33,30 20,37 7,30 3,20 7,10"
        fill={fill}
        stroke={stroke}
        stroke-width="2.5"
      />
      <polygon
        points="20,9 29,20 20,31 11,20"
        fill="none"
        stroke={earned ? '#FFFFFF' : 'var(--on-surface-muted)'}
        stroke-width="2"
      />
    </svg>
  );
}

export function HomeNavIcon({ size = 20, className = '' }: IconProps): JSX.Element {
  return <Home size={size} className={className} aria-hidden="true" />;
}

export function MapNavIcon({ size = 20, className = '' }: IconProps): JSX.Element {
  return <MapIcon size={size} className={className} aria-hidden="true" />;
}

export function GameNavIcon({ size = 20, className = '' }: IconProps): JSX.Element {
  return <Gamepad2 size={size} className={className} aria-hidden="true" />;
}

export function ProjectsNavIcon({ size = 20, className = '' }: IconProps): JSX.Element {
  return <FolderGit2 size={size} className={className} aria-hidden="true" />;
}

export function TeacherNavIcon({ size = 20, className = '' }: IconProps): JSX.Element {
  return <GraduationCap size={size} className={className} aria-hidden="true" />;
}

export function ProfileNavIcon({ size = 20, className = '' }: IconProps): JSX.Element {
  return <User size={size} className={className} aria-hidden="true" />;
}

export function BookNavIcon({ size = 20, className = '' }: IconProps): JSX.Element {
  return <BookOpen size={size} className={className} aria-hidden="true" />;
}

export function SearchIcon({ size = 18, className = '' }: IconProps): JSX.Element {
  return <Search size={size} className={className} aria-hidden="true" />;
}

export function CheckIcon({ size = 18, className = '' }: IconProps): JSX.Element {
  return <Check size={size} className={className} aria-hidden="true" />;
}

export function LockIcon({ size = 18, className = '' }: IconProps): JSX.Element {
  return <Lock size={size} className={className} aria-hidden="true" />;
}

export function PlayIcon({ size = 18, className = '' }: IconProps): JSX.Element {
  return <Play size={size} className={className} aria-hidden="true" />;
}

export function StepForwardIcon({ size = 18, className = '' }: IconProps): JSX.Element {
  return <SkipForward size={size} className={className} aria-hidden="true" />;
}

export function StepBackIcon({ size = 18, className = '' }: IconProps): JSX.Element {
  return <SkipBack size={size} className={className} aria-hidden="true" />;
}

export function ResetIcon({ size = 18, className = '' }: IconProps): JSX.Element {
  return <RotateCcw size={size} className={className} aria-hidden="true" />;
}

export function UndoIcon({ size = 18, className = '' }: IconProps): JSX.Element {
  return <Undo2 size={size} className={className} aria-hidden="true" />;
}

export function LightbulbIcon({ size = 18, className = '' }: IconProps): JSX.Element {
  return <Lightbulb size={size} className={className} aria-hidden="true" />;
}

export function DownloadIcon({ size = 18, className = '' }: IconProps): JSX.Element {
  return <Download size={size} className={className} aria-hidden="true" />;
}

export function UploadIcon({ size = 18, className = '' }: IconProps): JSX.Element {
  return <Upload size={size} className={className} aria-hidden="true" />;
}
