import React, { useState, useEffect } from 'react';

export const Countdown = ({ targetDate }) => {
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
    useEffect(() => {
        const timer = setInterval(() => {
            const difference = new Date(targetDate) - new Date();
            if (difference > 0) {
                setTimeLeft({
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                    minutes: Math.floor((difference / 1000 / 60) % 60),
                    seconds: Math.floor((difference / 1000) % 60)
                });
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [targetDate]);
    return (
        <div className="grid grid-cols-4 gap-2 text-center p-2 font-mono text-inherit">
            {Object.entries(timeLeft).map(([k, v]) => (
                <div key={k}>
                    <div className="text-xl md:text-2xl font-black">{v}</div>
                    <div className="text-[8px] uppercase font-bold opacity-60">{k}</div>
                </div>
            ))}
        </div>
    );
};
