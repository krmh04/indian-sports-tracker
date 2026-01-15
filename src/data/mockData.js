export const INITIAL_ENTITIES = [
  { id: 1, name: 'Virat Kohli', type: 'Player', sport: 'Cricket', isFavorite: true },
  { id: 2, name: 'Indian Hockey Team', type: 'Team', sport: 'Hockey', isFavorite: false },
  { id: 3, name: 'Neeraj Chopra', type: 'Player', sport: 'Athletics', isFavorite: true },
];

export const DEFAULT_SPORTS = [
  'Cricket', 'Football', 'Hockey', 'Badminton', 'Athletics', 
  'Tennis', 'F1', 'Wrestling', 'Boxing', 'Shooting', 'Archery', 'Table Tennis'
];

export const INITIAL_EVENTS = [
  { 
    id: 1, 
    name: 'ICC World Cup Final', 
    date: '2023-11-19', 
    entityId: 1, 
    opponent: 'Australia',
    location: 'Ahmedabad',
    telecast: 'Star Sports / Disney+',
    streamLink: '',
    rating: 9.2, 
    outcome: 'Loss',
    priority: true,
    note: 'Incredible century under pressure.', 
    link: 'https://www.espncricinfo.com' 
  },
  { 
    id: 2, 
    name: 'Paris Olympics Qualifier', 
    date: '2025-04-10', 
    entityId: 3, 
    opponent: 'Anderson Peters',
    location: 'Paris',
    telecast: 'JioCinema',
    rating: null, 
    outcome: '', 
    priority: true,
    note: '', 
    link: '' 
  }
];

export const INITIAL_FEEDS = [
  { id: 1, name: 'ESPN Cricinfo', url: 'https://www.espncricinfo.com/rss/content/story/feeds/0.xml' },
  { id: 2, name: 'BBC Sport', url: 'http://feeds.bbci.co.uk/sport/rss.xml' }
];
