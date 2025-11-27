import React from 'react';

interface PowerUpIndicatorProps {
    type: 'SHIELD' | 'MAGNET' | 'BOOST';
    timeRemaining: number;
    duration: number;
}

export const PowerUpIndicator: React.FC<PowerUpIndicatorProps> = ({ type, timeRemaining, duration }) => {
    const percentage = (timeRemaining / duration) * 100;

    const icons = {
        SHIELD: '🛡️',
        MAGNET: '🧲',
        BOOST: '⚡',
    };

    const colors = {
        SHIELD: 'from-cyan-400 to-blue-500',
        MAGNET: 'from-purple-400 to-pink-500',
        BOOST: 'from-yellow-400 to-orange-500',
    };

    const bgColors = {
        SHIELD: 'bg-cyan-500/20',
        MAGNET: 'bg-purple-500/20',
        BOOST: 'bg-yellow-500/20',
    };

    return (
        <div className={`relative flex items-center gap-2 px-3 py-2 rounded-lg backdrop-blur-md border border-white/20 ${bgColors[type]} animate-pulse-slow`}>
            <span className="text-2xl">{icons[type]}</span>
            <div className="flex flex-col gap-1">
                <span className="text-xs font-display text-white/80 uppercase tracking-wider">{type}</span>
                <div className="w-16 h-1 bg-black/30 rounded-full overflow-hidden">
                    <div
                        className={`h-full bg-gradient-to-r ${colors[type]} transition-all duration-100`}
                        style={{ width: `${percentage}%` }}
                    />
                </div>
            </div>
        </div>
    );
};
