// --- Logic Helpers ---

export const getEntity = (entities, id) => entities.find(e => e.id === Number(id));

export const getAvailableYears = (events, entityId) => {
  const entityEvents = events.filter(e => e.entityId === Number(entityId));
  const years = [...new Set(entityEvents.map(e => new Date(e.date).getFullYear()))];
  return ['All', ...years.sort((a,b) => b - a)];
};

export const calculateAverageRating = (events, entityId) => {
  const entityEvents = events.filter(e => e.entityId === Number(entityId) && e.rating);
  if (entityEvents.length === 0) return 0;
  const sum = entityEvents.reduce((acc, curr) => acc + Number(curr.rating), 0);
  return Number((sum / entityEvents.length).toFixed(1));
};

export const getEntitySparklineData = (eventsList) => {
  return eventsList.filter(e => e.rating).sort((a, b) => new Date(a.date) - new Date(b.date)).map(e => Number(e.rating));
};

export const getRecord = (eventsList) => {
  const validEvents = eventsList.filter(e => e.outcome);
  const wins = validEvents.filter(e => ['Win', 'Gold'].includes(e.outcome)).length;
  const losses = validEvents.filter(e => ['Loss'].includes(e.outcome)).length;
  const draws = validEvents.filter(e => ['Draw', 'Silver', 'Bronze'].includes(e.outcome)).length;
  const total = wins + losses + draws;
  const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;
  let streak = 0; let streakType = '';
  const sortedEvents = [...validEvents].sort((a, b) => new Date(b.date) - new Date(a.date));
  if (sortedEvents.length > 0) {
    const firstOutcome = sortedEvents[0].outcome;
    streakType = ['Win', 'Gold'].includes(firstOutcome) ? 'W' : (['Loss'].includes(firstOutcome) ? 'L' : 'D');
    for (let i = 0; i < sortedEvents.length; i++) {
      const outcome = sortedEvents[i].outcome;
      let currentType = ['Win', 'Gold'].includes(outcome) ? 'W' : (['Loss'].includes(outcome) ? 'L' : 'D');
      if (currentType === streakType) streak++; else break;
    }
  }
  return { wins, losses, draws, winRate, total, streak, streakType };
};

export const getMedalTally = (eventsList) => ({
  gold: eventsList.filter(e => e.outcome === 'Gold').length,
  silver: eventsList.filter(e => e.outcome === 'Silver').length,
  bronze: eventsList.filter(e => e.outcome === 'Bronze').length,
  total: eventsList.filter(e => ['Gold','Silver','Bronze'].includes(e.outcome)).length
});

export const getRivalryStats = (eventsList) => {
  const opponents = {};
  eventsList.filter(e => e.opponent).forEach(ev => {
      if (!opponents[ev.opponent]) opponents[ev.opponent] = { count: 0, wins: 0, losses: 0 };
      opponents[ev.opponent].count++;
      if (['Win', 'Gold'].includes(ev.outcome)) opponents[ev.opponent].wins++;
      if (['Loss'].includes(ev.outcome)) opponents[ev.opponent].losses++;
  });
  return Object.entries(opponents).sort(([,a], [,b]) => b.count - a.count).slice(0, 3);
};

export const getVenueStats = (eventsList) => {
  const venues = {};
  eventsList.forEach(ev => {
    if (!ev.location) return;
    if (!venues[ev.location]) venues[ev.location] = { count: 0, totalRating: 0, wins: 0 };
    venues[ev.location].count++;
    if (ev.rating) venues[ev.location].totalRating += Number(ev.rating);
    if (['Win', 'Gold'].includes(ev.outcome)) venues[ev.location].wins++;
  });
  return Object.entries(venues).map(([loc, stats]) => ({
      location: loc,
      avg: stats.count > 0 ? (stats.totalRating / stats.count).toFixed(1) : '-',
      matches: stats.count
    })).sort((a, b) => (b.avg === '-' ? 0 : b.avg) - (a.avg === '-' ? 0 : a.avg)).slice(0, 3);
};

export const getMilestones = (events, entityId) => {
    // Note: Icons need to be handled where this is called, or passed in as mapping independently if we want utils to be pure js
    // For now I will return just types/keys or I need to import lucide icons here?
    // The original code returned component references. Let's return objects relative to the logic, and we can inject icons in the view.
    // However, to keep it simple and adhering to the request, i will NOT import UI components here to keep utils clean if possible.
    // But verify: The original returned { label, icon: IconComponent }. 
    // I will return { label, iconName: 'Flag' } etc and handle mapping in the component.
    
    // Changing approach: I will rely on the component using this to attach icons, 
    // OR I will just copy the logic to the component if it's too coupled.
    // Let's keep the logic here but return "types".
    
    const entEvents = events.filter(e => e.entityId === Number(entityId));
    const record = getRecord(entEvents);
    const medals = getMedalTally(entEvents);
    const milestones = [];
    if (record.total >= 10) milestones.push({ label: '10+ Matches', iconName: 'Flag' });
    if (record.total >= 50) milestones.push({ label: '50+ Matches', iconName: 'Crown' });
    if (medals.gold >= 1) milestones.push({ label: 'Gold Medalist', iconName: 'Medal' });
    if (record.wins >= 25) milestones.push({ label: '25 Wins', iconName: 'Zap' });
    if (entEvents.some(e => Number(e.rating) === 10)) milestones.push({ label: 'Perfect 10', iconName: 'Star' });
    return milestones;
};

export const getPeakYear = (events, entityId) => {
  const entityEvents = events.filter(e => e.entityId === Number(entityId) && e.rating);
  const years = [...new Set(entityEvents.map(e => new Date(e.date).getFullYear()))];
  if (years.length === 0) return null;
  let bestYear = null; let maxAvg = -1;
  years.forEach(year => {
      const yearEvents = entityEvents.filter(e => new Date(e.date).getFullYear() === year);
      const avg = yearEvents.reduce((a,b) => a + Number(b.rating), 0) / yearEvents.length;
      if (avg > maxAvg) { maxAvg = avg; bestYear = year; }
  });
  return { year: bestYear, avg: maxAvg.toFixed(1) };
};

export const getOutcomeStyle = (outcome) => {
  switch(outcome) {
    case 'Gold': return 'bg-yellow-400 text-black border-yellow-600';
    case 'Silver': return 'bg-gray-300 text-black border-gray-500';
    case 'Bronze': return 'bg-orange-300 text-black border-orange-500';
    case 'Win': return 'bg-green-100 text-green-800 border-green-300';
    case 'Loss': return 'bg-red-100 text-red-800 border-red-300';
    case 'Draw': return 'bg-gray-100 text-gray-800 border-gray-300';
    default: return 'bg-white text-gray-500 border-gray-200';
  }
};
