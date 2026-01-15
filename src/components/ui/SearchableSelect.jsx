import React, { useState, useEffect, useContext } from 'react';
import { ThemeContext } from '../../context/ThemeContext';
import { Input } from './Input';

export const SearchableSelect = ({ options, value, onChange, placeholder }) => {
    const theme = useContext(ThemeContext);
    const [isOpen, setIsOpen] = useState(false);
    const [filter, setFilter] = useState('');

    const selectedItem = options.find(o => o.id == value);

    useEffect(() => {
        if (selectedItem) setFilter(selectedItem.name);
        else if (!value) setFilter('');
    }, [value, selectedItem]);

    const filteredOptions = options.filter(o =>
        o.name.toLowerCase().includes(filter.toLowerCase()) ||
        o.sport.toLowerCase().includes(filter.toLowerCase())
    );

    return (
        <div className="relative">
            <Input
                value={filter}
                onChange={(e) => {
                    setFilter(e.target.value);
                    setIsOpen(true);
                    if (e.target.value === '') onChange('');
                }}
                onFocus={() => setIsOpen(true)}
                placeholder={placeholder}
            />
            {isOpen && <div className="fixed inset-0 z-40 bg-transparent" onClick={() => setIsOpen(false)}></div>}

            {isOpen && (
                <div className={`absolute z-50 w-full max-h-60 overflow-y-auto mt-1 shadow-xl border-2 ${theme.border} ${theme.isDark ? 'bg-black' : 'bg-white'}`}>
                    {filteredOptions.length > 0 ? filteredOptions.map(opt => (
                        <div
                            key={opt.id}
                            className={`p-2 cursor-pointer text-sm border-b last:border-0 flex justify-between items-center ${theme.isDark ? 'border-zinc-800 hover:bg-zinc-900' : 'border-gray-100 hover:bg-gray-100'}`}
                            onClick={() => {
                                onChange(opt.id);
                                setFilter(opt.name);
                                setIsOpen(false);
                            }}
                        >
                            <span className="font-bold">{opt.name}</span>
                            <span className={`text-[10px] uppercase ${theme.subText}`}>{opt.sport}</span>
                        </div>
                    )) : <div className={`p-2 text-xs italic ${theme.subText}`}>No matches found.</div>}
                </div>
            )}
        </div>
    );
}
