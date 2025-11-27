import React, { useEffect, useState } from 'react';

interface ComboDisplayProps {
    combo: number;
    multiplier: number;
}

export const ComboDisplay: React.FC<ComboDisplayProps> = ({ combo, multiplier }) => {
    const [pulse, setPulse] = useState(false);

    useEffect(() => {
        if (combo > 0) {
            setPulse(true);
            const timer = setTimeout(() => setPulse(false), 200);
            return () => clearTimeout(timer);
        }
    }, [combo]);

    if (combo === 0) return null;

    const getComboColor = () => {
        if (combo >= 20) return 'text-neon-yellow';
        if (combo >= 10) return 'text-neon-pink';
        if (combo >= 5) return 'text-neon-green';
        return 'text-neon-blue';
    };

    const getGlowColor = () => {
        if (combo >= 20) return 'rgba(255, 255, 0, 0.8)';
        if (combo >= 10) return 'rgba(255, 0, 255, 0.8)';
        if (combo >= 5) return 'rgba(0, 255, 0, 0.8)';
        return 'rgba(0, 243, 255, 0.8)';
    };

    return (
        <div className={`flex flex-col items-center transition-transform duration-200 ${pulse ? 'scale-125' : 'scale-100'}`}>
            <div className={`text-4xl font-display font-bold ${getComboColor()}`}
                style={{ textShadow: `0 0 20px ${getGlowColor()}` }}>
                {combo}
            </div>
            <div className="text-xs font-display text-white/60 uppercase tracking-widest">Combo</div>
            {multiplier > 1 && (
                <div className="mt-1 px-2 py-0.5 bg-gradient-to-r from-yellow-400 to-orange-500 text-black text-xs font-bold rounded-full">
                    {multiplier}x
                </div>
            )}
        </div>
    );
};
