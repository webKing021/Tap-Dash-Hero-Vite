import React, { useState, useEffect } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { Button } from './components/Button';
import { PowerUpIndicator } from './components/PowerUpIndicator';
import { ComboDisplay } from './components/ComboDisplay';
import { PauseMenu } from './components/PauseMenu';
import { GameState, ComboState, ActivePowerUp } from './types';
import { getHighScore, getPlayer, getSettings, checkAchievements, addExperience, updateSettings } from './utils/storage';
import { GAME_CONFIG } from './constants';
import { soundManager } from './utils/soundManager';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [combo, setCombo] = useState<ComboState>({ count: 0, multiplier: 1, lastDodgeTime: 0 });
  const [activePowerUps, setActivePowerUps] = useState<ActivePowerUp[]>([]);
  const [player, setPlayer] = useState(getPlayer());
  const [settings, setSettings] = useState(getSettings());
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [newLevel, setNewLevel] = useState(1);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);

  useEffect(() => {
    setHighScore(getHighScore());
    setPlayer(getPlayer());
    setSettings(getSettings());
    
    // Initialize sound manager settings
    soundManager.setEnabled(getSettings().soundEnabled !== false);
    soundManager.setSfxVolume(0.7);
    soundManager.setMusicVolume(0.3);
  }, []);

  const handleGameEnd = (finalScore: number, finalCoins: number, maxCombo: number, distance: number, powerUpsCollected: number, obstaclesDodged: number, playTime: number) => {
    // Check for achievements
    const achievements = checkAchievements(
      {
        totalDistance: distance,
        totalCoins: finalCoins,
        totalGames: 1,
        maxCombo: maxCombo,
        totalPowerUpsCollected: powerUpsCollected,
        totalObstaclesDodged: obstaclesDodged,
        perfectGames: finalScore > 0 && gameState !== GameState.GAME_OVER ? 1 : 0,
        averageScore: finalScore,
        playTime: playTime,
      },
      finalScore,
      maxCombo
    );

    // Check for newly unlocked achievements
    const newlyUnlocked = achievements.filter(a => a.unlocked).map(a => a.id);
    if (newlyUnlocked.length > 0) {
      setUnlockedAchievements(newlyUnlocked);
    }

    // Add experience based on performance
    const expGained = Math.floor(finalScore / 10 + finalCoins * 2 + maxCombo * 5);
    const { leveledUp, newLevel: level } = addExperience(expGained);
    
    if (leveledUp) {
      setNewLevel(level);
      setShowLevelUp(true);
      setTimeout(() => setShowLevelUp(false), 3000);
    }

    setPlayer(getPlayer());
  };

  const startGame = () => {
    setGameState(GameState.PLAYING);
    setScore(0);
    setCoins(0);
    setCombo({ count: 0, multiplier: 1, lastDodgeTime: 0 });
    setActivePowerUps([]);
    setUnlockedAchievements([]);
    
    // Start background music
    soundManager.startBackgroundMusic();
  };

  const pauseGame = () => {
    setGameState(GameState.PAUSED);
    soundManager.stopMusic();
  };

  const resumeGame = () => {
    setGameState(GameState.PLAYING);
    soundManager.startBackgroundMusic();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && gameState === GameState.PLAYING) {
        pauseGame();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-slate-950 font-body select-none">
      {/* Game Layer */}
      <GameCanvas
        gameState={gameState}
        setGameState={setGameState}
        score={score}
        setScore={setScore}
        setHighScore={setHighScore}
        coins={coins}
        setCoins={setCoins}
        combo={combo}
        setCombo={setCombo}
        activePowerUps={activePowerUps}
        setActivePowerUps={setActivePowerUps}
        gameMode={settings.selectedGameMode}
        onGameEnd={handleGameEnd}
        player={player}
      />

      {/* UI Layer - HUD */}
      {gameState === GameState.PLAYING && (
        <>
          <div className="absolute top-0 left-0 w-full p-4 md:p-6 flex justify-between items-start z-10 pointer-events-none">
            <div className="flex flex-col gap-3">
              {/* Score */}
              <div className="flex flex-col backdrop-blur-md bg-black/30 px-4 py-2 rounded-lg border border-neon-cyan/20">
                <span className="text-neon-blue text-xs font-display tracking-widest opacity-80">SCORE</span>
                <span className="text-white text-3xl md:text-4xl font-display font-bold drop-shadow-[0_0_10px_rgba(0,243,255,0.8)]">
                  {score.toString().padStart(6, '0')}
                </span>
              </div>

              {/* Coins */}
              <div className="flex items-center gap-2 backdrop-blur-md bg-black/30 px-3 py-2 rounded-lg border border-yellow-500/20">
                <span className="text-2xl">🪙</span>
                <span className="text-neon-yellow text-xl font-display font-bold">
                  {coins}
                </span>
              </div>

              {/* Player Level */}
              <div className="flex flex-col backdrop-blur-md bg-black/30 px-3 py-2 rounded-lg border border-green-500/20">
                <span className="text-neon-green text-xs font-display tracking-widest opacity-80">LEVEL</span>
                <span className="text-white text-lg font-display font-bold">
                  {player.level}
                </span>
                <div className="w-full bg-black/50 rounded-full h-1 mt-1">
                  <div 
                    className="bg-gradient-to-r from-green-400 to-green-600 h-1 rounded-full transition-all duration-300"
                    style={{ width: `${(player.experience / player.experienceToNext) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-3">
              {/* Best Score */}
              <div className="backdrop-blur-md bg-black/30 px-3 py-1 rounded-lg border border-neon-pink/20">
                <span className="text-neon-pink text-xs font-display tracking-widest opacity-80">BEST</span>
                <span className="text-white text-lg md:text-xl font-display font-bold ml-2">
                  {highScore.toString().padStart(6, '0')}
                </span>
              </div>

              {/* Game Mode */}
              <div className="backdrop-blur-md bg-black/30 px-3 py-1 rounded-lg border border-purple-500/20">
                <span className="text-neon-purple text-xs font-display tracking-widest opacity-80">MODE</span>
                <span className="text-white text-lg font-display font-bold ml-2">
                  {GAME_CONFIG.GAME_MODES[settings.selectedGameMode].name}
                </span>
              </div>

              {/* Pause Button */}
              <button
                onClick={pauseGame}
                className="pointer-events-auto backdrop-blur-md bg-black/40 hover:bg-black/60 px-4 py-2 rounded-lg border border-white/20 transition-all text-white/80 hover:text-white text-sm font-display tracking-wider"
              >
                ⏸ PAUSE
              </button>
            </div>
          </div>

          {/* Combo Display */}
          <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
            <ComboDisplay combo={combo.count} multiplier={combo.multiplier} />
          </div>

          {/* Active Power-ups */}
          {activePowerUps.length > 0 && (
            <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-3 z-10 pointer-events-none px-4">
              {activePowerUps.map((powerUp, idx) => (
                <PowerUpIndicator
                  key={idx}
                  type={powerUp.type}
                  timeRemaining={powerUp.endTime - performance.now()}
                  duration={GAME_CONFIG.POWERUP_DURATIONS[powerUp.type]}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Pause Menu */}
      {gameState === GameState.PAUSED && (
        <PauseMenu
          onResume={resumeGame}
          onRestart={startGame}
          onQuit={() => setGameState(GameState.START)}
          score={score}
          coins={coins}
        />
      )}

      {/* UI Layer - Start Screen */}
      {gameState === GameState.START && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="mb-12 text-center animate-pulse-fast flex flex-col items-center">
            <img
              src={GAME_CONFIG.ASSETS.LOGO}
              alt="Tap Dash Hero"
              className="w-64 md:w-96 object-contain drop-shadow-[0_0_25px_rgba(188,19,254,0.5)] mb-4"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <h1 className="text-5xl md:text-7xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-pink drop-shadow-[0_0_20px_rgba(0,243,255,0.8)]">
              TAP DASH HERO
            </h1>
          </div>

          <div className="mb-8 text-center space-y-3 max-w-md px-4">
            <p className="text-gray-300 font-body text-lg tracking-widest uppercase">Tap to Switch Lanes</p>
            <p className="text-gray-400 font-body text-sm">Dodge obstacles • Collect coins • Grab power-ups</p>

            <div className="flex justify-center gap-2 mt-4 flex-wrap">
              <div className="flex items-center gap-2 bg-cyan-500/10 px-2 py-1 rounded-lg border border-cyan-500/30">
                <span className="text-xl">🛡️</span>
                <span className="text-xs text-cyan-300">Shield</span>
              </div>
              <div className="flex items-center gap-2 bg-purple-500/10 px-2 py-1 rounded-lg border border-purple-500/30">
                <span className="text-xl">🧲</span>
                <span className="text-xs text-purple-300">Magnet</span>
              </div>
              <div className="flex items-center gap-2 bg-yellow-500/10 px-2 py-1 rounded-lg border border-yellow-500/30">
                <span className="text-xl">⚡</span>
                <span className="text-xs text-yellow-300">Boost</span>
              </div>
              <div className="flex items-center gap-2 bg-blue-500/10 px-2 py-1 rounded-lg border border-blue-500/30">
                <span className="text-xl">🕐</span>
                <span className="text-xs text-blue-300">Slow</span>
              </div>
              <div className="flex items-center gap-2 bg-green-500/10 px-2 py-1 rounded-lg border border-green-500/30">
                <span className="text-xl">💰</span>
                <span className="text-xs text-green-300">2x Coins</span>
              </div>
              <div className="flex items-center gap-2 bg-red-500/10 px-2 py-1 rounded-lg border border-red-500/30">
                <span className="text-xl">⭐</span>
                <span className="text-xs text-red-300">Invincible</span>
              </div>
              <div className="flex items-center gap-2 bg-orange-500/10 px-2 py-1 rounded-lg border border-orange-500/30">
                <span className="text-xl">🎯</span>
                <span className="text-xs text-orange-300">Score x3</span>
              </div>
            </div>

            {/* Game Mode Selection */}
            <div className="mt-6">
              <p className="text-gray-400 font-body text-sm mb-3">Select Game Mode:</p>
              <div className="flex justify-center gap-2 flex-wrap">
                {Object.entries(GAME_CONFIG.GAME_MODES).map(([mode, config]) => (
                  <button
                    key={mode}
                    onClick={() => {
                      setSettings({ ...settings, selectedGameMode: mode as any });
                      // Save settings
                      localStorage.setItem(GAME_CONFIG.STORAGE_KEY_SETTINGS, JSON.stringify({ ...settings, selectedGameMode: mode }));
                    }}
                    className={`px-3 py-1 rounded-lg border transition-all text-sm font-display tracking-wider ${
                      settings.selectedGameMode === mode
                        ? 'bg-neon-cyan/20 border-neon-cyan text-neon-cyan'
                        : 'bg-black/30 border-white/20 text-white/60 hover:text-white hover:border-white/40'
                    }`}
                  >
                    {config.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Button onClick={startGame} className="min-w-[200px] mb-4">
            START RUN
          </Button>

          <div className="absolute bottom-8 text-center">
            <div className="text-neon-pink text-sm font-display mb-1">HIGH SCORE</div>
            <div className="text-white text-3xl font-display font-bold">{highScore}</div>
            <div className="text-neon-green text-sm font-display mt-2">LEVEL {player.level}</div>
          </div>

          {/* Level Up Notification */}
          {showLevelUp && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-30 animate-bounce">
              <div className="bg-gradient-to-r from-green-400 to-green-600 text-black px-6 py-3 rounded-lg font-display font-bold text-xl shadow-lg shadow-green-500/50">
                🎉 LEVEL UP! 🎉
                <div className="text-sm mt-1">Level {newLevel}</div>
              </div>
            </div>
          )}

          {/* Achievement Notifications */}
          {unlockedAchievements.length > 0 && (
            <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-30 space-y-2">
              {unlockedAchievements.map((achievementId, index) => {
                const achievements = checkAchievements(
                  { totalDistance: 0, totalCoins: 0, totalGames: 0, maxCombo: 0, totalPowerUpsCollected: 0, totalObstaclesDodged: 0, perfectGames: 0, averageScore: 0, playTime: 0 },
                  0,
                  0
                );
                const achievement = achievements.find(a => a.id === achievementId);
                if (!achievement) return null;
                
                return (
                  <div
                    key={achievementId}
                    className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black px-4 py-2 rounded-lg font-display font-bold text-sm shadow-lg animate-slide-up"
                    style={{ animationDelay: `${index * 0.2}s` }}
                  >
                    🏆 Achievement Unlocked: {achievement.name}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* UI Layer - Game Over */}
      {gameState === GameState.GAME_OVER && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-red-900/20 backdrop-blur-md">
          <h2 className="text-5xl md:text-7xl font-display font-bold text-neon-pink mb-2 drop-shadow-[0_0_15px_rgba(255,0,255,0.8)] animate-pulse">
            CRASHED
          </h2>

          <div className="flex flex-col items-center my-8 bg-black/50 p-8 rounded-lg border border-white/10 backdrop-blur-lg max-w-md w-full mx-4">
            <div className="grid grid-cols-2 gap-6 w-full mb-6">
              <div className="text-center">
                <span className="block text-neon-blue text-xs font-display tracking-widest mb-1">FINAL SCORE</span>
                <span className="block text-white text-4xl font-bold font-display">{score}</span>
              </div>

              <div className="text-center">
                <span className="block text-neon-yellow text-xs font-display tracking-widest mb-1">COINS</span>
                <span className="block text-neon-yellow text-4xl font-bold font-display">{coins}</span>
              </div>
            </div>

            <div className="text-center mb-6 w-full">
              <span className="block text-neon-green text-xs font-display tracking-widest mb-1">MAX COMBO</span>
              <span className="block text-white text-3xl font-bold font-display">{combo.count}</span>
            </div>

            {score >= highScore && score > 0 && (
              <div className="mb-6 px-4 py-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold text-sm uppercase tracking-wider rounded-full animate-bounce">
                🏆 New High Score!
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 w-full max-w-xs px-4">
            <Button onClick={startGame} className="w-full">
              ⚡ RETRY
            </Button>
            <Button variant="secondary" onClick={() => setGameState(GameState.START)} className="w-full">
              📋 MENU
            </Button>
          </div>
        </div>
      )}

      {/* Vignette Effect */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)]" />
    </div>
  );
};

export default App;