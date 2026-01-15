import React, { useState, useEffect } from 'react';
import { useReminders } from './hooks/useReminders';
import { onAuthStateChanged, signInAnonymously, signInWithCustomToken } from "firebase/auth";
import { doc, setDoc, onSnapshot } from "firebase/firestore";
import {
    Home, Newspaper, Calendar as CalendarIcon, ArrowRightLeft, Award,
    Cloud, CloudOff, Users, Lock, Sun, Moon, Undo2, X, Trophy
} from 'lucide-react';

// Config & Data
import { auth, db, appId } from './config/firebase';
import { INITIAL_ENTITIES, INITIAL_EVENTS, INITIAL_FEEDS, DEFAULT_SPORTS } from './data/mockData';

// Context & Utils
import { ThemeContext, useThemeStyles } from './context/ThemeContext';
import { calculateAverageRating } from './utils/helpers'; // Needed for internal logic if any? Not really, mostly pushed to components.

// UI Components
import { Button } from './components/ui/Button';
import { Input } from './components/ui/Input';

// View Components
import { Dashboard } from './components/views/Dashboard';
import { News } from './components/views/News';
import { Calendar } from './components/views/Calendar';
import { Compare } from './components/views/Compare';
import { Database } from './components/views/Database';
import { Profile } from './components/views/Profile';

