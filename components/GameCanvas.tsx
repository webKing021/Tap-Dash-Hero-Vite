import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameState, Lane, Obstacle, ObstacleType, Particle, PowerUp, PowerUpType, Coin, ComboState, ActivePowerUp, Player } from '../types';
import { GAME_CONFIG } from '../constants';
import { saveHighScore, getHighScore, addCoins } from '../utils/storage';
import { soundManager } from '../utils/soundManager';

interface GameCanvasProps {
  gameState: GameState;
  setGameState: (state: GameState) => void;
  score: number;
  setScore: (score: number) => void;
  setHighScore: (score: number) => void;
  coins: number;
  setCoins: (coins: number) => void;
  combo: ComboState;
  setCombo: (combo: ComboState) => void;
  activePowerUps: ActivePowerUp[];
  setActivePowerUps: (powerUps: ActivePowerUp[]) => void;
  gameMode: 'classic' | 'zen' | 'extreme' | 'survival';
  onGameEnd: (finalScore: number, finalCoins: number, maxCombo: number, distance: number, powerUpsCollected: number, obstaclesDodged: number, playTime: number) => void;
  player: Player;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  gameState,
  setGameState,
  score,
  setScore,
  setHighScore,
  coins,
  setCoins,
  combo,
  setCombo,
  activePowerUps,
  setActivePowerUps,
  gameMode,
  onGameEnd,
  player
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Asset References
  const assetsRef = useRef({
    player: [] as HTMLImageElement[],
    obstacles: [] as HTMLImageElement[],
    powerups: {} as Record<PowerUpType, HTMLImageElement>,
    coin: null as HTMLImageElement | null,
    backgrounds: {
      far: null as HTMLImageElement | null,
      mid: null as HTMLImageElement | null,
      close: null as HTMLImageElement | null,
    },
    loaded: false
  });

  // Mutable game state (Refs - Enhanced)
  const stateRef = useRef({
    playerLane: Lane.LEFT,
    playerX: 0,
    obstacles: [] as Obstacle[],
    powerUps: [] as PowerUp[],
    coins: [] as Coin[],
    particles: [] as Particle[],
    speedMultiplier: 1,
    lastSpawnTime: 0,
    lastPowerUpSpawn: 0,
    lastDifficultyIncrease: 0,
    startTime: 0,
    score: 0,
    coinsCollected: 0,
    gameActive: false,
    playerFrame: 0,
    playerFrameTimer: 0,
    bgOffset: { far: 0, mid: 0, close: 0, particles: 0 },
    screenShake: { x: 0, y: 0, intensity: 0, duration: 0 },
    flashEffect: 0,
    distance: 0,
    powerUpsCollected: 0,
    obstaclesDodged: 0,
    maxCombo: 0,
    playerTrail: [] as { x: number; y: number; alpha: number }[],
    explosions: [] as { x: number; y: number; radius: number; alpha: number }[],
    backgroundParticles: [] as { x: number; y: number; speed: number; size: number; alpha: number }[],
  });

  const requestRef = useRef<number>();
  const previousTimeRef = useRef<number>();

  // Enhanced sound system using SoundManager
  const playSound = useCallback((type: 'jump' | 'crash' | 'coin' | 'powerup' | 'combo' | 'explosion' | 'levelup' | 'achievement') => {
    soundManager.playSound(type);
  }, []);

  // Enhanced Asset Loading with more assets
  useEffect(() => {
    const loadImages = async () => {
      const loadImage = (src: string): Promise<HTMLImageElement> => {
        return new Promise((resolve) => {
          const img = new Image();
          img.src = src;
          img.onload = () => resolve(img);
          img.onerror = () => {
            console.warn(`Failed to load: ${src}`);
            resolve(img);
          };
        });
      };

      const [playerImgs, obstacleImgs, coinImg, farBg, midBg, closeBg, particlesBg, shieldImg, magnetImg, boostImg, slowMoImg, doubleCoinsImg, invincibilityImg, scoreMultImg, explosionImg] = await Promise.all([
        Promise.all(GAME_CONFIG.ASSETS.PLAYER.map(loadImage)),
        Promise.all(GAME_CONFIG.ASSETS.OBSTACLES.map(loadImage)),
        loadImage(GAME_CONFIG.ASSETS.COIN),
        loadImage(GAME_CONFIG.ASSETS.BACKGROUNDS.FAR),
        loadImage(GAME_CONFIG.ASSETS.BACKGROUNDS.MID),
        loadImage(GAME_CONFIG.ASSETS.BACKGROUNDS.CLOSE),
        loadImage(GAME_CONFIG.ASSETS.BACKGROUNDS.PARTICLES),
        loadImage(GAME_CONFIG.ASSETS.POWERUPS.SHIELD),
        loadImage(GAME_CONFIG.ASSETS.POWERUPS.MAGNET),
        loadImage(GAME_CONFIG.ASSETS.POWERUPS.BOOST),
        loadImage(GAME_CONFIG.ASSETS.POWERUPS.SLOW_MOTION),
        loadImage(GAME_CONFIG.ASSETS.POWERUPS.DOUBLE_COINS),
        loadImage(GAME_CONFIG.ASSETS.POWERUPS.INVINCIBILITY),
        loadImage(GAME_CONFIG.ASSETS.POWERUPS.SCORE_MULTIPLIER),
        loadImage(GAME_CONFIG.ASSETS.EXPLOSION),
      ]);

      assetsRef.current = {
        player: playerImgs,
        obstacles: obstacleImgs,
        powerups: {
          [PowerUpType.SHIELD]: shieldImg,
          [PowerUpType.MAGNET]: magnetImg,
          [PowerUpType.BOOST]: boostImg,
          [PowerUpType.SLOW_MOTION]: slowMoImg,
          [PowerUpType.DOUBLE_COINS]: doubleCoinsImg,
          [PowerUpType.INVINCIBILITY]: invincibilityImg,
          [PowerUpType.SCORE_MULTIPLIER]: scoreMultImg,
        },
        coin: coinImg,
        backgrounds: {
          far: farBg,
          mid: midBg,
          close: closeBg,
          particles: particlesBg,
        },
        explosion: explosionImg,
        loaded: true
      };
    };

    loadImages();
  }, []);

