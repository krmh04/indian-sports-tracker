import React, { useState, useContext } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalIcon } from 'lucide-react';
import { ThemeContext } from '../../context/ThemeContext';
import { getEntity } from '../../utils/helpers';

export const MiniCalendar = ({ events, entities }) => {
    const theme = useContext(ThemeContext);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const days = new Date(year, month + 1, 0).getDate();
        const firstDay = new Date(year, month, 1).getDay();
        return { days, firstDay };
    };

    const { days, firstDay } = getDaysInMonth(currentDate);
    const today = new Date();

    const changeMonth = (delta) => {
        const newDate = new Date(currentDate.setMonth(currentDate.getMonth() + delta));
        setCurrentDate(new Date(newDate));
    };

    const getEventsForDate = (day) => {
        const checkDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        const dateStr = checkDate.toDateString();
        return events.filter(e => new Date(e.date).toDateString() === dateStr);
    };

    const isToday = (day) => {
        return day === today.getDate() &&
            currentDate.getMonth() === today.getMonth() &&
            currentDate.getFullYear() === today.getFullYear();
    };

    const isSelected = (day) => {
        return day === selectedDate.getDate() &&
            currentDate.getMonth() === selectedDate.getMonth() &&
            currentDate.getFullYear() === selectedDate.getFullYear();
    };

    const handleDateClick = (day) => {
        setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));
    };

    const selectedEvents = events.filter(e => new Date(e.date).toDateString() === selectedDate.toDateString());

    return (
        <div className={`p-4 h-full flex flex-col ${theme.card}`}>
            <div className="flex justify-between items-center mb-4">
                <h3 className={`text-xs font-bold uppercase tracking-widest flex items-center gap-2 ${theme.subText}`}>
                    <CalIcon className="w-4 h-4" /> Calendar
                </h3>
                <div className="flex gap-2">
                    <button onClick={() => changeMonth(-1)} className={`p-1 hover:bg-black/10 rounded ${theme.text}`}><ChevronLeft className="w-4 h-4" /></button>
                    <span className="text-sm font-bold uppercase">{currentDate.toLocaleString('default', { month: 'short', year: 'numeric' })}</span>
                    <button onClick={() => changeMonth(1)} className={`p-1 hover:bg-black/10 rounded ${theme.text}`}><ChevronRight className="w-4 h-4" /></button>
                </div>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase mb-2 opacity-50">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => <div key={d}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1 flex-1">
                {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
                {Array.from({ length: days }).map((_, i) => {
                    const day = i + 1;
                    const dayEvents = getEventsForDate(day);
                    const hasEvent = dayEvents.length > 0;
                    const isHighPriority = dayEvents.some(e => e.priority);

                    return (
                        <button
                            key={day}
                            onClick={() => handleDateClick(day)}
                            className={`
                                aspect-square flex items-center justify-center text-sm font-bold rounded-sm transition-all
                                ${isSelected(day) ? theme.highlight : (theme.isDark ? 'hover:bg-zinc-800' : 'hover:bg-gray-100')}
                                ${isToday(day) && !isSelected(day) ? 'border-2 ' + theme.border : ''}
                                relative
                            `}
                        >
                            {day}
                            {hasEvent && (
                                <div className={`absolute bottom-1 w-1 h-1 rounded-full ${isHighPriority ? 'bg-red-500' : (theme.isDark ? 'bg-white' : 'bg-black')} ${isSelected(day) ? 'bg-white invert' : ''}`}></div>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Selected Date Events */}
            <div className={`mt-4 pt-4 border-t-2 ${theme.border}`}>
                <div className="text-[10px] font-bold uppercase opacity-50 mb-2">{selectedDate.toDateString()}</div>
                <div className="space-y-2 max-h-[150px] overflow-y-auto">
                    {selectedEvents.length > 0 ? selectedEvents.map(ev => (
                        <div key={ev.id} className={`text-xs p-2 border-l-2 ${ev.priority ? 'border-l-red-500 bg-red-50 dark:bg-red-900/20' : theme.border + ' ' + (theme.isDark ? 'bg-zinc-800' : 'bg-gray-50')}`}>
                            <div className="font-bold truncate">{ev.name}</div>
                            <div className="opacity-70 text-[10px] uppercase">{getEntity(entities, ev.entityId)?.sport}</div>
                        </div>
                    )) : <div className="text-xs italic opacity-50">No events (Peaceful day)</div>}
                </div>
            </div>
        </div>
    );
};