export default function App() {
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState(() => localStorage.getItem('ist_tab') || 'home');
    const [selectedEntityId, setSelectedEntityId] = useState(null);

    // Theme State
    const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('ist_theme') === 'true');
    const theme = useThemeStyles(isDarkMode);

    // Sharing State
    const [shareId, setShareId] = useState('');

    // Data State (Syncing from Firestore)
    const [entities, setEntities] = useState([]);
    const [events, setEvents] = useState([]);
    const [rssFeeds, setRssFeeds] = useState([]);
    const [isLoadingData, setIsLoadingData] = useState(true);

    // Notifications
    const { reminderIds, toggleReminder } = useReminders(events);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [tempShareId, setTempShareId] = useState('');

    // RSS Items State (lifted or kept? I pushed fetching to News component, so I don't need items state here unless I want to cache it across tab switches. 
    // Original cached it. But I moved fetching to News.jsx PROP. 
    // Wait, I designed News.jsx to take `feedItems` as prop! So I MUST keep state here or in a wrapper.)
    // Checking News.jsx implementation plan...
    // "News.jsx (`renderNews`)" -> I moved the state `feedItems`, `isLoadingFeeds` to props in my mental model, 
    // BUT in the actual implementation of News.jsx I expected `feedItems` passed in.
    // So I need to keep feed fetching logic here OR wrap News.jsx.
    // I'll keep it here to match the "single file split" philosophy without changing behavior too much.
    const [feedItems, setFeedItems] = useState([]);
    const [isLoadingFeeds, setIsLoadingFeeds] = useState(false);

    // Undo Stack
    const [undoStack, setUndoStack] = useState([]);

    // Derived
    const uniqueSports = ['All', ...new Set([...DEFAULT_SPORTS, ...entities.map(e => e.sport)])].sort();

    // --- Auth & Data Sync ---
    // --- Auth & Data Sync ---
    useEffect(() => {
        // Listen for auth state changes. 
        // If a user is restored (from persistence), 'u' will be that user.
        // If no user is found (initial load or signed out), 'u' is null.
        const unsubscribeAuth = onAuthStateChanged(auth, (u) => {
            if (u) {
                setUser(u);
            } else {
                // Only sign in if strictly no user is found.
                // Check if we have a custom token injection (rare, but supported)
                const token = typeof window !== 'undefined' ? window.__initial_auth_token : undefined;
                if (token) {
                    signInWithCustomToken(auth, token).catch(e => console.error("Token Auth Failed", e));
                } else {
                    signInAnonymously(auth).catch(e => console.error("Anon Auth Failed", e));
                }
            }
        });
        return () => unsubscribeAuth();
    }, []);

    useEffect(() => {
        if (!user) return;
        let docRef;
        if (shareId) {
            docRef = doc(db, 'artifacts', appId, 'public', 'data', 'shared_boards', shareId);
        } else {
            docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'main_tracker');
        }

        const unsubscribe = onSnapshot(docRef, (snap) => {
            if (snap.exists()) {
                const data = snap.data();
                if (data.entities) setEntities(data.entities);
                if (data.events) setEvents(data.events);
                if (data.feeds) setRssFeeds(data.feeds);
            } else {
                if (!shareId) {
                    // Initialize with Mock Data ONLY if it's a new user (no existing data)
                    setDoc(docRef, { entities: INITIAL_ENTITIES, events: INITIAL_EVENTS, feeds: INITIAL_FEEDS });
                } else {
                    // Shared board empty state
                    setDoc(docRef, { entities: [], events: [], feeds: INITIAL_FEEDS });
                }
            }
            setIsLoadingData(false);
        }, (error) => {
            console.error("Data sync error:", error);
            alert(`Sync Error: ${error.message}`);
            setIsLoadingData(false);
        });

        return () => unsubscribe();
    }, [user, shareId]);

    const saveToCloud = async (newEntities, newEvents, newFeeds) => {
        if (!user) return;
        let docRef;
        if (shareId) {
            docRef = doc(db, 'artifacts', appId, 'public', 'data', 'shared_boards', shareId);
        } else {
            docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'main_tracker');
        }
        try {
            await setDoc(docRef, {
                entities: newEntities !== undefined ? newEntities : entities,
                events: newEvents !== undefined ? newEvents : events,
                feeds: newFeeds !== undefined ? newFeeds : rssFeeds
            });
        } catch (error) {
            console.error("Save failed:", error);
            alert(`Save Failed: ${error.message}`);
        }
    };

    useEffect(() => {
        localStorage.setItem('ist_theme', isDarkMode);
        if (isDarkMode) {
            document.body.style.backgroundColor = '#18181b';
        } else {
            document.body.style.backgroundColor = '#f3f4f6';
        }
    }, [isDarkMode]);

    useEffect(() => {
        localStorage.setItem('ist_tab', activeTab);
    }, [activeTab]);

    // --- RSS Logic ---
    const fetchFeeds = async () => {
        if (rssFeeds.length === 0) {
            setFeedItems([]);
            return;
        }
        setIsLoadingFeeds(true);
        let allItems = [];
        try {
            const promises = rssFeeds.map(feed =>
                fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.url)}`)
                    .then(res => res.json())
                    .then(data => {
                        if (data.status === 'ok') {
                            return data.items.map(item => ({ ...item, source: feed.name, date: new Date(item.pubDate) }));
                        }
                        return [];
                    })
                    .catch(err => [])
            );
            const results = await Promise.all(promises);
            allItems = results.flat().sort((a, b) => b.date - a.date);
            setFeedItems(allItems);
        } catch (error) { console.error(error); }
        finally { setIsLoadingFeeds(false); }
    };

    useEffect(() => {
        if (activeTab === 'news') fetchFeeds();
    }, [activeTab, rssFeeds]);

    // --- Handlers ---
    const pushToUndo = (deleted) => setUndoStack(prev => [...prev, deleted]);

    const handleUndo = () => {
        if (undoStack.length === 0) return;
        const lastDeleted = undoStack[undoStack.length - 1];
        const updatedEvents = [...events, ...lastDeleted];
        setEvents(updatedEvents);
        setUndoStack(prev => prev.slice(0, -1));
        saveToCloud(undefined, updatedEvents, undefined);
    };

    // Entity Handlers
    const handleAddEntity = (entityData) => {
        if (!entityData.name || !entityData.sport) return;
        const updated = [...entities, { ...entityData, id: Date.now(), isFavorite: false }];
        setEntities(updated);
        saveToCloud(updated, undefined, undefined);
    };

    const handleDeleteEntity = (id) => {
        if (selectedEntityId === id) setSelectedEntityId(null);
        const updatedEnts = entities.filter(e => e.id !== id);
        const updatedEvents = events.filter(e => e.entityId !== id);
        setEntities(updatedEnts);
        setEvents(updatedEvents);
        saveToCloud(updatedEnts, updatedEvents, undefined);
    };

    const toggleFavorite = (id) => {
        const updated = entities.map(ent => ent.id === id ? { ...ent, isFavorite: !ent.isFavorite } : ent);
        setEntities(updated);
        saveToCloud(updated, undefined, undefined);
    };

    // Event Handlers
    const handleAddEvent = (eventData) => {
        if (!eventData.name || !eventData.date || !eventData.entityId) return;
        const updated = [...events, { ...eventData, id: Date.now(), entityId: Number(eventData.entityId), rating: null, outcome: '', note: '', link: '' }];
        setEvents(updated);
        saveToCloud(undefined, updated, undefined);
    };

    const handleUpdateEvent = (id, data) => {
        const updated = events.map(ev => ev.id === id ? data : ev);
        setEvents(updated);
        saveToCloud(undefined, updated, undefined);
    };

    const handleBulkAddEvents = (newEvents) => {
        const timestamp = Date.now();
        const eventsToAdd = newEvents.map((ev, index) => ({
            id: timestamp + index,
            ...ev,
            priority: ev.priority || false
        }));
        setEvents(prev => [...prev, ...eventsToAdd]);
        setUndoStack([...undoStack, { type: 'BULK_ADD_EVENTS', data: eventsToAdd }]);
    };

    const handleDeleteEvent = (id) => {
        const toDelete = events.filter(e => e.id === id);
        pushToUndo(toDelete);
        const updated = events.filter(e => e.id !== id);
        setEvents(updated);
        saveToCloud(undefined, updated, undefined);
    };

    const handleBulkDelete = (ids) => {
        if (!window.confirm(`Delete ${ids.length} events?`)) return false;
        const toDelete = events.filter(e => ids.includes(e.id));
        pushToUndo(toDelete);
        const updated = events.filter(e => !ids.includes(e.id));
        setEvents(updated);
        saveToCloud(undefined, updated, undefined);
        return true;
    };

    const handleBulkPriority = (ids) => {
        const updated = events.map(e => ids.includes(e.id) ? { ...e, priority: true } : e);
        setEvents(updated);
        saveToCloud(undefined, updated, undefined);
    };

    // Feed Handlers
    const handleAddFeed = (url) => {
        if (!url) return false;
        const name = prompt("Feed Name");
        if (!name) return false;
        const updated = [...rssFeeds, { id: Date.now(), name, url }];
        setRssFeeds(updated);
        saveToCloud(undefined, undefined, updated);
        return true;
    };

    const handleDeleteFeed = (id) => {
        const updated = rssFeeds.filter(f => f.id !== id);
        setRssFeeds(updated);
        saveToCloud(undefined, undefined, updated);
    };

    // Sharing
    const handleConnectBoard = () => {
        if (!tempShareId) {
            setShareId('');
        } else {
            setShareId(tempShareId);
        }
        setIsShareModalOpen(false);
    };

    return (
        <ThemeContext.Provider value={theme}>
            {isLoadingData ? (
                <div className={`min-h-screen flex items-center justify-center font-mono ${theme.bg} ${theme.text}`}>
                    <div className="flex flex-col items-center gap-4">
                        <Trophy className="w-12 h-12 text-yellow-500 animate-bounce" />
                        <p className="text-sm uppercase tracking-widest animate-pulse font-bold">Loading Sports Tracker...</p>
                    </div>
                </div>
            ) : (
                <>
                    {/* Share Modal & Main Content */}
                    {isShareModalOpen && (
                        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                            <div className={`w-full max-w-sm p-6 ${theme.card} relative`}>
                                <button onClick={() => setIsShareModalOpen(false)} className="absolute top-2 right-2"><X className="w-4 h-4" /></button>
                                <h3 className="text-xl font-black uppercase mb-4 flex items-center gap-2"><Users className="w-5 h-5" /> Connect Board</h3>
                                <p className={`text-sm mb-4 ${theme.subText}`}>Enter a Board Name to view/edit a shared tracker with friends.</p>
                                <Input value={tempShareId} onChange={(e) => setTempShareId(e.target.value)} placeholder="e.g. My-League-2025" className="mb-4" />
                                <div className="flex gap-2">
                                    <Button onClick={() => { setTempShareId(''); handleConnectBoard(); }} variant="secondary" className="flex-1">Go Private</Button>
                                    <Button onClick={handleConnectBoard} variant="primary" className="flex-1">Connect</Button>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className={`min-h-screen font-mono p-2 md:p-8 transition-colors duration-300 ${theme.bg} ${theme.text}`}>
                        <div className="max-w-6xl mx-auto min-h-[90vh]">
                            <div className="flex justify-between items-center mb-4">
                                <div className="flex items-center gap-4">
                                    {user ? <div className={`text-[10px] px-2 py-1 rounded-full ${theme.isDark ? 'bg-zinc-800 text-green-400' : 'bg-green-100 text-green-800'} flex items-center gap-1`} title={`User ID: ${user.uid}`}><Cloud className="w-3 h-3" /> Cloud Synced ({user.uid.slice(0, 4)}...)</div> : <div className="text-[10px] text-gray-400 flex items-center gap-1"><CloudOff className="w-3 h-3" /> Offline</div>}
                                    <button onClick={() => { setTempShareId(shareId); setIsShareModalOpen(true); }} className="flex items-center gap-1 text-[10px] font-bold uppercase hover:underline">{shareId ? <><Users className="w-3 h-3 text-blue-500" /> Shared: {shareId}</> : <><Lock className="w-3 h-3" /> Private Board</>}</button>
                                </div>
                                {undoStack.length > 0 && <Button onClick={handleUndo} variant="secondary" className="h-6 text-[10px]"><Undo2 className="w-3 h-3 mr-1" /> Undo Delete</Button>}
                            </div>

                            <header className={`mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-4 ${theme.border} pb-4`}>
                                <div>
                                    <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase leading-none">Indian Sports Tracker</h1>
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                    <div className="flex gap-2">
                                        <Button onClick={() => setIsDarkMode(!isDarkMode)} variant="ghost" className="px-2 py-1">{isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}</Button>
                                    </div>
                                    <div className="flex gap-2 flex-wrap md:flex-nowrap">
                                        {['home', 'news', 'calendar', 'compare', 'database'].map(tab => (
                                            <Button key={tab} onClick={() => { setActiveTab(tab); setSelectedEntityId(null); }} variant={activeTab === tab ? 'primary' : 'secondary'}>
                                                {tab === 'home' && <Home className="w-4 h-4 mr-2" />}
                                                {tab === 'news' && <Newspaper className="w-4 h-4 mr-2" />}
                                                {tab === 'calendar' && <CalendarIcon className="w-4 h-4 mr-2" />}
                                                {tab === 'compare' && <ArrowRightLeft className="w-4 h-4 mr-2" />}
                                                {tab === 'database' && <Award className="w-4 h-4 mr-2" />}
                                                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                                            </Button>
                                        ))}
                                    </div>
                                </div>
                            </header>

                            <main>
                                {activeTab === 'home' && (
                                    <Dashboard
                                        events={events}
                                        entities={entities}
                                        uniqueSports={uniqueSports}
                                        onNavigateToDatabase={(id) => { setSelectedEntityId(id); setActiveTab('database'); }}
                                    />
                                )}

                                {activeTab === 'news' && (
                                    <News
                                        rssFeeds={rssFeeds}
                                        feedItems={feedItems}
                                        fetchFeeds={fetchFeeds}
                                        isLoadingFeeds={isLoadingFeeds}
                                        onAddFeed={handleAddFeed}
                                        onDeleteFeed={handleDeleteFeed}
                                    />
                                )}

                                {activeTab === 'calendar' && (
                                    <Calendar
                                        events={events}
                                        entities={entities}
                                        uniqueSports={uniqueSports}
                                        onDeleteEvent={handleDeleteEvent}
                                        onUpdateEvent={handleUpdateEvent}
                                        onBulkDelete={handleBulkDelete}
                                        onBulkPriority={handleBulkPriority}
                                        reminderIds={reminderIds}
                                        onToggleReminder={toggleReminder}
                                        onAddEvent={handleAddEvent}
                                        onBulkAddEvents={handleBulkAddEvents}
                                    />
                                )}

                                {activeTab === 'compare' && (
                                    <Compare
                                        entities={entities}
                                        events={events}
                                    />
                                )}

                                {activeTab === 'database' && (
                                    selectedEntityId ? (
                                        <Profile
                                            entityId={selectedEntityId}
                                            entities={entities}
                                            events={events}
                                            onBack={() => setSelectedEntityId(null)}
                                        />
                                    ) : (
                                        <Database
                                            entities={entities}
                                            uniqueSports={uniqueSports}
                                            onAddEntity={handleAddEntity}
                                            onDeleteEntity={handleDeleteEntity}
                                            onToggleFavorite={toggleFavorite}
                                            onAddEvent={handleAddEvent}
                                            onSelectEntity={setSelectedEntityId}
                                        />
                                    )
                                )}
                            </main>
                        </div>
                    </div>
                </>
            )}
        </ThemeContext.Provider>
    );
}