  // Enhanced Spawn Functions with new obstacle types and power-ups
  const spawnObstacle = useCallback((now: number, canvasWidth: number) => {
    const gameModeConfig = GAME_CONFIG.GAME_MODES[gameMode];
    const lane = Math.random() > 0.5 ? Lane.RIGHT : Lane.LEFT;
    
    // Determine obstacle type based on chances and game mode
    let obstacleType = ObstacleType.STATIC;
    const rand = Math.random();
    
    if (rand < GAME_CONFIG.EXPLOSIVE_OBSTACLE_CHANCE * gameModeConfig.obstacleFrequency) {
      obstacleType = ObstacleType.EXPLOSIVE;
    } else if (rand < (GAME_CONFIG.EXPLOSIVE_OBSTACLE_CHANCE + GAME_CONFIG.MOVING_OBSTACLE_CHANCE) * gameModeConfig.obstacleFrequency) {
      obstacleType = ObstacleType.MOVING;
    } else if (rand < (GAME_CONFIG.EXPLOSIVE_OBSTACLE_CHANCE + GAME_CONFIG.MOVING_OBSTACLE_CHANCE + GAME_CONFIG.SPINNING_OBSTACLE_CHANCE) * gameModeConfig.obstacleFrequency) {
      obstacleType = ObstacleType.SPINNING;
    }
    
    const spriteIndex = Math.floor(Math.random() * GAME_CONFIG.ASSETS.OBSTACLES.length);

    const obstacle: Obstacle = {
      id: Math.random().toString(36).substr(2, 9),
      y: -200,
      lane: lane,
      type: obstacleType,
      speedOffset: 0,
      spriteIndex: spriteIndex,
      passed: false,
      rotation: obstacleType === ObstacleType.SPINNING ? 0 : undefined,
      moveDirection: obstacleType === ObstacleType.MOVING ? (Math.random() > 0.5 ? 1 : -1) : undefined,
      moveSpeed: obstacleType === ObstacleType.MOVING ? 2 : undefined,
      originalLane: obstacleType === ObstacleType.MOVING ? lane : undefined,
    };

    stateRef.current.obstacles.push(obstacle);
    stateRef.current.lastSpawnTime = now;

    // Spawn coin with obstacle sometimes (enhanced chance)
    if (Math.random() < GAME_CONFIG.COIN_SPAWN_CHANCE * gameModeConfig.powerUpFrequency) {
      spawnCoin(lane === Lane.LEFT ? Lane.RIGHT : Lane.LEFT);
    }
  }, [gameMode]);

  const spawnCoin = (lane: Lane) => {
    const coin: Coin = {
      id: Math.random().toString(36).substr(2, 9),
      x: 0,
      y: -150,
      lane: lane,
      collected: false,
    };
    stateRef.current.coins.push(coin);
  };

  const spawnPowerUp = (canvasWidth: number) => {
    const gameModeConfig = GAME_CONFIG.GAME_MODES[gameMode];
    const types = Object.values(PowerUpType).filter(type => player.unlockedPowerUps.includes(type));
    if (types.length === 0) return;
    
    // Determine rarity
    const rand = Math.random();
    let rarity: 'common' | 'rare' | 'epic' | 'legendary' = 'common';
    
    if (rand < GAME_CONFIG.POWERUP_RARITY_CHANCES.legendary) {
      rarity = 'legendary';
    } else if (rand < GAME_CONFIG.POWERUP_RARITY_CHANCES.legendary + GAME_CONFIG.POWERUP_RARITY_CHANCES.epic) {
      rarity = 'epic';
    } else if (rand < GAME_CONFIG.POWERUP_RARITY_CHANCES.legendary + GAME_CONFIG.POWERUP_RARITY_CHANCES.epic + GAME_CONFIG.POWERUP_RARITY_CHANCES.rare) {
      rarity = 'rare';
    }
    
    const type = types[Math.floor(Math.random() * types.length)];

    const powerUp: PowerUp = {
      id: Math.random().toString(36).substr(2, 9),
      x: canvasWidth / 2,
      y: -150,
      type: type,
      collected: false,
      rarity: rarity,
      glowIntensity: rarity === 'legendary' ? 30 : rarity === 'epic' ? 25 : rarity === 'rare' ? 20 : 15,
    };
    stateRef.current.powerUps.push(powerUp);
  };

  const createParticles = (x: number, y: number, color: string, count: number = GAME_CONFIG.PARTICLE_COUNT_COLLISION, type: 'normal' | 'trail' | 'explosion' | 'collect' = 'normal') => {
    for (let i = 0; i < count; i++) {
      stateRef.current.particles.push({
        id: Math.random().toString(),
        x,
        y,
        vx: (Math.random() - 0.5) * (type === 'explosion' ? 25 : 15),
        vy: (Math.random() - 0.5) * (type === 'explosion' ? 25 : 15) - (type === 'explosion' ? 0 : 5),
        life: 1.0,
        color,
        size: Math.random() * (type === 'explosion' ? 8 : 5) + (type === 'explosion' ? 3 : 2),
        alpha: 1.0,
        type: type,
        gravity: type === 'explosion' ? 0.1 : 0.3,
        fadeRate: type === 'explosion' ? 1.5 : 2,
      });
    }
  };

  const triggerScreenShake = (intensity: number = GAME_CONFIG.SCREEN_SHAKE_INTENSITY) => {
    stateRef.current.screenShake = {
      x: 0,
      y: 0,
      intensity,
      duration: GAME_CONFIG.SCREEN_SHAKE_DURATION
    };
  };

  const createExplosion = (x: number, y: number) => {
    stateRef.current.explosions.push({
      x,
      y,
      radius: 10,
      alpha: 1.0,
    });
    createParticles(x, y, GAME_CONFIG.COLORS.NEON_ORANGE, 40, 'explosion');
    createParticles(x, y, GAME_CONFIG.COLORS.NEON_RED, 30, 'explosion');
    createParticles(x, y, GAME_CONFIG.COLORS.NEON_YELLOW, 20, 'explosion');
  };

