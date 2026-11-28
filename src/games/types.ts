import type { DifficultyTier } from '@/content/types';

export interface GameCatalogItem {
  id: string;
  trackId: string;
  title: string;
  shortDesc: string;
  ruleOneLine: string;
  levelCount: number;
  playable: boolean;
  defaultTier: DifficultyTier;
}

export interface GameOutcome {
  solved: boolean;
  stars: 1 | 2 | 3;
  stepsUsed: number;
  elapsedMs: number;
}
