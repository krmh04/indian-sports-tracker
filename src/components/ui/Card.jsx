import React, { useContext } from 'react';
import { ThemeContext } from '../../context/ThemeContext';

export const Card = ({ children, className = "" }) => {
    const theme = useContext(ThemeContext);
    return <div className={`border-2 p-4 ${theme.card} ${className}`}>{children}</div>;
};
