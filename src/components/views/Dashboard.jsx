import React, { useContext } from 'react';
import { Timer, Activity, Star, Award, TrendingUp, MapPin, Tv, MonitorPlay } from 'lucide-react';
import { ThemeContext } from '../../context/ThemeContext';
import { Countdown } from '../visual/Countdown';
import { MiniCalendar } from '../visual/MiniCalendar';
import { getEntity, calculateAverageRating } from '../../utils/helpers';

export const Dashboard = ({ events, entities, uniqueSports, onNavigateToDatabase }) => {
    const theme = useContext(ThemeContext);

    const upcomingEvents = events.filter(e => new Date(e.date) >= new Date().setHours(0, 0, 0, 0)).sort((a, b) => new Date(a.date) - new Date(b.date));
    const nextEvent = upcomingEvents[0];
    const favorites = entities.filter(e => e.isFavorite);

    const today = new Date();
    const heatmap = Array.from({ length: 60 }, (_, i) => {
        const d = new Date(); d.setDate(today.getDate() - (59 - i));
        const ds = d.toISOString().split('T')[0];
        return { date: ds, count: events.filter(e => e.date === ds).length };
    });

    const sportLeaders = uniqueSports.filter(s => s !== 'All').map(sport => {
        const sportEntities = entities.filter(e => e.sport === sport);
        const ratedEntities = sportEntities.map(ent => ({ ...ent, avg: calculateAverageRating(events, ent.id) })).filter(ent => ent.avg > 0);
        if (ratedEntities.length === 0) return null;
        return ratedEntities.sort((a, b) => b.avg - a.avg)[0];
    }).filter(l => l !== null);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className={`lg:col-span-1 border-2 p-4 flex flex-col relative overflow-hidden ${theme.card}`}>
                    <h3 className={`text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2 ${theme.subText}`}><Timer className="w-4 h-4" /> Next Event</h3>
                    {nextEvent ? (
                        <div className="flex-1 flex flex-col justify-between z-10">
                            <div className="mb-4">
                                {nextEvent.priority && <div className={`text-[10px] px-2 py-0.5 inline-block font-bold mb-1 uppercase ${theme.highlight}`}><Star className="w-3 h-3 inline mb-0.5 mr-1" />Must Watch</div>}
                                <div className="font-black text-2xl leading-tight">{nextEvent.name}</div>
                                <div className={`text-sm font-bold uppercase mt-1 ${theme.subText}`}>
                                    {getEntity(entities, nextEvent.entityId)?.name}
                                    {nextEvent.opponent && <span className={theme.text}> vs {nextEvent.opponent}</span>}
                                </div>
                            </div>
                            <div className={theme.highlight}><Countdown targetDate={`${nextEvent.date}T00:00:00`} /></div>
                        </div>
                    ) : <div className={`text-sm flex-1 flex items-center justify-center ${theme.subText} italic`}>No upcoming events.</div>}
                </div>

                <div className="lg:col-span-1 border-2 border-transparent">
                    <MiniCalendar events={events} entities={entities} />
                </div>

                <div className={`lg:col-span-1 border-2 p-4 flex flex-col ${theme.card}`}>
                    <h3 className={`text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2 ${theme.subText}`}><Activity className="w-4 h-4" /> Activity Log</h3>
                    <div className="flex flex-wrap gap-1 flex-1 content-center justify-center">
                        {heatmap.map((day, idx) => (
                            <div key={idx} title={`${day.date}: ${day.count}`} className={`w-3 h-3 md:w-4 md:h-4 ${day.count === 0 ? (theme.isDark ? 'bg-zinc-800' : 'bg-gray-100') : (theme.isDark ? 'bg-white' : 'bg-black')}`}></div>
                        ))}
                    </div>
                </div>
            </div>

            {favorites.length > 0 && (
                <div className={`border-t-2 pt-6 ${theme.border}`}>
                    <h3 className="text-lg font-bold uppercase mb-4 flex items-center gap-2"><Star className="w-5 h-5 fill-current" /> My Watchlist</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {favorites.map(ent => (
                            <div key={ent.id} onClick={() => onNavigateToDatabase(ent.id)} className={`border-2 p-3 cursor-pointer hover:shadow-lg transition-all ${theme.isDark ? 'border-zinc-600 bg-zinc-900' : 'border-black bg-yellow-50'}`}>
                                <div className={`text-[10px] font-bold uppercase mb-1 ${theme.subText}`}>{ent.sport}</div>
                                <div className="font-black text-xl">{ent.name}</div>
                                <div className={`flex justify-between mt-2 pt-2 border-t ${theme.isDark ? 'border-zinc-700' : 'border-yellow-200'}`}>
                                    <span className="text-xs font-bold">Avg: {calculateAverageRating(events, ent.id)}</span>
                                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 ${theme.highlight}`}>View</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className={`border-t-2 pt-6 ${theme.border}`}>
                <h3 className="text-lg font-bold uppercase mb-4 flex items-center gap-2"><Award className="w-5 h-5" /> Category Leaders</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {sportLeaders.map(leader => (
                        <div key={leader.id} className={`border p-3 transition-colors cursor-pointer group ${theme.isDark ? 'border-zinc-700 hover:bg-zinc-800' : 'border-black hover:bg-black hover:text-white'}`} onClick={() => onNavigateToDatabase(leader.id)}>
                            <div className={`text-[10px] uppercase font-bold mb-1 ${theme.subText}`}>{leader.sport}</div>
                            <div className="font-black text-xl leading-none mb-2">{leader.name}</div>
                            <div className={`flex justify-between items-end border-t pt-2 ${theme.isDark ? 'border-zinc-700' : 'border-gray-200'}`}>
                                <span className="text-xs font-bold">Rtg: {leader.avg}</span>
                                <TrendingUp className={`w-4 h-4 ${theme.subText}`} />
                            </div>
                        </div>
                    ))}
                    {sportLeaders.length === 0 && <div className={`italic text-sm ${theme.subText}`}>No ranked athletes found.</div>}
                </div>
            </div>
        </div>
    );
};
