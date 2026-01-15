import React, { useState, useContext } from 'react';
import { Rss, Plus, Newspaper, RefreshCw, X, ExternalLink } from 'lucide-react';
import { ThemeContext } from '../../context/ThemeContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Input as UiInput } from '../ui/Input';
import { Button as UiButton } from '../ui/Button';

export const News = ({ rssFeeds, feedItems, fetchFeeds, isLoadingFeeds, onAddFeed, onDeleteFeed }) => {
    const theme = useContext(ThemeContext);
    const [newFeedUrl, setNewFeedUrl] = useState('');

    const handleAddSubmit = (e) => {
        e.preventDefault();
        if (onAddFeed(newFeedUrl)) {
            setNewFeedUrl('');
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in">
            <div className={`border-2 p-4 ${theme.cardSecondary}`}>
                <h3 className={`text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2 ${theme.subText}`}>
                    <Rss className="w-4 h-4" /> Manage Feeds
                </h3>
                <form onSubmit={handleAddSubmit} className="flex gap-2 mb-4">
                    <UiInput value={newFeedUrl} onChange={(e) => setNewFeedUrl(e.target.value)} placeholder="Paste RSS URL..." />
                    <UiButton type="submit" variant="secondary"><Plus className="w-4 h-4" /> Add</UiButton>
                </form>
                <div className="flex flex-wrap gap-2">
                    {rssFeeds.map(feed => (
                        <div key={feed.id} className={`flex items-center gap-2 px-2 py-1 border text-xs font-bold ${theme.border} ${theme.bg}`}>
                            <span className="truncate max-w-[150px]">{feed.name}</span>
                            <button onClick={() => onDeleteFeed(feed.id)} className="hover:text-red-500"><X className="w-3 h-3" /></button>
                        </div>
                    ))}
                </div>
            </div>
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-black uppercase flex items-center gap-2"><Newspaper className="w-6 h-6" /> Headlines</h2>
                    <UiButton onClick={fetchFeeds} variant="ghost" title="Refresh"><RefreshCw className={`w-4 h-4 ${isLoadingFeeds ? 'animate-spin' : ''}`} /></UiButton>
                </div>
                {isLoadingFeeds && <div className={`text-center py-8 italic ${theme.subText}`}>Fetching news...</div>}
                {!isLoadingFeeds && feedItems.length === 0 && <div className={`text-center py-12 border-2 border-dashed ${theme.border} ${theme.subText}`}>No news found.</div>}
                <div className="grid gap-4">
                    {feedItems.map((item, idx) => (
                        <div key={idx} className={`border-l-4 p-4 shadow-sm ${theme.card} ${theme.isDark ? 'border-l-white' : 'border-l-black'}`}>
                            <div className="flex justify-between items-start mb-2">
                                <span className={`text-[10px] font-bold uppercase tracking-widest ${theme.subText}`}>{item.source} • {new Date(item.pubDate).toLocaleDateString()}</span>
                                <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-xs font-bold underline flex items-center gap-1">Read <ExternalLink className="w-3 h-3" /></a>
                            </div>
                            <h3 className="text-lg font-bold leading-tight mb-2">{item.title}</h3>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
