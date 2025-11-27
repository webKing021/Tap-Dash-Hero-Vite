import { GAME_CONFIG } from '../constants';
import { GameStats, Achievement, Player } from '../types';

export const saveHighScore = (score: number): void => {
  try {
    const currentHigh = getHighScore();
    if (score > currentHigh) {
      localStorage.setItem(GAME_CONFIG.STORAGE_KEY_HIGHSCORE, score.toString());
    }
  } catch (e) {
    console.error('Failed to save high score', e);
  }
};

export const getHighScore = (): number => {
  try {
    const stored = localStorage.getItem(GAME_CONFIG.STORAGE_KEY_HIGHSCORE);
    return stored ? parseInt(stored, 10) : 0;
  } catch (e) {
    return 0;
  }
};

// Coin Bank Functions
export const getTotalCoins = (): number => {
  try {
    const stored = localStorage.getItem(GAME_CONFIG.STORAGE_KEY_COINS);
    return stored ? parseInt(stored, 10) : 0;
  } catch (e) {
    return 0;
  }
};

export const addCoins = (amount: number): void => {
  try {
    const current = getTotalCoins();
    localStorage.setItem(GAME_CONFIG.STORAGE_KEY_COINS, (current + amount).toString());
  } catch (e) {
    console.error('Failed to add coins', e);
  }
};

// Game Statistics Functions (Enhanced)
export const getGameStats = (): GameStats => {
  try {
    const stored = localStorage.getItem(GAME_CONFIG.STORAGE_KEY_STATS);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Failed to load game stats', e);
  }
  return {
    totalDistance: 0,
    totalCoins: 0,
    totalGames: 0,
    maxCombo: 0,
    totalPowerUpsCollected: 0,
    totalObstaclesDodged: 0,
    perfectGames: 0,
    averageScore: 0,
    playTime: 0,
  };
};

// Achievement System
export const getDefaultAchievements = (): Achievement[] => [
  {
    id: 'first_game',
    name: 'First Steps',
    description: 'Play your first game',
    requirement: 1,
    type: 'games',
    unlocked: false,
    icon: '🎮',
    rarity: 'bronze',
  },
  {
    id: 'score_1000',
    name: 'Rising Star',
    description: 'Score 1000 points in a single game',
    requirement: 1000,
    type: 'score',
    unlocked: false,
    icon: '⭐',
    rarity: 'bronze',
  },
  {
    id: 'score_5000',
    name: 'Elite Runner',
    description: 'Score 5000 points in a single game',
    requirement: 5000,
    type: 'score',
    unlocked: false,
    icon: '🚀',
    rarity: 'silver',
  },
  {
    id: 'combo_20',
    name: 'Combo Master',
    description: 'Achieve a 20x combo',
    requirement: 20,
    type: 'combo',
    unlocked: false,
    icon: '🔥',
    rarity: 'silver',
  },
  {
    id: 'coins_100',
    name: 'Coin Collector',
    description: 'Collect 100 coins in total',
    requirement: 100,
    type: 'coins',
    unlocked: false,
    icon: '🪙',
    rarity: 'bronze',
  },
  {
    id: 'coins_1000',
    name: 'Treasure Hunter',
    description: 'Collect 1000 coins in total',
    requirement: 1000,
    type: 'coins',
    unlocked: false,
    icon: '💎',
    rarity: 'gold',
  },
  {
    id: 'distance_10000',
    name: 'Marathon Runner',
    description: 'Travel 10000 distance in total',
    requirement: 10000,
    type: 'distance',
    unlocked: false,
    icon: '🏃',
    rarity: 'silver',
  },
  {
    id: 'powerups_50',
    name: 'Power Hungry',
    description: 'Collect 50 power-ups in total',
    requirement: 50,
    type: 'powerups',
    unlocked: false,
    icon: '⚡',
    rarity: 'gold',
  },
  {
    id: 'perfect_game',
    name: 'Flawless',
    description: 'Complete a game without crashing',
    requirement: 1,
    type: 'games',
    unlocked: false,
    icon: '👑',
    rarity: 'diamond',
  },
  {
    id: 'score_10000',
    name: 'Legendary',
    description: 'Score 10000 points in a single game',
    requirement: 10000,
    type: 'score',
    unlocked: false,
    icon: '🏆',
    rarity: 'diamond',
  },
];

export const getAchievements = (): Achievement[] => {
  try {
    const stored = localStorage.getItem(GAME_CONFIG.STORAGE_KEY_ACHIEVEMENTS);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Failed to load achievements', e);
  }
  return getDefaultAchievements();
};

export const updateAchievements = (achievements: Achievement[]): void => {
  try {
    localStorage.setItem(GAME_CONFIG.STORAGE_KEY_ACHIEVEMENTS, JSON.stringify(achievements));
  } catch (e) {
    console.error('Failed to update achievements', e);
  }
};

