import React, { useContext } from 'react';
import { ThemeContext } from '../../context/ThemeContext';

export const Button = ({ children, onClick, variant = "primary", className = "", title = "" }) => {
    const theme = useContext(ThemeContext);
    const baseStyle = "px-3 py-2 font-bold transition-all active:translate-y-1 active:shadow-none border-2 flex items-center gap-2 justify-center text-xs uppercase tracking-wide";
    let variantStyle = variant === "primary" ? theme.buttonPrimary : variant === "secondary" ? theme.buttonSecondary : `border-transparent shadow-none ${theme.buttonGhost}`;

    // Spread all other props (e.g. type="submit", disabled) to the button element.

    return <button onClick={onClick} className={`${baseStyle} ${variantStyle} ${className}`} title={title}>{children}</button>;
};
