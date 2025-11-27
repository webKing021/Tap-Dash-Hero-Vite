import React from 'react';
import { Button } from './Button';

interface PauseMenuProps {
    onResume: () => void;
    onRestart: () => void;
    onQuit: () => void;
    score: number;
    coins: number;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({ onResume, onRestart, onQuit, score, coins }) => {
    return (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 backdrop-blur-md">
            <div className="bg-gradient-to-br from-slate-900/90 to-purple-900/90 p-8 rounded-2xl border-2 border-neon-cyan/30 shadow-[0_0_50px_rgba(0,243,255,0.3)] max-w-md w-full mx-4">
                <h2 className="text-4xl font-display font-bold text-center mb-6 text-neon-cyan drop-shadow-[0_0_15px_rgba(0,243,255,0.8)]">
                    PAUSED
                </h2>

                <div className="flex justify-around mb-8 p-4 bg-black/30 rounded-lg">
                    <div className="text-center">
                        <div className="text-sm text-white/60 font-display mb-1">SCORE</div>
                        <div className="text-2xl font-bold text-white">{score}</div>
                    </div>
                    <div className="text-center">
                        <div className="text-sm text-white/60 font-display mb-1">COINS</div>
                        <div className="text-2xl font-bold text-neon-yellow">{coins}</div>
                    </div>
                </div>

                <div className="flex flex-col gap-3">
                    <Button onClick={onResume} className="w-full">
                        RESUME
                    </Button>
                    <Button onClick={onRestart} variant="secondary" className="w-full">
                        RESTART
                    </Button>
                    <Button onClick={onQuit} variant="secondary" className="w-full opacity-70 hover:opacity-100">
                        QUIT TO MENU
                    </Button>
                </div>
            </div>
        </div>
    );
};
