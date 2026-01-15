import React from 'react';

export const DonutChart = ({ wins, losses, draws }) => {
    const total = wins + losses + draws;
    if (total === 0) return <div className="text-[10px] opacity-50 italic">No Data</div>;
    const winP = (wins / total) * 100;
    const lossP = (losses / total) * 100;
    const gradient = `conic-gradient(#22c55e 0% ${winP}%, #ef4444 ${winP}% ${winP + lossP}%, #9ca3af ${winP + lossP}% 100%)`;
    return (
        <div className="relative w-16 h-16 rounded-full" style={{ background: gradient }}>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center border-2 border-black">
                <span className="text-[8px] font-bold text-black">{total}</span>
            </div>
        </div>
    );
};