export const checkAchievements = (stats: GameStats, currentScore: number, currentCombo: number): Achievement[] => {
  const achievements = getAchievements();
  let updated = false;

  achievements.forEach(achievement => {
    if (achievement.unlocked) return;

    let progress = 0;
    switch (achievement.type) {
      case 'games':
        progress = stats.totalGames;
        break;
      case 'score':
        progress = currentScore;
        break;
      case 'combo':
        progress = currentCombo;
        break;
      case 'coins':
        progress = stats.totalCoins;
        break;
      case 'distance':
        progress = stats.totalDistance;
        break;
      case 'powerups':
        progress = stats.totalPowerUpsCollected;
        break;
    }

    if (progress >= achievement.requirement) {
      achievement.unlocked = true;
      updated = true;
    }
  });

  if (updated) {
    updateAchievements(achievements);
  }

  return achievements;
};

// Player Progression System
export const getDefaultPlayer = (): Player => ({
  level: 1,
  experience: 0,
  experienceToNext: GAME_CONFIG.EXPERIENCE_PER_LEVEL,
  unlockedPowerUps: ['SHIELD', 'MAGNET', 'BOOST'],
  selectedCharacter: 'default',
  unlockedCharacters: ['default'],
  upgrades: {
    magnetRange: 1,
    shieldDuration: 1,
    boostMultiplier: 1,
    coinMultiplier: 1,
  },
});

export const getPlayer = (): Player => {
  try {
    const stored = localStorage.getItem(GAME_CONFIG.STORAGE_KEY_PLAYER);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Failed to load player data', e);
  }
  return getDefaultPlayer();
};

export const updatePlayer = (player: Player): void => {
  try {
    localStorage.setItem(GAME_CONFIG.STORAGE_KEY_PLAYER, JSON.stringify(player));
  } catch (e) {
    console.error('Failed to update player data', e);
  }
};

export const addExperience = (amount: number): { leveledUp: boolean; newLevel: number } => {
  const player = getPlayer();
  let leveledUp = false;
  let newLevel = player.level;

  player.experience += amount;

  while (player.experience >= player.experienceToNext) {
    player.experience -= player.experienceToNext;
    player.level++;
    player.experienceToNext = Math.floor(GAME_CONFIG.EXPERIENCE_PER_LEVEL * Math.pow(GAME_CONFIG.EXPERIENCE_MULTIPLIER, player.level - 1));
    leveledUp = true;
    newLevel = player.level;
  }

  updatePlayer(player);
  return { leveledUp, newLevel };
};

// Settings System
export const getDefaultSettings = () => ({
  soundEnabled: true,
  musicEnabled: true,
  vibrationEnabled: true,
  quality: 'high' as 'low' | 'medium' | 'high',
  selectedGameMode: 'classic' as 'classic' | 'zen' | 'extreme' | 'survival',
  showTutorial: true,
  language: 'en',
});

export const getSettings = () => {
  try {
    const stored = localStorage.getItem(GAME_CONFIG.STORAGE_KEY_SETTINGS);
    if (stored) {
      return { ...getDefaultSettings(), ...JSON.parse(stored) };
    }
  } catch (e) {
    console.error('Failed to load settings', e);
  }
  return getDefaultSettings();
};

export const updateSettings = (settings: any): void => {
  try {
    localStorage.setItem(GAME_CONFIG.STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to update settings', e);
  }
};

// Utility Functions
export const resetAllData = (): void => {
  try {
    localStorage.removeItem(GAME_CONFIG.STORAGE_KEY_HIGHSCORE);
    localStorage.removeItem(GAME_CONFIG.STORAGE_KEY_COINS);
    localStorage.removeItem(GAME_CONFIG.STORAGE_KEY_STATS);
    localStorage.removeItem(GAME_CONFIG.STORAGE_KEY_ACHIEVEMENTS);
    localStorage.removeItem(GAME_CONFIG.STORAGE_KEY_PLAYER);
    localStorage.removeItem(GAME_CONFIG.STORAGE_KEY_SETTINGS);
  } catch (e) {
    console.error('Failed to reset data', e);
  }
};

export const exportData = (): string => {
  try {
    const data = {
      highScore: getHighScore(),
      coins: getTotalCoins(),
      stats: getGameStats(),
      achievements: getAchievements(),
      player: getPlayer(),
      settings: getSettings(),
    };
    return JSON.stringify(data);
  } catch (e) {
    console.error('Failed to export data', e);
    return '';
  }
};

export const importData = (dataString: string): boolean => {
  try {
    const data = JSON.parse(dataString);
    
    if (data.highScore !== undefined) localStorage.setItem(GAME_CONFIG.STORAGE_KEY_HIGHSCORE, data.highScore.toString());
    if (data.coins !== undefined) localStorage.setItem(GAME_CONFIG.STORAGE_KEY_COINS, data.coins.toString());
    if (data.stats) localStorage.setItem(GAME_CONFIG.STORAGE_KEY_STATS, JSON.stringify(data.stats));
    if (data.achievements) localStorage.setItem(GAME_CONFIG.STORAGE_KEY_ACHIEVEMENTS, JSON.stringify(data.achievements));
    if (data.player) localStorage.setItem(GAME_CONFIG.STORAGE_KEY_PLAYER, JSON.stringify(data.player));
    if (data.settings) localStorage.setItem(GAME_CONFIG.STORAGE_KEY_SETTINGS, JSON.stringify(data.settings));
    
    return true;
  } catch (e) {
    console.error('Failed to import data', e);
    return false;
  }
};