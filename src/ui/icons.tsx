import type { JSX } from 'preact';

interface IconProps {
  className?: string;
  size?: number;
  label?: string;
}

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
      <rect x="4" y="4" width="56" height="56" rx="14" fill="var(--c-blueprint)" stroke="var(--c-saffron)" stroke-width="3" />
      <path d="M32 14L46 32L32 50L18 32Z" fill="var(--c-glaze)" stroke="var(--c-chalk)" stroke-width="2.5" />
      <circle cx="32" cy="32" r="6" fill="var(--c-saffron)" />
    </svg>
  );
}

export function XpFlaskIcon({ size = 20, className = '' }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M9 3h6M10 3v5.5L5.2 17.6A2.2 2.2 0 0 0 7.1 21h9.8a2.2 2.2 0 0 0 1.9-3.4L14 8.5V3"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path d="M7.4 15.5h9.2" stroke="var(--ok)" stroke-width="2.4" stroke-linecap="round" />
    </svg>
  );
}

export function EmberStreakIcon({
  active = false,
  size = 24,
  className = '',
}: IconProps & { active?: boolean }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12.3 2.5C12.3 2.5 17.8 6.8 17.8 12.6C17.8 16.5 15.3 19.8 12 20.5C8.5 19.8 6.2 16.6 6.2 13C6.2 10.1 7.6 7.8 9.2 6.2C9.1 8 10 9.1 11 9.5C10.5 7 11.4 4.3 12.3 2.5Z"
        fill={active ? 'var(--c-saffron)' : 'transparent'}
        stroke={active ? 'var(--c-saffron-depth)' : 'currentColor'}
        stroke-width="2"
        stroke-linejoin="round"
      />
      {active && (
        <path
          d="M12 12.2C13.6 13.7 13.9 15.7 12.6 17.4C11.7 18.2 10.5 17.7 10.2 16.4C9.9 14.9 10.8 13.3 12 12.2Z"
          fill="var(--c-coral)"
        />
      )}
    </svg>
  );
}

export function StarIcon({
  filled = true,
  size = 20,
  className = '',
}: IconProps & { filled?: boolean }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 2.8L14.9 8.6L21.3 9.5L16.6 14L17.7 20.4L12 17.3L6.3 20.4L7.4 14L2.7 9.5L9.1 8.6L12 2.8Z"
        fill={filled ? 'var(--c-saffron)' : 'transparent'}
        stroke={filled ? 'var(--c-saffron-depth)' : 'currentColor'}
        stroke-width="2"
        stroke-linejoin="round"
      />
    </svg>
  );
}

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
      ? '#F5A800'
      : tier === 'kumush'
        ? '#19B7A6'
        : '#0F4C81';
  const stroke = !earned ? 'var(--line-strong)' : tier === 'oltin' ? '#B26900' : tier === 'kumush' ? '#007667' : '#002B5D';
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

export function HomeNavIcon({ size = 22 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
    </svg>
  );
}

export function MapNavIcon({ size = 22 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 6l6-2.5L15 6l6-2.5v14.5L15 20.5 9 18l-6 2.5V6Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
      <path d="M9 3.5V18M15 6v14.5" stroke="currentColor" stroke-width="2" />
    </svg>
  );
}

export function GameNavIcon({ size = 22 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="6" width="18" height="12" rx="5" stroke="currentColor" stroke-width="2" />
      <path d="M8 10v4M6 12h4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      <circle cx="15.5" cy="10.5" r="1.1" fill="currentColor" />
      <circle cx="17.5" cy="13" r="1.1" fill="currentColor" />
    </svg>
  );
}

export function ProfileNavIcon({ size = 22 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="2" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>
  );
}

export function BookNavIcon({ size = 20 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16.5H6.5A2.5 2.5 0 0 0 4 22V5.5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
      <path d="M8 7h8M8 11h6" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>
  );
}

export function SearchIcon({ size = 20 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="2" />
      <path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>
  );
}

export function CheckIcon({ size = 18 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

export function LockIcon({ size = 18 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" stroke-width="2" />
      <path d="M8 11V7.5a4 4 0 0 1 8 0V11" stroke="currentColor" stroke-width="2" />
    </svg>
  );
}

export function PlayIcon({ size = 18 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 5.5l12 6.5-12 6.5V5.5Z" fill="currentColor" />
    </svg>
  );
}

export function StepForwardIcon({ size = 18 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l8 6-8 6V6Z" fill="currentColor" />
      <path d="M18 6v12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
    </svg>
  );
}

export function StepBackIcon({ size = 18 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M18 6l-8 6 8 6V6Z" fill="currentColor" />
      <path d="M6 6v12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
    </svg>
  );
}

export function ResetIcon({ size = 18 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5M4 4v4.5h4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

export function UndoIcon({ size = 18 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9 14L4 9l5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>
  );
}

export function LightbulbIcon({ size = 18 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.7 10.7c.7.6 1.2 1.5 1.3 2.3h4.8c.1-.8.6-1.7 1.3-2.3A6 6 0 0 0 12 3Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

export function DownloadIcon({ size = 18 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 4v11m0 0l-4-4m4 4l4-4M4 18.5h16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

export function UploadIcon({ size = 18 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 16V5m0 0l-4 4m4-4l4 4M4 18.5h16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}
