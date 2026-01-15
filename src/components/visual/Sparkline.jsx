import React from 'react';

export const Sparkline = ({ data, width = 64, height = 24, strokeWidth = 2, stroke = "currentColor", showPoints = false }) => {
    if (!data || data.length < 2) return <div className="h-6 w-16 opacity-30 flex items-center justify-center text-[8px]">NO DATA</div>;
    const max = 10;
    const min = 0;
    const points = data.map((val, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - ((val - min) / (max - min)) * height;
        return `${x},${y}`;
    }).join(' ');
    return (
        <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
            <polyline points={points} fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
            {showPoints && data.map((val, i) => {
                const x = (i / (data.length - 1)) * width;
                const y = height - ((val - min) / (max - min)) * height;
                return <circle key={i} cx={x} cy={y} r="3" fill={stroke === 'white' ? 'black' : 'white'} stroke={stroke} strokeWidth="2" />;
            })}
        </svg>
    );
};
