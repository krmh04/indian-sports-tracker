import React, { useState, useContext } from 'react';
import { ThemeContext } from '../../context/ThemeContext';
import { Select } from '../ui/Input';
import { getEntity, getRecord, getMedalTally, getEntitySparklineData, calculateAverageRating } from '../../utils/helpers';

export const Compare = ({ entities, events }) => {
    const theme = useContext(ThemeContext);
    const [compareA, setCompareA] = useState('');
    const [compareB, setCompareB] = useState('');

    const entA = getEntity(entities, compareA);
    const entB = getEntity(entities, compareB);

    const getStats = (id) => ({
        rate: calculateAverageRating(events, id),
        record: getRecord(events.filter(e => e.entityId === Number(id))),
        medals: getMedalTally(events.filter(e => e.entityId === Number(id))),
        trend: getEntitySparklineData(events.filter(e => e.entityId === Number(id)))
    });

    const statsA = entA ? getStats(entA.id) : null;
    const statsB = entB ? getStats(entB.id) : null;

    const ComparisonRow = ({ label, valA, valB, format = (v) => v }) => {
        const isAWinner = valA > valB; const isBWinner = valB > valA;
        return (
            <div className={`grid grid-cols-3 gap-4 items-center border-b py-3 text-center ${theme.isDark ? 'border-zinc-800' : 'border-gray-200'}`}>
                <div className={`font-bold py-1 ${isAWinner ? theme.highlight : ''}`}>{format(valA)}</div>
                <div className={`text-[10px] uppercase font-bold tracking-wider ${theme.subText}`}>{label}</div>
                <div className={`font-bold py-1 ${isBWinner ? theme.highlight : ''}`}>{format(valB)}</div>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <h3 className={`text-xl font-bold uppercase border-b-2 ${theme.border} pb-4 text-center`}>Head-to-Head Analysis</h3>
            <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 p-4 ${theme.highlight}`}>
                <Select value={compareA} onChange={(e) => setCompareA(e.target.value)} className="text-center font-bold text-black"><option value="">Select Entity A</option>{entities.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</Select>
                <div className="md:hidden text-center font-black text-xl">VS</div>
                <Select value={compareB} onChange={(e) => setCompareB(e.target.value)} className="text-center font-bold text-black"><option value="">Select Entity B</option>{entities.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</Select>
            </div>
            {entA && entB ? (
                <div className={`border-2 p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] ${theme.card}`}>
                    <div className="grid grid-cols-3 gap-4 text-center mb-8 items-end">
                        <div><div className={`text-xs font-bold inline-block px-1 mb-1 ${theme.isDark ? 'bg-zinc-700' : 'bg-gray-200 text-black'}`}>{entA.sport}</div><h2 className="text-2xl font-black uppercase leading-tight">{entA.name}</h2></div>
                        <div className={`font-black text-3xl ${theme.isDark ? 'text-zinc-600' : 'text-gray-300'}`}>VS</div>
                        <div><div className={`text-xs font-bold inline-block px-1 mb-1 ${theme.isDark ? 'bg-zinc-700' : 'bg-gray-200 text-black'}`}>{entB.sport}</div><h2 className="text-2xl font-black uppercase leading-tight">{entB.name}</h2></div>
                    </div>
                    <div className="space-y-1">
                        <ComparisonRow label="Avg Rating" valA={statsA.rate} valB={statsB.rate} />
                        <ComparisonRow label="Win %" valA={statsA.record.winRate} valB={statsB.record.winRate} format={v => v + '%'} />
                        <ComparisonRow label="Matches" valA={statsA.record.total} valB={statsB.record.total} />
                        <ComparisonRow label="Gold Medals" valA={statsA.medals.gold} valB={statsB.medals.gold} />
                    </div>
                </div>
            ) : <div className={`text-center py-20 border-2 border-dashed ${theme.isDark ? 'border-zinc-700 text-zinc-500' : 'border-gray-300 text-gray-400'}`}>Select two entities above to begin comparison.</div>}
        </div>
    );
};
