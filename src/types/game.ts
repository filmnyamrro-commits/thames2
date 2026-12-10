export type MathOperation = 'addition' | 'subtraction' | 'multiplication' | 'division';

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export type GradeLevel = 'grade1' | 'grade2' | 'grade3' | 'grade4' | 'grade5' | 'grade6';

export interface MathQuestion {
  id: string;
  operation: MathOperation;
  expression: string;
  correctAnswer: number;
  options: number[];
}

export interface SoilBlock {
  id: string;
  row: number;
  col: number;
  hasDiamond: boolean;
  dug: boolean;
  diamondCollected: boolean;
  /** Visual pebble/texture variation index 0..3 */
  textureSeed: number;
}

export type GameStatus =
  | 'SETUP'
  | 'PLAYING'
  | 'DISCOVERING'
  | 'QUESTION'
  | 'GAME_OVER'
  | 'EXITED';

export type ProfileAvatarId = 'gem' | 'crown' | 'star' | 'rocket' | 'pickaxe' | 'compass';

export type ProfileColorId = 'sky' | 'emerald' | 'amber' | 'rose' | 'violet';

export type PlayerCount = 1 | 2;

export interface PlayerStats {
  score: number;
  diamondsFound: number;
  correctCount: number;
  incorrectCount: number;
}

export interface PlayerProfile {
  name: string;
  avatar: ProfileAvatarId;
  color: ProfileColorId;
}

export interface BurstParticle {
  id: string;
  row: number;
  col: number;
  tx: number;
  ty: number;
  rot: number;
  color: string;
  size: number;
  isDiamondSparkle: boolean;
}
