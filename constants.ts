
export const GAME_CONFIG = {
  // Core Gameplay
  BASE_SPEED: 600,
  SPEED_INCREMENT: 25,
  SPEED_INTERVAL: 12000,
  LANE_TRANSITION_SPEED: 18,
  SPAWN_RATE_INITIAL: 1000,
  SPAWN_RATE_MIN: 300,
  MAX_SPEED_MULTIPLIER: 4.0,

  // Player
  PLAYER_SIZE_RATIO: 0.08,
  PLAYER_ASPECT_RATIO: 2.0,
  PLAYER_Y_PCT: 0.15,
  PLAYER_TRAIL_LENGTH: 8,

  // Obstacles
  OBSTACLE_HEIGHT_RATIO: 0.06,
  EXPLOSIVE_OBSTACLE_CHANCE: 0.15,
  MOVING_OBSTACLE_CHANCE: 0.2,
  SPINNING_OBSTACLE_CHANCE: 0.1,
  OBSTACLE_ROTATION_SPEED: 0.05,

  // Power-ups (Enhanced)
  POWERUP_SPAWN_INTERVAL: 12000,
  POWERUP_SIZE_RATIO: 0.06,
  POWERUP_DURATIONS: {
    SHIELD: 6000,
    MAGNET: 10000,
    BOOST: 4000,
    SLOW_MOTION: 5000,
    DOUBLE_COINS: 8000,
    INVINCIBILITY: 3000,
    SCORE_MULTIPLIER: 7000,
  },
  POWERUP_EFFECTS: {
    BOOST_MULTIPLIER: 2.5,
    MAGNET_RANGE: 200,
    SLOW_MOTION_FACTOR: 0.4,
    DOUBLE_COINS_MULTIPLIER: 2.0,
    SCORE_MULTIPLIER_VALUE: 3.0,
  },
  POWERUP_RARITY_CHANCES: {
    common: 0.6,
    rare: 0.25,
    epic: 0.12,
    legendary: 0.03,
  },

  // Coins (Enhanced)
  COIN_SPAWN_CHANCE: 0.4,
  COIN_VALUE: 10,
  COIN_SIZE_RATIO: 0.04,
  COIN_MAGNET_SPEED: 8,
  COIN_SPIN_SPEED: 0.003,

  // Combo System (Enhanced)
  COMBO_THRESHOLDS: {
    TIER1: 5,   // 2x multiplier
    TIER2: 10,  // 3x multiplier
    TIER3: 20,  // 5x multiplier
    TIER4: 35,  // 8x multiplier
    TIER5: 50,  // 10x multiplier
  },
  COMBO_SCORE_BONUS: 10,
  NEAR_MISS_DISTANCE: 40,
  NEAR_MISS_BONUS: 30,
  COMBO_DECAY_TIME: 3000,

  // Parallax Layers (Enhanced)
  PARALLAX_SPEEDS: {
    FAR: 0.15,
    MID: 0.4,
    CLOSE: 0.7,
    PARTICLES: 0.9,
  },

  // Visual Effects (Enhanced)
  PARTICLE_COUNT_COLLISION: 35,
  PARTICLE_COUNT_COIN: 20,
  PARTICLE_COUNT_POWERUP: 25,
  PARTICLE_COUNT_TRAIL: 3,
  SCREEN_SHAKE_DURATION: 400,
  SCREEN_SHAKE_INTENSITY: 12,
  FLASH_DURATION: 200,
  GLOW_INTENSITY: 20,

  // Game Modes
  GAME_MODES: {
    classic: {
      name: 'Classic',
      speedMultiplier: 1.0,
      powerUpFrequency: 1.0,
      obstacleFrequency: 1.0,
    },
    zen: {
      name: 'Zen',
      speedMultiplier: 0.7,
      powerUpFrequency: 1.5,
      obstacleFrequency: 0.6,
    },
    extreme: {
      name: 'Extreme',
      speedMultiplier: 1.5,
      powerUpFrequency: 0.8,
      obstacleFrequency: 1.4,
    },
    survival: {
      name: 'Survival',
      speedMultiplier: 1.2,
      powerUpFrequency: 0.6,
      obstacleFrequency: 1.8,
    },
  },

  // Colors (Enhanced)
  COLORS: {
    PLAYER: '#00f3ff',
    OBSTACLE: '#ff00ff',
    LANE_DIVIDER: 'rgba(255, 255, 255, 0.15)',
    BACKGROUND: '#0a0a12',
    TEXT: '#ffffff',
    NEON_CYAN: '#00f3ff',
    NEON_PINK: '#ff00ff',
    NEON_YELLOW: '#ffff00',
    NEON_GREEN: '#00ff00',
    COIN_GOLD: '#ffd700',
    NEON_ORANGE: '#ff8800',
    NEON_RED: '#ff0044',
    NEON_PURPLE: '#8800ff',
    RARITY_COMMON: '#ffffff',
    RARITY_RARE: '#00ddff',
    RARITY_EPIC: '#ff00ff',
    RARITY_LEGENDARY: '#ff8800',
  },

  // Storage (Enhanced)
  STORAGE_KEY_HIGHSCORE: 'tap_dash_hero_highscore',
  STORAGE_KEY_COINS: 'tap_dash_hero_coins',
  STORAGE_KEY_STATS: 'tap_dash_hero_stats',
  STORAGE_KEY_ACHIEVEMENTS: 'tap_dash_hero_achievements',
  STORAGE_KEY_PLAYER: 'tap_dash_hero_player',
  STORAGE_KEY_SETTINGS: 'tap_dash_hero_settings',

  // Assets (Enhanced)
  ASSETS: {
    PLAYER: [
      '/assets/player_run_1.png',
      '/assets/player_run_2.png',
      '/assets/player_run_3.png',
      '/assets/player_run_1.png',
      '/assets/player_run_2.png',
    ],
    OBSTACLES: [
      '/assets/obstacle_1.png',
      '/assets/obstacle_2.png',
      '/assets/obstacle_3.png',
      '/assets/obstacle_2.png',
      '/assets/obstacle_3.png',
    ],
    POWERUPS: {
      SHIELD: '/assets/powerup_shield.png',
      MAGNET: '/assets/powerup_magnet.png',
      BOOST: '/assets/powerup_boost.png',
      SLOW_MOTION: '/assets/powerup_shield.png',
      DOUBLE_COINS: '/assets/powerup_boost.png',
      INVINCIBILITY: '/assets/powerup_shield.png',
      SCORE_MULTIPLIER: '/assets/powerup_magnet.png',
    },
    COIN: '/assets/coin.png',
    BACKGROUNDS: {
      FAR: '/assets/background.png',
      MID: '/assets/background.png',
      CLOSE: '/assets/background_close.png',
      PARTICLES: '/assets/background.png',
    },
    LOGO: '/assets/logo.png',
    EXPLOSION: '/assets/obstacle_3.png',
  },

  ANIMATION_FPS: 12,
  EXPERIENCE_PER_LEVEL: 1000,
  EXPERIENCE_MULTIPLIER: 1.5,
};