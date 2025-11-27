export enum GameState {
  START = 'START',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAME_OVER = 'GAME_OVER',
}

export enum Lane {
  LEFT = 0,
  RIGHT = 1,
}

export enum ObstacleType {
  STATIC = 'STATIC',
  MOVING = 'MOVING',
  DOUBLE = 'DOUBLE',
  SPINNING = 'SPINNING',
  EXPLOSIVE = 'EXPLOSIVE',
}

export enum PowerUpType {
  SHIELD = 'SHIELD',
  MAGNET = 'MAGNET',
  BOOST = 'BOOST',
  SLOW_MOTION = 'SLOW_MOTION',
  DOUBLE_COINS = 'DOUBLE_COINS',
  INVINCIBILITY = 'INVINCIBILITY',
  SCORE_MULTIPLIER = 'SCORE_MULTIPLIER',
}

export interface Obstacle {
  id: string;
  y: number;
  lane: Lane;
  type: ObstacleType;
  speedOffset: number;
  spriteIndex: number;
  passed?: boolean;
  rotation?: number;
  explosionTime?: number;
  moveDirection?: number;
  moveSpeed?: number;
  originalLane?: Lane;
}

export interface PowerUp {
  id: string;
  x: number;
  y: number;
  type: PowerUpType;
  collected: boolean;
  rarity?: 'common' | 'rare' | 'epic' | 'legendary';
  glowIntensity?: number;
}

export interface Coin {
  id: string;
  x: number;
  y: number;
  lane: Lane;
  collected: boolean;
  magnetized?: boolean;
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
  alpha?: number;
  type?: 'normal' | 'trail' | 'explosion' | 'collect';
  gravity?: number;
  fadeRate?: number;
}

export interface ComboState {
  count: number;
  multiplier: number;
  lastDodgeTime: number;
}

export interface ActivePowerUp {
  type: PowerUpType;
  endTime: number;
}

export interface GameStats {
  totalDistance: number;
  totalCoins: number;
  totalGames: number;
  maxCombo: number;
  totalPowerUpsCollected: number;
  totalObstaclesDodged: number;
  perfectGames: number;
  averageScore: number;
  playTime: number;
}

export interface GameConfig {
  baseSpeed: number;
  laneWidthPct: number;
  playerYPct: number;
  difficultyLevel: number;
  gameMode: 'classic' | 'zen' | 'extreme' | 'survival';
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  requirement: number;
  type: 'score' | 'coins' | 'combo' | 'distance' | 'games' | 'powerups';
  unlocked: boolean;
  icon: string;
  rarity: 'bronze' | 'silver' | 'gold' | 'diamond';
}

export interface Player {
  level: number;
  experience: number;
  experienceToNext: number;
  unlockedPowerUps: PowerUpType[];
  selectedCharacter: string;
  unlockedCharacters: string[];
  upgrades: {
    magnetRange: number;
    shieldDuration: number;
    boostMultiplier: number;
    coinMultiplier: number;
  };
}