  const hexToRgba = (hex: string, alpha = 1) => {
    const sanitized = hex.replace('#', '');
    const bigint = parseInt(sanitized, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const drawNeonObstacle = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, type: ObstacleType) => {
    ctx.save();
    const colorMap: Record<ObstacleType, string> = {
      [ObstacleType.STATIC]: GAME_CONFIG.COLORS.NEON_PINK,
      [ObstacleType.MOVING]: GAME_CONFIG.COLORS.NEON_ORANGE,
      [ObstacleType.DOUBLE]: GAME_CONFIG.COLORS.NEON_GREEN,
      [ObstacleType.SPINNING]: GAME_CONFIG.COLORS.NEON_PURPLE,
      [ObstacleType.EXPLOSIVE]: GAME_CONFIG.COLORS.NEON_RED,
    };
    const color = colorMap[type] || GAME_CONFIG.COLORS.OBSTACLE;
    const gradient = ctx.createLinearGradient(x - size / 2, y - size / 2, x + size / 2, y + size / 2);
    gradient.addColorStop(0, hexToRgba(color, 0.8));
    gradient.addColorStop(1, hexToRgba(color, 0.2));
    ctx.fillStyle = gradient;
    ctx.shadowBlur = 25;
    ctx.shadowColor = hexToRgba(color, 0.7);

    ctx.beginPath();
    if (type === ObstacleType.SPINNING) {
      ctx.moveTo(x, y - size / 2);
      ctx.lineTo(x + size / 2, y);
      ctx.lineTo(x, y + size / 2);
      ctx.lineTo(x - size / 2, y);
    } else if (type === ObstacleType.MOVING || type === ObstacleType.DOUBLE) {
      const radius = size * 0.2;
      ctx.moveTo(x - size / 2 + radius, y - size / 2);
      ctx.lineTo(x + size / 2 - radius, y - size / 2);
      ctx.quadraticCurveTo(x + size / 2, y - size / 2, x + size / 2, y - size / 2 + radius);
      ctx.lineTo(x + size / 2, y + size / 2 - radius);
      ctx.quadraticCurveTo(x + size / 2, y + size / 2, x + size / 2 - radius, y + size / 2);
      ctx.lineTo(x - size / 2 + radius, y + size / 2);
      ctx.quadraticCurveTo(x - size / 2, y + size / 2, x - size / 2, y + size / 2 - radius);
      ctx.lineTo(x - size / 2, y - size / 2 + radius);
      ctx.quadraticCurveTo(x - size / 2, y - size / 2, x - size / 2 + radius, y - size / 2);
    } else {
      ctx.arc(x, y, size / 2, 0, Math.PI * 2);
    }
    ctx.closePath();
    ctx.fill();

    ctx.lineWidth = 3;
    ctx.strokeStyle = hexToRgba('#ffffff', 0.25);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.restore();
  };

  const drawNeonCoin = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
    ctx.save();
    const gradient = ctx.createRadialGradient(x, y, size * 0.2, x, y, size);
    gradient.addColorStop(0, '#fff2b0');
    gradient.addColorStop(0.5, '#ffd400');
    gradient.addColorStop(1, '#ffa600');
    ctx.fillStyle = gradient;
    ctx.shadowBlur = 15;
    ctx.shadowColor = hexToRgba(GAME_CONFIG.COLORS.COIN_GOLD, 0.8);
    ctx.beginPath();
    ctx.ellipse(x, y, size, size * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = hexToRgba('#ffffff', 0.6);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.restore();
  };

  const hasActivePowerUp = (type: PowerUpType): boolean => {
    return activePowerUps.some(p => p.type === type);
  };

  const resetGame = () => {
    const gameModeConfig = GAME_CONFIG.GAME_MODES[gameMode];
    
    stateRef.current = {
      playerLane: Lane.LEFT,
      playerX: 0,
      obstacles: [],
      powerUps: [],
      coins: [],
      particles: [],
      speedMultiplier: gameModeConfig.speedMultiplier,
      lastSpawnTime: 0,
      lastPowerUpSpawn: 0,
      lastDifficultyIncrease: 0,
      startTime: performance.now(),
      score: 0,
      coinsCollected: 0,
      gameActive: true,
      playerFrame: 0,
      playerFrameTimer: 0,
      bgOffset: { far: 0, mid: 0, close: 0, particles: 0 },
      screenShake: { x: 0, y: 0, intensity: 0, duration: 0 },
      flashEffect: 0,
      distance: 0,
      powerUpsCollected: 0,
      obstaclesDodged: 0,
      maxCombo: 0,
      playerTrail: [],
      explosions: [],
      backgroundParticles: Array.from({ length: 20 }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        speed: Math.random() * 2 + 0.5,
        size: Math.random() * 3 + 1,
        alpha: Math.random() * 0.5 + 0.2,
      })),
    };
    setScore(0);
    setCoins(0);
    setCombo({ count: 0, multiplier: 1, lastDodgeTime: 0 });
    setActivePowerUps([]);
  };

  // Main Animation Loop
  const animate = useCallback((time: number) => {
    if (previousTimeRef.current === undefined) {
      previousTimeRef.current = time;
    }

    const deltaTime = (time - previousTimeRef.current) / 1000;
    previousTimeRef.current = time;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    if (canvas && ctx && containerRef.current) {
      const width = canvas.width;
      const height = canvas.height;

      // Update screen shake
      if (stateRef.current.screenShake.duration > 0) {
        stateRef.current.screenShake.duration -= deltaTime * 1000;
        const shake = stateRef.current.screenShake.intensity;
        stateRef.current.screenShake.x = (Math.random() - 0.5) * shake;
        stateRef.current.screenShake.y = (Math.random() - 0.5) * shake;
      } else {
        stateRef.current.screenShake.x = 0;
        stateRef.current.screenShake.y = 0;
      }

      // Flash effect decay
      if (stateRef.current.flashEffect > 0) {
        stateRef.current.flashEffect -= deltaTime * 2;
      }

      // Apply screen shake
      ctx.save();
      ctx.translate(stateRef.current.screenShake.x, stateRef.current.screenShake.y);

      // Stylized Runway Background
      const speedFactor = stateRef.current.speedMultiplier;
      const horizonY = height * 0.35;

      // Base gradient
      const skyGradient = ctx.createLinearGradient(0, 0, 0, height);
      skyGradient.addColorStop(0, '#050313');
      skyGradient.addColorStop(0.35, '#090f2e');
      skyGradient.addColorStop(0.7, '#03040c');
      skyGradient.addColorStop(1, '#010109');
      ctx.fillStyle = skyGradient;
      ctx.fillRect(0, 0, width, height);

      // Horizon glow
      const horizonGlow = ctx.createRadialGradient(width / 2, horizonY, height * 0.02, width / 2, horizonY, height * 0.6);
      horizonGlow.addColorStop(0, 'rgba(0, 243, 255, 0.4)');
      horizonGlow.addColorStop(0.4, 'rgba(0, 243, 255, 0.1)');
      horizonGlow.addColorStop(1, 'rgba(0, 243, 255, 0)');
      ctx.fillStyle = horizonGlow;
      ctx.fillRect(0, 0, width, height);

      // Lane surfaces
      const laneCenters = [width * 0.25, width * 0.75];
      const laneWidth = width * 0.28;
      laneCenters.forEach((center) => {
        const laneGradient = ctx.createLinearGradient(center - laneWidth / 2, horizonY, center + laneWidth / 2, height);
        laneGradient.addColorStop(0, 'rgba(0, 243, 255, 0.05)');
        laneGradient.addColorStop(1, 'rgba(0, 243, 255, 0.2)');
        ctx.fillStyle = laneGradient;
        ctx.fillRect(center - laneWidth / 2, horizonY, laneWidth, height - horizonY);
      });

      // Animated scanline highlight
      const scanY = horizonY + (time * 0.2 * speedFactor) % (height - horizonY);
      const scanGradient = ctx.createLinearGradient(0, scanY - 20, 0, scanY + 20);
      scanGradient.addColorStop(0, 'rgba(0, 243, 255, 0)');
      scanGradient.addColorStop(0.5, 'rgba(0, 243, 255, 0.15)');
      scanGradient.addColorStop(1, 'rgba(0, 243, 255, 0)');
      ctx.fillStyle = scanGradient;
      ctx.fillRect(0, scanY - 20, width, 40);

      // Perspective grid
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';

      const gridLines = 14;
      for (let i = 0; i < gridLines; i++) {
        const t = i / gridLines;
        const eased = t * t;
        const y = horizonY + (height - horizonY) * eased;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const verticalLines = 6;
      for (let i = -verticalLines; i <= verticalLines; i++) {
        const offset = i / verticalLines;
        ctx.beginPath();
        ctx.moveTo(width / 2 + offset * width * 0.05, horizonY);
        ctx.lineTo(width / 2 + offset * width * 0.2, height);
        ctx.stroke();
      }

      // Center lane divider (dashed)
      ctx.strokeStyle = 'rgba(0, 243, 255, 0.45)';
      ctx.lineWidth = 2;
      ctx.setLineDash([height * 0.04, height * 0.04]);
      ctx.lineDashOffset = (time * 0.35 * speedFactor) % (height * 0.08);
      ctx.beginPath();
      ctx.moveTo(width / 2, horizonY);
      ctx.lineTo(width / 2, height);
      ctx.stroke();
      ctx.setLineDash([]);

      // Side glows
      const gradientLeft = ctx.createLinearGradient(0, 0, width * 0.15, 0);
      gradientLeft.addColorStop(0, 'rgba(0, 243, 255, 0.12)');
      gradientLeft.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradientLeft;
      ctx.fillRect(0, 0, width * 0.15, height);

      const gradientRight = ctx.createLinearGradient(width, 0, width * 0.85, 0);
      gradientRight.addColorStop(0, 'rgba(0, 243, 255, 0.12)');
      gradientRight.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradientRight;
      ctx.fillRect(width * 0.85, 0, width * 0.15, height);

      // Player dimensions
      const playerW = width * GAME_CONFIG.PLAYER_SIZE_RATIO;
      const playerH = playerW * GAME_CONFIG.PLAYER_ASPECT_RATIO;
      const playerY = height * (0.75); // Position player at 75% from top (near bottom)

      // Animate player frames
      stateRef.current.playerFrameTimer += deltaTime;
      if (stateRef.current.playerFrameTimer >= 1 / GAME_CONFIG.ANIMATION_FPS) {
        stateRef.current.playerFrame = (stateRef.current.playerFrame + 1) % GAME_CONFIG.ASSETS.PLAYER.length;
        stateRef.current.playerFrameTimer = 0;
      }

      if (gameState === GameState.PLAYING) {
        const gameModeConfig = GAME_CONFIG.GAME_MODES[gameMode];
        const slowMotionFactor = hasActivePowerUp(PowerUpType.SLOW_MOTION) ? GAME_CONFIG.POWERUP_EFFECTS.SLOW_MOTION_FACTOR : 1;
        
        // Update difficulty
        if (time - stateRef.current.lastDifficultyIncrease > GAME_CONFIG.SPEED_INTERVAL) {
          if (stateRef.current.speedMultiplier < GAME_CONFIG.MAX_SPEED_MULTIPLIER) {
            stateRef.current.speedMultiplier += 0.2 * gameModeConfig.speedMultiplier;
            stateRef.current.lastDifficultyIncrease = time;
          }
        }

        // Update score with multipliers
        let scoreMultiplier = combo.multiplier;
        if (hasActivePowerUp(PowerUpType.SCORE_MULTIPLIER)) {
          scoreMultiplier *= GAME_CONFIG.POWERUP_EFFECTS.SCORE_MULTIPLIER_VALUE;
        }
        const scoreBonus = scoreMultiplier;
        stateRef.current.score += deltaTime * 10 * stateRef.current.speedMultiplier * scoreBonus * slowMotionFactor;
        stateRef.current.distance += deltaTime * 100 * stateRef.current.speedMultiplier * slowMotionFactor;
        setScore(Math.floor(stateRef.current.score));

        // Update power-ups timer
        const updatedPowerUps = activePowerUps.filter(p => p.endTime > time);
        if (updatedPowerUps.length !== activePowerUps.length) {
          setActivePowerUps(updatedPowerUps);
        }

        // Spawn obstacles
        const currentSpawnRate = Math.max(GAME_CONFIG.SPAWN_RATE_MIN, (GAME_CONFIG.SPAWN_RATE_INITIAL / stateRef.current.speedMultiplier) / gameModeConfig.obstacleFrequency);
        if (time - stateRef.current.lastSpawnTime > currentSpawnRate / slowMotionFactor) {
          spawnObstacle(time, width);
        }

        // Spawn power-ups
        if (time - stateRef.current.lastPowerUpSpawn > GAME_CONFIG.POWERUP_SPAWN_INTERVAL / gameModeConfig.powerUpFrequency / slowMotionFactor) {
          spawnPowerUp(width);
          stateRef.current.lastPowerUpSpawn = time;
        }

        // Calculate speeds
        const basePixelSpeed = height * 0.6;
        const boostMult = hasActivePowerUp(PowerUpType.BOOST) ? GAME_CONFIG.POWERUP_EFFECTS.BOOST_MULTIPLIER : 1;
        const currentSpeed = basePixelSpeed * stateRef.current.speedMultiplier * boostMult * slowMotionFactor;

        // Update player position
        const targetX = stateRef.current.playerLane === Lane.LEFT ? width * 0.25 : width * 0.75;
        stateRef.current.playerX += (targetX - stateRef.current.playerX) * GAME_CONFIG.LANE_TRANSITION_SPEED * deltaTime;

        // Update player trail
        stateRef.current.playerTrail.push({
          x: stateRef.current.playerX,
          y: playerY,
          alpha: 0.6,
        });
        if (stateRef.current.playerTrail.length > GAME_CONFIG.PLAYER_TRAIL_LENGTH) {
          stateRef.current.playerTrail.shift();
        }
        stateRef.current.playerTrail.forEach(trail => {
          trail.alpha -= deltaTime * 2;
        });
        stateRef.current.playerTrail = stateRef.current.playerTrail.filter(trail => trail.alpha > 0);

        // Update background particles
        stateRef.current.backgroundParticles.forEach(particle => {
          particle.y += particle.speed * currentSpeed * deltaTime * 0.001;
          if (particle.y > height + 50) {
            particle.y = -50;
            particle.x = Math.random() * width;
          }
        });

        // Update and draw obstacles
        for (let i = stateRef.current.obstacles.length - 1; i >= 0; i--) {
          const obs = stateRef.current.obstacles[i];
          
          // Update obstacle position
          obs.y += currentSpeed * deltaTime;

          // Handle moving obstacles
          if (obs.type === ObstacleType.MOVING && obs.moveDirection && obs.moveSpeed) {
            const moveAmount = obs.moveSpeed * deltaTime * 100;
            const currentLane = obs.lane;
            
            if (obs.moveDirection > 0 && currentLane === Lane.LEFT) {
              obs.lane = Lane.RIGHT;
              obs.moveDirection = 0;
            } else if (obs.moveDirection < 0 && currentLane === Lane.RIGHT) {
              obs.lane = Lane.LEFT;
              obs.moveDirection = 0;
            }
          }

          // Handle spinning obstacles
          if (obs.type === ObstacleType.SPINNING && obs.rotation !== undefined) {
            obs.rotation += GAME_CONFIG.OBSTACLE_ROTATION_SPEED;
          }

          const obsW = playerW * 1.2;
          const obsH = obsW;
          const obsX = obs.lane === Lane.LEFT ? width * 0.25 : width * 0.75;

          // Check for passed obstacles (for combo)
          if (!obs.passed && obs.y > playerY + playerH / 2) {
            obs.passed = true;
            stateRef.current.obstaclesDodged++;
            
            if (obs.lane === stateRef.current.playerLane) {
              // Near miss - didn't hit but was in same lane
              const dist = Math.abs(obs.y - playerY);
              if (dist < GAME_CONFIG.NEAR_MISS_DISTANCE) {
                stateRef.current.score += GAME_CONFIG.NEAR_MISS_BONUS;
                createParticles(stateRef.current.playerX, playerY, GAME_CONFIG.COLORS.NEON_GREEN, 10, 'collect');
              }
            } else {
              // Successfully dodged
              const newCount = combo.count + 1;
              stateRef.current.maxCombo = Math.max(stateRef.current.maxCombo, newCount);
              let newMult = 1;
              if (newCount >= GAME_CONFIG.COMBO_THRESHOLDS.TIER5) newMult = 10;
              else if (newCount >= GAME_CONFIG.COMBO_THRESHOLDS.TIER4) newMult = 8;
              else if (newCount >= GAME_CONFIG.COMBO_THRESHOLDS.TIER3) newMult = 5;
              else if (newCount >= GAME_CONFIG.COMBO_THRESHOLDS.TIER2) newMult = 3;
              else if (newCount >= GAME_CONFIG.COMBO_THRESHOLDS.TIER1) newMult = 2;

              setCombo({ count: newCount, multiplier: newMult, lastDodgeTime: time });

              if ([5, 10, 20, 35, 50].includes(newCount)) {
                playSound('combo');
              }
            }
          }

          // Collision detection
          if (!hasActivePowerUp(PowerUpType.SHIELD) && !hasActivePowerUp(PowerUpType.INVINCIBILITY)) {
            const pL = stateRef.current.playerX - playerW / 3;
            const pR = stateRef.current.playerX + playerW / 3;
            const pT = playerY - playerH / 3;
            const pB = playerY + playerH / 2;

            const oL = obsX - obsW / 2;
            const oR = obsX + obsW / 2;
            const oT = obs.y - obsH / 2;
            const oB = obs.y + obsH / 2;

            const margin = playerW * 0.1;

            if (
              pL + margin < oR - margin &&
              pR - margin > oL + margin &&
              pT + margin < oB - margin &&
              pB - margin > oT + margin
            ) {
              // CRASH
              if (obs.type === ObstacleType.EXPLOSIVE) {
                createExplosion(obsX, obs.y);
                playSound('explosion');
              } else {
                createParticles(stateRef.current.playerX, playerY, GAME_CONFIG.COLORS.PLAYER, GAME_CONFIG.PARTICLE_COUNT_COLLISION, 'explosion');
                createParticles(obsX, obs.y, GAME_CONFIG.COLORS.OBSTACLE, GAME_CONFIG.PARTICLE_COUNT_COLLISION, 'explosion');
              }
              triggerScreenShake();
              
              const playTime = (time - stateRef.current.startTime) / 1000;
              onGameEnd(
                Math.floor(stateRef.current.score),
                stateRef.current.coinsCollected,
                stateRef.current.maxCombo,
                Math.floor(stateRef.current.distance),
                stateRef.current.powerUpsCollected,
                stateRef.current.obstaclesDodged,
                playTime
              );
              
              setGameState(GameState.GAME_OVER);
              saveHighScore(Math.floor(stateRef.current.score));
              setHighScore(getHighScore());
              addCoins(stateRef.current.coinsCollected);
              playSound('crash');
              stateRef.current.gameActive = false;
            }
          }

          if (obs.y > height + 100) {
            stateRef.current.obstacles.splice(i, 1);
          }
        }

        // Update and draw power-ups
        for (let i = stateRef.current.powerUps.length - 1; i >= 0; i--) {
          const pu = stateRef.current.powerUps[i];
          pu.y += currentSpeed * deltaTime * 0.8;

          const puSize = width * GAME_CONFIG.POWERUP_SIZE_RATIO;

          // Check collection
          const dist = Math.hypot(pu.x - stateRef.current.playerX, pu.y - playerY);
          if (!pu.collected && dist < puSize * 2.5) {
            pu.collected = true;
            stateRef.current.powerUpsCollected++;
            
            // Enhanced collection effects based on rarity
            const particleCount = pu.rarity === 'legendary' ? 30 : pu.rarity === 'epic' ? 25 : pu.rarity === 'rare' ? 20 : 15;
            const particleColor = pu.rarity === 'legendary' ? GAME_CONFIG.COLORS.RARITY_LEGENDARY :
                               pu.rarity === 'epic' ? GAME_CONFIG.COLORS.RARITY_EPIC :
                               pu.rarity === 'rare' ? GAME_CONFIG.COLORS.RARITY_RARE :
                               GAME_CONFIG.COLORS.NEON_YELLOW;
            
            createParticles(pu.x, pu.y, particleColor, particleCount, 'collect');
            playSound('powerup');
            stateRef.current.flashEffect = 0.3;

            // Apply power-up duration upgrades
            let duration = GAME_CONFIG.POWERUP_DURATIONS[pu.type];
            if (pu.type === PowerUpType.SHIELD) {
              duration *= (1 + player.upgrades.shieldDuration * 0.2);
            }

            setActivePowerUps([...activePowerUps, { type: pu.type, endTime: time + duration }]);
          }

          if (pu.y > height + 100) {
            stateRef.current.powerUps.splice(i, 1);
          }
        }

        // Update and draw coins
        for (let i = stateRef.current.coins.length - 1; i >= 0; i--) {
          const coin = stateRef.current.coins[i];
          const coinX = coin.lane === Lane.LEFT ? width * 0.25 : width * 0.75;

          // Magnet effect (enhanced)
          if (hasActivePowerUp(PowerUpType.MAGNET)) {
            const magnetRange = GAME_CONFIG.POWERUP_EFFECTS.MAGNET_RANGE * (1 + player.upgrades.magnetRange * 0.2);
            const distToPlayer = Math.hypot(coinX - stateRef.current.playerX, coin.y - playerY);
            if (distToPlayer < magnetRange) {
              const dx = stateRef.current.playerX - coinX;
              const dy = playerY - coin.y;
              const angle = Math.atan2(dy, dx);
              const magnetSpeed = GAME_CONFIG.COIN_MAGNET_SPEED * (1 + player.upgrades.magnetRange * 0.1);
              coin.x = coinX + Math.cos(angle) * distToPlayer * 0.1 * magnetSpeed * deltaTime;
              coin.y += Math.sin(angle) * distToPlayer * 0.1 * magnetSpeed * deltaTime;
              coin.magnetized = true;
              
              // Create trail effect for magnetized coins
              if (Math.random() < 0.3) {
                createParticles(coin.x || coinX, coin.y, GAME_CONFIG.COLORS.COIN_GOLD, 2, 'trail');
              }
            }
          }

          if (!coin.magnetized) {
            coin.y += currentSpeed * deltaTime * 0.9;
            coin.x = coinX;
          }

          const coinSize = width * GAME_CONFIG.COIN_SIZE_RATIO;
          const dist = Math.hypot((coin.x || coinX) - stateRef.current.playerX, coin.y - playerY);

          if (!coin.collected && dist < coinSize * 3) {
            coin.collected = true;
            stateRef.current.coinsCollected++;
            
            // Apply coin multipliers
            let coinValue = GAME_CONFIG.COIN_VALUE;
            if (hasActivePowerUp(PowerUpType.DOUBLE_COINS)) {
              coinValue *= GAME_CONFIG.POWERUP_EFFECTS.DOUBLE_COINS_MULTIPLIER;
            }
            coinValue = Math.floor(coinValue * (1 + player.upgrades.coinMultiplier * 0.1));
            
            stateRef.current.score += coinValue * combo.multiplier;
            setCoins(stateRef.current.coinsCollected);
            createParticles(coin.x || coinX, coin.y, GAME_CONFIG.COLORS.COIN_GOLD, GAME_CONFIG.PARTICLE_COUNT_COIN, 'collect');
            playSound('coin');
            
            // Create collection burst effect
            for (let i = 0; i < 8; i++) {
              const angle = (Math.PI * 2 * i) / 8;
              const speed = 3;
              stateRef.current.particles.push({
                id: Math.random().toString(),
                x: coin.x || coinX,
                y: coin.y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1.0,
                color: GAME_CONFIG.COLORS.COIN_GOLD,
                size: 3,
                alpha: 1.0,
                type: 'collect',
                gravity: 0.1,
                fadeRate: 3,
              });
            }
          }

          if (coin.y > height + 100) {
            stateRef.current.coins.splice(i, 1);
          }
        }

        // Update particles
        for (let i = stateRef.current.particles.length - 1; i >= 0; i--) {
          const p = stateRef.current.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.gravity) p.vy += p.gravity;
          p.life -= deltaTime * (p.fadeRate || 2);
          if (p.alpha) p.alpha = p.life;
          if (p.life <= 0) stateRef.current.particles.splice(i, 1);
        }

        // Update explosions
        for (let i = stateRef.current.explosions.length - 1; i >= 0; i--) {
          const explosion = stateRef.current.explosions[i];
          explosion.radius += deltaTime * 100;
          explosion.alpha -= deltaTime * 2;
          if (explosion.alpha <= 0) {
            stateRef.current.explosions.splice(i, 1);
          }
        }

        // Draw background particles layer
        if (assetsRef.current.backgrounds.particles && assetsRef.current.backgrounds.particles.complete) {
          const particlesBg = assetsRef.current.backgrounds.particles;
          const particlesOffset = stateRef.current.bgOffset.particles % height;
          ctx.globalAlpha = 0.1;
          ctx.drawImage(particlesBg, 0, particlesOffset - height, width, height);
          ctx.drawImage(particlesBg, 0, particlesOffset, width, height);
          ctx.globalAlpha = 1.0;
        }

        // Draw animated background particles
        stateRef.current.backgroundParticles.forEach(particle => {
          ctx.globalAlpha = particle.alpha;
          ctx.fillStyle = GAME_CONFIG.COLORS.NEON_CYAN;
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1.0;

        // Draw explosions
        stateRef.current.explosions.forEach(explosion => {
          ctx.globalAlpha = explosion.alpha;
          const gradient = ctx.createRadialGradient(explosion.x, explosion.y, 0, explosion.x, explosion.y, explosion.radius);
          gradient.addColorStop(0, GAME_CONFIG.COLORS.NEON_YELLOW);
          gradient.addColorStop(0.4, GAME_CONFIG.COLORS.NEON_ORANGE);
          gradient.addColorStop(0.8, GAME_CONFIG.COLORS.NEON_RED);
          gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(explosion.x, explosion.y, explosion.radius, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1.0;

        // Draw obstacles (enhanced with new types)
        stateRef.current.obstacles.forEach(obs => {
          const obsW = playerW * 1.2;
          const obsH = obsW;
          const obsX = obs.lane === Lane.LEFT ? width * 0.25 : width * 0.75;

          const img = assetsRef.current.obstacles[obs.spriteIndex];

          if (assetsRef.current.loaded && img && img.complete && img.naturalWidth > 0) {
            ctx.save();
            
            // Apply rotation for spinning obstacles
            if (obs.type === ObstacleType.SPINNING && obs.rotation !== undefined) {
              ctx.translate(obsX, obs.y);
              ctx.rotate(obs.rotation);
              ctx.translate(-obsX, -obs.y);
            }
            
            // Enhanced glow effects based on obstacle type
            if (obs.type === ObstacleType.EXPLOSIVE) {
              ctx.shadowBlur = 25;
              ctx.shadowColor = GAME_CONFIG.COLORS.NEON_RED;
            } else if (obs.type === ObstacleType.MOVING) {
              ctx.shadowBlur = 20;
              ctx.shadowColor = GAME_CONFIG.COLORS.NEON_ORANGE;
            } else if (obs.type === ObstacleType.SPINNING) {
              ctx.shadowBlur = 20;
              ctx.shadowColor = GAME_CONFIG.COLORS.NEON_PURPLE;
            } else {
              ctx.shadowBlur = 15;
              ctx.shadowColor = GAME_CONFIG.COLORS.OBSTACLE;
            }

            const drawW = obsW * 1.5;
            const drawH = drawW * (img.naturalHeight / img.naturalWidth);

            ctx.drawImage(img, obsX - drawW / 2, obs.y - drawH / 2, drawW, drawH);
            ctx.restore();
          } else {
            drawNeonObstacle(ctx, obsX, obs.y, obsW * 1.1, obs.type);
          }
        });

        // Draw power-ups (enhanced with rarity system)
        stateRef.current.powerUps.forEach(pu => {
          if (pu.collected) return;

          const puSize = width * GAME_CONFIG.POWERUP_SIZE_RATIO;
          const img = assetsRef.current.powerups[pu.type];

          const pulseScale = 1 + Math.sin(time * 0.005) * 0.1;
          const rarityColor = pu.rarity === 'legendary' ? GAME_CONFIG.COLORS.RARITY_LEGENDARY :
                            pu.rarity === 'epic' ? GAME_CONFIG.COLORS.RARITY_EPIC :
                            pu.rarity === 'rare' ? GAME_CONFIG.COLORS.RARITY_RARE :
                            GAME_CONFIG.COLORS.RARITY_COMMON;

          if (assetsRef.current.loaded && img && img.complete && img.naturalWidth > 0) {
            ctx.save();
            ctx.translate(pu.x, pu.y);
            ctx.scale(pulseScale, pulseScale);
            
            // Enhanced glow based on rarity
            ctx.shadowBlur = pu.glowIntensity || 20;
            ctx.shadowColor = rarityColor;
            
            // Draw outer glow ring for rare+ power-ups
            if (pu.rarity === 'epic' || pu.rarity === 'legendary') {
              ctx.strokeStyle = rarityColor;
              ctx.lineWidth = 2;
              ctx.globalAlpha = 0.5 + Math.sin(time * 0.01) * 0.3;
              ctx.beginPath();
              ctx.arc(0, 0, puSize * 1.5, 0, Math.PI * 2);
              ctx.stroke();
              ctx.globalAlpha = 1.0;
            }
            
            ctx.drawImage(img, -puSize, -puSize, puSize * 2, puSize * 2);
            ctx.restore();
          } else {
            // Fallback rendering with enhanced effects
            ctx.save();
            ctx.translate(pu.x, pu.y);
            ctx.scale(pulseScale, pulseScale);
            ctx.shadowBlur = pu.glowIntensity || 20;
            ctx.shadowColor = rarityColor;
            ctx.beginPath();
            ctx.arc(0, 0, puSize * pulseScale, 0, Math.PI * 2);
            ctx.fillStyle = rarityColor;
            ctx.fill();
            
            // Draw inner symbol
            ctx.fillStyle = '#ffffff';
            ctx.font = `${puSize}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const symbols = {
              [PowerUpType.SHIELD]: '🛡️',
              [PowerUpType.MAGNET]: '🧲',
              [PowerUpType.BOOST]: '⚡',
              [PowerUpType.SLOW_MOTION]: '🕐',
              [PowerUpType.DOUBLE_COINS]: '💰',
              [PowerUpType.INVINCIBILITY]: '⭐',
              [PowerUpType.SCORE_MULTIPLIER]: '🎯',
            };
            ctx.fillText(symbols[pu.type] || '?', 0, 0);
            ctx.restore();
          }
        });

        // Draw coins
        stateRef.current.coins.forEach(coin => {
          if (coin.collected) return;

          const coinX = coin.x !== undefined ? coin.x : (coin.lane === Lane.LEFT ? width * 0.25 : width * 0.75);
          const coinSize = width * GAME_CONFIG.COIN_SIZE_RATIO;
          const img = assetsRef.current.coin;

          if (assetsRef.current.loaded && img && img.complete && img.naturalWidth > 0) {
            const spin = Math.sin(time * GAME_CONFIG.COIN_SPIN_SPEED * 1000 + parseInt(coin.id, 36)) * 0.5 + 0.5;
            const scaleX = 1 - spin * 0.5;
            ctx.save();
            ctx.translate(coinX, coin.y);
            ctx.scale(scaleX, 1);
            ctx.drawImage(img, -coinSize, -coinSize, coinSize * 2, coinSize * 2);
            ctx.restore();
          } else {
            drawNeonCoin(ctx, coinX, coin.y, coinSize);
          }
        });

        // Draw player (enhanced with trail effects)
        const playerImg = assetsRef.current.player[stateRef.current.playerFrame];

        // Draw player trail
        stateRef.current.playerTrail.forEach((trail, index) => {
          ctx.globalAlpha = trail.alpha * 0.3;
          ctx.fillStyle = GAME_CONFIG.COLORS.PLAYER;
          const trailSize = playerW * (0.8 - index * 0.05);
          ctx.beginPath();
          ctx.arc(trail.x, trail.y, trailSize / 2, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1.0;

        // Invincibility effect
        if (hasActivePowerUp(PowerUpType.INVINCIBILITY)) {
          ctx.beginPath();
          ctx.arc(stateRef.current.playerX, playerY, playerW * 2, 0, Math.PI * 2);
          const invincibleGrad = ctx.createRadialGradient(stateRef.current.playerX, playerY, 0, stateRef.current.playerX, playerY, playerW * 2);
          invincibleGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
          invincibleGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.3)');
          invincibleGrad.addColorStop(1, 'rgba(255, 255, 255, 0.6)');
          ctx.fillStyle = invincibleGrad;
          ctx.fill();
          ctx.strokeStyle = GAME_CONFIG.COLORS.NEON_YELLOW;
          ctx.lineWidth = 3;
          ctx.stroke();
        }

        // Shield effect (enhanced)
        if (hasActivePowerUp(PowerUpType.SHIELD)) {
          ctx.beginPath();
          ctx.arc(stateRef.current.playerX, playerY, playerW * 1.5, 0, Math.PI * 2);
          const shieldGrad = ctx.createRadialGradient(stateRef.current.playerX, playerY, 0, stateRef.current.playerX, playerY, playerW * 1.5);
          shieldGrad.addColorStop(0, 'rgba(0, 243, 255, 0)');
          shieldGrad.addColorStop(0.7, 'rgba(0, 243, 255, 0.3)');
          shieldGrad.addColorStop(1, 'rgba(0, 243, 255, 0.6)');
          ctx.fillStyle = shieldGrad;
          ctx.fill();
          ctx.strokeStyle = GAME_CONFIG.COLORS.NEON_CYAN;
          ctx.lineWidth = 2 + Math.sin(time * 0.01) * 1;
          ctx.stroke();
        }

        // Draw player with enhanced effects
        if (assetsRef.current.loaded && playerImg && playerImg.complete && playerImg.naturalWidth > 0) {
          ctx.shadowBlur = 20;
          ctx.shadowColor = GAME_CONFIG.COLORS.PLAYER;
          
          // Apply boost effect
          if (hasActivePowerUp(PowerUpType.BOOST)) {
            ctx.shadowBlur = 30;
            ctx.shadowColor = GAME_CONFIG.COLORS.NEON_ORANGE;
            // Add speed lines
            for (let i = 0; i < 3; i++) {
              ctx.strokeStyle = `rgba(255, 136, 0, ${0.3 - i * 0.1})`;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(stateRef.current.playerX - playerW / 2 + i * 10, playerY - playerH / 2 - 20);
              ctx.lineTo(stateRef.current.playerX - playerW / 2 + i * 10, playerY - playerH / 2);
              ctx.stroke();
            }
          }
          
          ctx.drawImage(
            playerImg,
            stateRef.current.playerX - playerW / 2,
            playerY - playerH / 2,
            playerW,
            playerH
          );
          ctx.shadowBlur = 0;
        } else {
          ctx.shadowBlur = 20;
          ctx.shadowColor = GAME_CONFIG.COLORS.PLAYER;
          ctx.fillStyle = GAME_CONFIG.COLORS.PLAYER;
          ctx.beginPath();
          ctx.moveTo(stateRef.current.playerX, playerY - playerH / 2);
          ctx.lineTo(stateRef.current.playerX + playerW / 2, playerY + playerH / 2);
          ctx.lineTo(stateRef.current.playerX, playerY + playerH / 3);
          ctx.lineTo(stateRef.current.playerX - playerW / 2, playerY + playerH / 2);
          ctx.closePath();
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        // Enhanced engine trail
        const trailColors = hasActivePowerUp(PowerUpType.BOOST) ? 
          ['rgba(255, 136, 0, 0.8)', 'rgba(255, 200, 0, 0.6)', 'rgba(255, 255, 0, 0.4)'] :
          ['rgba(0, 243, 255, 0.5)', 'rgba(0, 200, 255, 0.3)', 'rgba(0, 150, 255, 0.2)'];
        
        trailColors.forEach((color, index) => {
          ctx.fillStyle = color;
          ctx.beginPath();
          const trailFlicker = Math.random() * 10;
          const trailWidth = 8 - index * 2;
          ctx.moveTo(stateRef.current.playerX - trailWidth / 2, playerY + playerH / 2 - 10);
          ctx.lineTo(stateRef.current.playerX + trailWidth / 2, playerY + playerH / 2 - 10);
          ctx.lineTo(stateRef.current.playerX, playerY + playerH / 2 + 15 + trailFlicker + index * 5);
          ctx.fill();
        });

        // Draw particles (after player for proper layering)
        stateRef.current.particles.forEach(p => {
          ctx.globalAlpha = p.alpha || p.life;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1.0;
        });

      } else if (gameState === GameState.START) {
        // Idle animation
        stateRef.current.playerX = width * 0.5;

        const playerImg = assetsRef.current.player[0];

        if (assetsRef.current.loaded && playerImg && playerImg.complete && playerImg.naturalWidth > 0) {
          ctx.shadowBlur = 20;
          ctx.shadowColor = GAME_CONFIG.COLORS.PLAYER;
          ctx.drawImage(
            playerImg,
            stateRef.current.playerX - playerW / 2,
            playerY - playerH / 2,
            playerW,
            playerH
          );
          ctx.shadowBlur = 0;
        } else {
          ctx.shadowBlur = 20;
          ctx.shadowColor = GAME_CONFIG.COLORS.PLAYER;
          ctx.fillStyle = GAME_CONFIG.COLORS.PLAYER;
          ctx.beginPath();
          ctx.moveTo(stateRef.current.playerX, playerY - playerH / 2);
          ctx.lineTo(stateRef.current.playerX + playerW / 2, playerY + playerH / 2);
          ctx.lineTo(stateRef.current.playerX - playerW / 2, playerY + playerH / 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      // Flash effect
      if (stateRef.current.flashEffect > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${stateRef.current.flashEffect})`;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.restore();
    }

    requestRef.current = requestAnimationFrame(animate);
  }, [gameState, setGameState, setScore, setHighScore, setCoins, spawnObstacle, playSound, combo, setCombo, activePowerUps, setActivePowerUps, gameMode, onGameEnd, player]);

  // Initialize animation loop and audio
  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    
    // Resume audio context on first user interaction
    const handleUserInteraction = () => {
      soundManager.resumeAudioContext();
      document.removeEventListener('click', handleUserInteraction);
      document.removeEventListener('touchstart', handleUserInteraction);
    };
    
    document.addEventListener('click', handleUserInteraction);
    document.addEventListener('touchstart', handleUserInteraction);
    
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      document.removeEventListener('click', handleUserInteraction);
      document.removeEventListener('touchstart', handleUserInteraction);
    };
  }, [animate]);

  // Reset on game start
  useEffect(() => {
    if (gameState === GameState.PLAYING) {
      resetGame();
    }
  }, [gameState]);

  // Handle input (enhanced with mobile vibration feedback)
  const handleTap = () => {
    if (gameState === GameState.PLAYING) {
      stateRef.current.playerLane = stateRef.current.playerLane === Lane.LEFT ? Lane.RIGHT : Lane.LEFT;
      playSound('jump');
      
      // Create tap effect particles
      const canvas = canvasRef.current;
      if (canvas) {
        const playerY = canvas.height * 0.75;
        createParticles(stateRef.current.playerX, playerY, GAME_CONFIG.COLORS.NEON_CYAN, 5, 'collect');
      }
      
      // Mobile vibration if enabled
      if ('vibrate' in navigator) {
        try {
          const settings = JSON.parse(localStorage.getItem(GAME_CONFIG.STORAGE_KEY_SETTINGS) || '{}');
          if (settings.vibrationEnabled !== false) {
            navigator.vibrate(50);
          }
        } catch (e) {
          // Fallback: vibrate by default
          navigator.vibrate(50);
        }
      }
    }
  };

  // Canvas resize
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current && canvasRef.current) {
        canvasRef.current.width = containerRef.current.clientWidth;
        canvasRef.current.height = containerRef.current.clientHeight;
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
        handleTap();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  return (
    <div ref={containerRef} className="absolute inset-0 w-full h-full bg-gray-900">
      <canvas
        ref={canvasRef}
        className="block w-full h-full cursor-pointer touch-manipulation"
        onMouseDown={handleTap}
        onTouchStart={() => handleTap()}
      />
    </div>
  );
};