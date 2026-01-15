import React, { useState, useContext } from 'react';
import { Filter, Search, X, CheckSquare, Star, MessageSquare, ExternalLink, Edit2, Trash2, MapPin, Tv, MonitorPlay, Medal, Bell, BellOff, Plus, Calendar as CalIcon, Repeat, FileText, Clock } from 'lucide-react';
import { SearchableSelect } from '../ui/SearchableSelect';
import { TextArea } from '../ui/Input';
import { ThemeContext } from '../../context/ThemeContext';
import { Button } from '../ui/Button';
import { Input, Select } from '../ui/Input';
import { getEntity, getOutcomeStyle } from '../../utils/helpers';

export const Calendar = ({
    events, entities, uniqueSports,
    onDeleteEvent,
    onUpdateEvent,
    // Bulk actions handling could be passed here or handled partially here
    // I will move Bulk Logic to here for simplicity if it doesn't affect other views heavily.
    // The user deletes events (affects 'events' state in App). So props needed: onBulkDelete, onBulkPriority.
    onBulkDelete, onBulkPriority,
    reminderIds = [], onToggleReminder = () => { },
    onAddEvent, onBulkAddEvents
}) => {
    const theme = useContext(ThemeContext);
    const [selectedSport, setSelectedSport] = useState('All');
    const [calendarSearch, setCalendarSearch] = useState('');
    const [isBulkMode, setIsBulkMode] = useState(false);
    const [selectedEventIds, setSelectedEventIds] = useState([]);

    // Logic for Fuzzy Autocomplete
    const uniqueLocations = [...new Set(events.map(e => e.location).filter(Boolean))].sort();
    const uniqueOpponents = [...new Set(events.map(e => e.opponent).filter(Boolean))].sort();

    // Add Event State
    const [isAddEventOpen, setIsAddEventOpen] = useState(false);
    const [newEvent, setNewEvent] = useState({ name: '', date: '', time: '', entityId: '', opponent: '', location: '', telecast: '', streamLink: '', priority: false });

    const [batchMode, setBatchMode] = useState(false);

    // Bulk Import Events
    const [isBulkEventImportOpen, setIsBulkEventImportOpen] = useState(false);
    const [bulkEventText, setBulkEventText] = useState('');

    const handleBulkEventImportSubmit = () => {
        if (!bulkEventText.trim()) return;

        const lines = bulkEventText.trim().split('\n');
        const parsedEvents = [];

        lines.forEach(line => {
            // Support Tab (Excel) or Comma (CSV)
            const parts = line.includes('\t') ? line.split('\t') : line.split(',');
            const cleanedParts = parts.map(p => p?.trim() || '');

            // Expected format: Date | Time | Name | Player/Team | Opponent | Location | Telecast | Link
            if (cleanedParts.length >= 2) {
                // If only 2 parts, assume Date | Name
                // If many parts, try to map them. Validating by length is tricky if optional fields.
                // Let's assume the user follows the new format rigorously or we try to be smart.
                // Format A: Date | Name (min)
                // Format B: Date | Time | Name | Player | Opponent | Location

                let dateStr, timeStr, name, entityName, opponent, location, telecast, link;

                // Simple heuristic: If 2nd column looks like time (HH:MM), treat as Time.
                const potentialTime = cleanedParts[1];
                const isTime = potentialTime.includes(':');

                if (isTime) {
                    [dateStr, timeStr, name, entityName, opponent, location, telecast, link] = cleanedParts;
                } else {
                    timeStr = '';
                    [dateStr, name, entityName, opponent, location, telecast, link] = cleanedParts;
                }

                // Simple entity lookup
                let entityId = '';
                if (entityName) {
                    const found = entities.find(e => e.name.toLowerCase() === entityName.toLowerCase());
                    if (found) entityId = found.id;
                }

                if (dateStr && name) {
                    parsedEvents.push({
                        date: dateStr,
                        time: timeStr || '',
                        name: name,
                        entityId: entityId || '', // If not found, leave empty, user can edit later
                        opponent: opponent || '',
                        location: location || '',
                        telecast: telecast || '',
                        streamLink: link || '',
                        priority: false
                    });
                }
            }
        });

        if (parsedEvents.length > 0) {
            onBulkAddEvents(parsedEvents);
            setBulkEventText('');
            setIsBulkEventImportOpen(false);
        }
    };

    const handleAddEventSubmit = (e) => {
        e.preventDefault();
        onAddEvent(newEvent);
        if (batchMode) setNewEvent({ ...newEvent, name: '', opponent: '', location: '', note: '' });
        else {
            setNewEvent({ name: '', date: '', time: '', entityId: '', opponent: '', location: '', priority: false });
            setIsAddEventOpen(false);
        }
    };

    // Edit State
    const [editingEventId, setEditingEventId] = useState(null);
    const [editFormData, setEditFormData] = useState({});

    const startEditing = (ev) => {
        setEditingEventId(ev.id);
        setEditFormData({ ...ev });
    };

    const cancelEditing = () => {
        setEditingEventId(null);
        setEditFormData({});
    };

    const saveEditing = () => {
        onUpdateEvent(editingEventId, editFormData);
        setEditingEventId(null);
    };

    const toggleSelectEvent = (id) => {
        if (selectedEventIds.includes(id)) {
            setSelectedEventIds(selectedEventIds.filter(eid => eid !== id));
        } else {
            setSelectedEventIds([...selectedEventIds, id]);
        }
    };

    const handleBulkDeleteAction = () => {
        if (onBulkDelete(selectedEventIds)) {
            setSelectedEventIds([]);
            setIsBulkMode(false);
        }
    };

    const handleBulkPriorityAction = () => {
        onBulkPriority(selectedEventIds);
        setSelectedEventIds([]);
        setIsBulkMode(false);
    };

    let filteredEvents = events;
    if (selectedSport !== 'All') {
        filteredEvents = events.filter(ev => {
            const ent = getEntity(entities, ev.entityId);
            return ent && ent.sport === selectedSport;
        });
    }

    if (calendarSearch) {
        filteredEvents = filteredEvents.filter(ev =>
            ev.name.toLowerCase().includes(calendarSearch.toLowerCase()) ||
            (ev.note && ev.note.toLowerCase().includes(calendarSearch.toLowerCase())) ||
            (ev.opponent && ev.opponent.toLowerCase().includes(calendarSearch.toLowerCase())) ||
            (ev.location && ev.location.toLowerCase().includes(calendarSearch.toLowerCase())) ||
            (ev.telecast && ev.telecast.toLowerCase().includes(calendarSearch.toLowerCase()))
        );
    }

    const sortedEvents = [...filteredEvents].sort((a, b) => new Date(a.date) - new Date(b.date));
    const groupedEvents = {};

    sortedEvents.forEach(ev => {
        const date = new Date(ev.date);
        const monthYear = date.toLocaleString('en-US', { month: 'long', year: 'numeric' });
        if (!groupedEvents[monthYear]) groupedEvents[monthYear] = [];
        groupedEvents[monthYear].push(ev);
    });

    return (
        <div className="space-y-6">
            <datalist id="locations-list">
                {uniqueLocations.map(loc => <option key={loc} value={loc} />)}
            </datalist>
            <datalist id="opponents-list">
                {uniqueOpponents.map(opp => <option key={opp} value={opp} />)}
            </datalist>

            <div className={`flex flex-col md:flex-row gap-4 justify-between border-b-2 ${theme.border} pb-4 sticky top-0 ${theme.bg} z-10 pt-2`}>
                <div className="flex flex-wrap gap-2">
                    <span className={`flex items-center mr-2 font-bold uppercase text-sm ${theme.text}`}><Filter className="w-4 h-4 mr-1" /> Filter:</span>
                    {uniqueSports.map(sport => (
                        <button key={sport} onClick={() => setSelectedSport(sport)} className={`px-3 py-1 text-xs font-bold uppercase border ${theme.border} transition-all ${selectedSport === sport ? theme.highlight : `${theme.bg} ${theme.text} hover:opacity-70`}`}>{sport}</button>
                    ))}
                </div>

                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className={`w-4 h-4 absolute left-2 top-2 ${theme.subText}`} />
                        <input type="text" placeholder="Search events..." value={calendarSearch} onChange={(e) => setCalendarSearch(e.target.value)} className={`pl-8 pr-2 py-1 text-sm font-mono border w-48 focus:outline-none ${theme.input}`} />
                    </div>
                    <Button onClick={() => setIsBulkEventImportOpen(true)} variant="secondary" className="text-[10px] py-1 px-2 h-8"><FileText className="w-4 h-4 mr-1" /> Import</Button>
                    <Button onClick={() => setIsAddEventOpen(!isAddEventOpen)} variant={isAddEventOpen ? 'primary' : 'secondary'} className="text-[10px] py-1 px-2 h-8"><Plus className="w-4 h-4 mr-1" /> Add Event</Button>
                    <Button onClick={() => setIsBulkMode(!isBulkMode)} variant="secondary" className="text-[10px] py-1 px-2 h-8">{isBulkMode ? <X className="w-4 h-4" /> : <CheckSquare className="w-4 h-4" />}</Button>
                </div>
            </div>

            {isBulkEventImportOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                    <div className={`w-full max-w-2xl p-6 ${theme.card} relative border-2 ${theme.border}`}>
                        <button onClick={() => setIsBulkEventImportOpen(false)} className="absolute top-2 right-2"><X className="w-4 h-4" /></button>
                        <h3 className="text-xl font-black uppercase mb-2 flex items-center gap-2"><FileText className="w-5 h-5" /> Bulk Import Events</h3>
                        <div className={`text-xs mb-4 p-2 border ${theme.border} font-mono opacity-80 bg-gray-100 text-black`}>
                            <strong>Format (Excel Copy):</strong> Date | Time (Optional) | Event Name | Player/Team | Opponent | Location
                            <br />Example: <span className="text-gray-600">2024-10-15 &nbsp; 14:00 &nbsp; Final &nbsp; Virat Kohli &nbsp; Australia &nbsp; Melbourne</span>
                        </div>
                        <TextArea
                            value={bulkEventText}
                            onChange={(e) => setBulkEventText(e.target.value)}
                            placeholder="Paste your Excel data here..."
                            className="h-60 mb-4 font-mono text-xs whitespace-pre"
                        />
                        <Button onClick={handleBulkEventImportSubmit} className="w-full">Import {bulkEventText.split('\n').filter(l => l.trim()).length} Events</Button>
                    </div>
                </div>
            )}

            {isAddEventOpen && (
                <div className={`border-2 ${theme.border} p-4 mb-6 ${theme.cardSecondary} relative`}>
                    <div className="flex justify-between items-center mb-4 border-b pb-2 border-inherit">
                        <span className="font-bold uppercase flex items-center gap-2"><CalIcon className="w-4 h-4" /> Schedule New Event</span>
                        <button onClick={() => setIsAddEventOpen(false)}><X className="w-4 h-4" /></button>
                    </div>
                    <form onSubmit={handleAddEventSubmit} className="space-y-4">
                        <Input value={newEvent.name} onChange={(e) => setNewEvent({ ...newEvent, name: e.target.value })} placeholder="Event Name (e.g. Final Match)" />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex gap-2">
                                <Input type="date" value={newEvent.date} onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })} className="flex-1" />
                                <Input type="time" value={newEvent.time} onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })} className="w-24" />
                            </div>
                            <SearchableSelect
                                options={entities}
                                value={newEvent.entityId}
                                onChange={(id) => setNewEvent({ ...newEvent, entityId: id })}
                                placeholder="Search Player/Team..."
                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input value={newEvent.opponent} onChange={(e) => setNewEvent({ ...newEvent, opponent: e.target.value })} placeholder="Opponent" list="opponents-list" />
                            <Input value={newEvent.location} onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })} placeholder="Location" list="locations-list" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input value={newEvent.telecast} onChange={(e) => setNewEvent({ ...newEvent, telecast: e.target.value })} placeholder="Telecast (e.g. Star)" />
                            <Input value={newEvent.streamLink} onChange={(e) => setNewEvent({ ...newEvent, streamLink: e.target.value })} placeholder="Stream URL" />
                        </div>
                        <div className="flex justify-between items-center gap-4">
                            <div className="flex items-center gap-2">
                                <input type="checkbox" checked={newEvent.priority} onChange={e => setNewEvent({ ...newEvent, priority: e.target.checked })} className="accent-black h-4 w-4" />
                                <label className="text-xs font-bold uppercase">Must Watch</label>
                            </div>
                            <div className="flex items-center gap-2">
                                <input type="checkbox" checked={batchMode} onChange={e => setBatchMode(e.target.checked)} className="accent-black h-4 w-4" />
                                <label className="text-xs font-bold uppercase flex items-center gap-1"><Repeat className="w-3 h-3" /> Keep Open</label>
                            </div>
                        </div>
                        <Button type="submit" className="w-full">Add to Calendar</Button>
                    </form>
                </div>
            )}

            {isBulkMode && selectedEventIds.length > 0 && (
                <div className={`sticky top-20 z-20 p-2 flex justify-between items-center border-2 ${theme.border} ${theme.accentBg}`}>
                    <span className="text-xs font-bold uppercase px-2">{selectedEventIds.length} Selected</span>
                    <div className="flex gap-2">
                        <Button onClick={handleBulkPriorityAction} variant="secondary" className="py-1 px-2 text-[10px]">Make Priority</Button>
                        <Button onClick={handleBulkDeleteAction} variant="primary" className="py-1 px-2 text-[10px] bg-red-600 border-red-600 text-white">Delete</Button>
                    </div>
                </div>
            )}

            <div className="space-y-8 pb-12">
                {Object.keys(groupedEvents).map(month => (
                    <div key={month}>
                        <h2 className={`text-sm font-bold uppercase mb-4 inline-block px-3 py-1 tracking-widest shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)] ${theme.highlight}`}>{month}</h2>
                        <div className="grid grid-cols-1 gap-4">
                            {groupedEvents[month].map(ev => {
                                const ent = getEntity(entities, ev.entityId);
                                const isEditing = editingEventId === ev.id;

                                if (isEditing) {
                                    return (
                                        <div key={ev.id} className={`border-2 ${theme.border} p-4 relative ${theme.bg}`}>
                                            <div className={`flex justify-between items-center mb-4 border-b ${theme.isDark ? 'border-zinc-700' : 'border-gray-200'} pb-2`}>
                                                <span className="font-bold text-lg uppercase">Edit Results</span>
                                                <button onClick={cancelEditing}><X className="w-5 h-5" /></button>
                                            </div>
                                            <div className="grid gap-4">
                                                <div className="grid grid-cols-3 gap-4">
                                                    <div><label className="text-[10px] font-bold uppercase mb-1 block">Rating</label><Input type="number" step="0.1" max="10" value={editFormData.rating || ''} onChange={e => setEditFormData({ ...editFormData, rating: e.target.value })} /></div>
                                                    <div className="col-span-2"><label className="text-[10px] font-bold uppercase mb-1 block">Outcome</label><Select value={editFormData.outcome || ''} onChange={e => setEditFormData({ ...editFormData, outcome: e.target.value })}><option value="">-- Select --</option><option value="Win">Win</option><option value="Loss">Loss</option><option value="Draw">Draw</option><option value="Gold">🥇 Gold</option><option value="Silver">🥈 Silver</option><option value="Bronze">🥉 Bronze</option></Select></div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-4">
                                                    <div><label className="text-[10px] font-bold uppercase mb-1 block">Telecast</label><Input value={editFormData.telecast || ''} onChange={e => setEditFormData({ ...editFormData, telecast: e.target.value })} placeholder="e.g. Star Sports" /></div>
                                                    <div><label className="text-[10px] font-bold uppercase mb-1 block">Stream Link</label><Input value={editFormData.streamLink || ''} onChange={e => setEditFormData({ ...editFormData, streamLink: e.target.value })} placeholder="https://..." /></div>
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div><label className="text-[10px] font-bold uppercase mb-1 block">Time</label><Input type="time" value={editFormData.time || ''} onChange={e => setEditFormData({ ...editFormData, time: e.target.value })} /></div>
                                                    <div><label className="text-[10px] font-bold uppercase mb-1 block">Location</label><Input value={editFormData.location || ''} onChange={e => setEditFormData({ ...editFormData, location: e.target.value })} placeholder="Loc" list="locations-list" /></div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <input type="checkbox" checked={editFormData.priority || false} onChange={e => setEditFormData({ ...editFormData, priority: e.target.checked })} className="accent-black h-4 w-4" />
                                                    <label className="text-xs font-bold uppercase">Must Watch</label>
                                                </div>

                                                <Button onClick={saveEditing} className="w-full">Save Changes</Button>
                                            </div>
                                        </div>
                                    );
                                }

                                return (
                                    <div key={ev.id} className={`border-2 ${theme.border} p-0 hover:translate-x-1 transition-transform group flex ${ev.priority ? theme.highlight : theme.bg} ${theme.text}`}>

                                        {isBulkMode && (
                                            <div className="flex items-center px-4 border-r-2 border-inherit bg-inherit">
                                                <input type="checkbox" className="w-5 h-5 accent-black" checked={selectedEventIds.includes(ev.id)} onChange={() => toggleSelectEvent(ev.id)} />
                                            </div>
                                        )}

                                        <div className="flex flex-col md:flex-row flex-1">
                                            <div className={`flex md:flex-col justify-between items-center border-b-2 md:border-b-0 md:border-r-2 ${theme.border} p-3 md:w-24 flex-shrink-0 ${ev.priority ? 'bg-inherit text-white' : (theme.isDark ? 'bg-zinc-800 text-zinc-100' : 'bg-gray-50 text-black')}`}>
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold leading-none">{new Date(ev.date).getDate()}</div>
                                                    <div className={`text-[10px] uppercase font-bold opacity-60`}>{new Date(ev.date).toLocaleString('en-US', { weekday: 'short' })}</div>
                                                    {ev.time && <div className="text-[10px] font-mono mt-1 pt-1 border-t border-inherit opacity-80">{ev.time}</div>}
                                                </div>

                                                <div className="text-center md:mt-4">
                                                    {ev.rating ? <div className={`border-2 ${theme.border} w-10 h-10 flex items-center justify-center font-bold text-lg mx-auto ${ev.priority ? (theme.isDark ? 'bg-black text-white' : 'bg-white text-black') : (theme.isDark ? 'bg-white text-black' : 'bg-black text-white')}`}>{ev.rating}</div> : <div className={`border-2 border-dashed w-10 h-10 flex items-center justify-center text-xs font-bold mx-auto opacity-50`}>-</div>}
                                                </div>
                                            </div>

                                            <div className={`flex-1 p-4 ${ev.priority ? (theme.isDark ? 'bg-zinc-800' : 'bg-gray-900 text-white') : ''}`}>
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-1">
                                                            {ev.priority && <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />}
                                                            <span className={`text-[10px] font-bold uppercase px-1 tracking-wider ${ev.priority ? (theme.isDark ? 'bg-zinc-600 text-white' : 'bg-gray-700 text-white') : (theme.isDark ? 'bg-zinc-700 text-gray-200' : 'bg-gray-200 text-black')}`}>{ent?.sport}</span>
                                                            {ev.outcome && <span className={`text-[10px] font-bold uppercase px-1 border tracking-wider flex items-center gap-1 ${getOutcomeStyle(ev.outcome)}`}>{['Gold', 'Silver', 'Bronze'].includes(ev.outcome) && <Medal className="w-3 h-3" />}{ev.outcome}</span>}
                                                        </div>
                                                        <h3 className="font-bold text-xl leading-tight">
                                                            {ev.name}
                                                            {ev.opponent && <span className={`text-sm block font-normal opacity-70`}>vs {ev.opponent}</span>}
                                                        </h3>
                                                        <div className={`text-xs font-bold uppercase mt-1 flex flex-wrap items-center gap-3 opacity-60`}>
                                                            <span>{ent?.name}</span>
                                                            {ev.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {ev.location}</span>}
                                                            {ev.telecast && <span className="flex items-center gap-1"><Tv className="w-3 h-3" /> {ev.telecast}</span>}
                                                            {ev.streamLink && <a href={ev.streamLink} target="_blank" rel="noreferrer" className="flex items-center gap-1 underline hover:text-blue-500"><MonitorPlay className="w-3 h-3" /> Watch</a>}
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Button onClick={() => onToggleReminder(ev.id)} variant="ghost" className={`px-2 py-1 ${reminderIds.includes(ev.id) ? 'text-blue-500 fill-blue-500' : 'text-gray-400'}`} title="Remind Me">
                                                            {reminderIds.includes(ev.id) ? <Bell className="w-3 h-3 fill-current" /> : <Bell className="w-3 h-3" />}
                                                        </Button>
                                                        <Button onClick={() => startEditing(ev)} variant="secondary" className="px-2 py-1" title="Edit/Rate"><Edit2 className="w-3 h-3" /></Button>
                                                        <Button onClick={() => onDeleteEvent(ev.id)} variant="ghost" className={`px-2 py-1 text-red-500 hover:text-red-600`} title="Delete"><Trash2 className="w-3 h-3" /></Button>
                                                    </div>
                                                </div>
                                                {(ev.note || ev.link) && (
                                                    <div className={`mt-4 pt-3 border-t-2 grid gap-2 ${theme.isDark ? 'border-zinc-700' : (ev.priority ? 'border-gray-700' : 'border-gray-100')}`}>
                                                        {ev.note && <div className={`flex gap-2 text-sm items-start p-2 border ${theme.isDark ? 'bg-zinc-900 border-zinc-700' : (ev.priority ? 'bg-gray-800 border-gray-600 text-gray-300' : 'bg-yellow-50 border-yellow-200 text-gray-700')}`}><MessageSquare className="w-4 h-4 mt-0.5 flex-shrink-0" /><p className="italic font-mono leading-tight">{ev.note}</p></div>}
                                                        {ev.link && <a href={ev.link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-xs font-bold text-blue-500 hover:underline uppercase tracking-wide w-max"><ExternalLink className="w-3 h-3" /> Result Source</a>}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
