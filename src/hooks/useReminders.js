import { useState, useEffect } from 'react';

export const useReminders = (events) => {
    // Load reminders from local storage
    const [reminderIds, setReminderIds] = useState(() => {
        const saved = localStorage.getItem('match_reminders');
        return saved ? JSON.parse(saved) : [];
    });

    // Toggle reminder for an event
    const toggleReminder = (eventId) => {
        setReminderIds(prev => {
            const newIds = prev.includes(eventId)
                ? prev.filter(id => id !== eventId)
                : [...prev, eventId];
            localStorage.setItem('match_reminders', JSON.stringify(newIds));
            
            // Request permission if adding a reminder
            if (!prev.includes(eventId) && Notification.permission !== 'granted') {
                Notification.requestPermission();
            }
            return newIds;
        });
    };

    // Check for upcoming events
    useEffect(() => {
        if (Notification.permission !== 'granted' && reminderIds.length > 0) {
           // Optional: keep asking or just fail silently
        }

        const checkReminders = () => {
            if (Notification.permission !== 'granted') return;

            const now = new Date();
            const fifteenMinutesLater = new Date(now.getTime() + 15 * 60000);

            events.forEach(event => {
                if (!reminderIds.includes(event.id)) return;

                const eventDate = new Date(event.date);
                // Check if event is within the next minute of the target time window (15 mins before)
                // We want to trigger when Now + 15min ~= EventStart
                
                // Diff in minutes
                const diffValues = (eventDate - now) / 60000;

                // Trigger notification if event is strictly within the 15-16 minute window appropriately.
                
                if (diffValues > 14 && diffValues <= 15) {
                    new Notification(`Upcoming Match: ${event.name}`, {
                        body: `Starting in 15 minutes!`,
                        icon: '/favicon.ico' // Ensure this exists or use valid path
                    });
                }
            });
        };

        const interval = setInterval(checkReminders, 60000); // Check every minute
        return () => clearInterval(interval);
    }, [events, reminderIds]);

    return { reminderIds, toggleReminder };
};
