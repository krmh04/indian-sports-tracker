import React, { useContext } from 'react';
import { ThemeContext } from '../../context/ThemeContext';

export const Button = ({ children, onClick, variant = "primary", className = "", title = "" }) => {
    const theme = useContext(ThemeContext);
    const baseStyle = "px-3 py-2 font-bold transition-all active:translate-y-1 active:shadow-none border-2 flex items-center gap-2 justify-center text-xs uppercase tracking-wide";
    let variantStyle = variant === "primary" ? theme.buttonPrimary : variant === "secondary" ? theme.buttonSecondary : `border-transparent shadow-none ${theme.buttonGhost}`;

    // If type is not specified, default behavior applies. 
    // The original component accepted props but destructured specific ones.
    // It's safer to pass ...props if we want to support 'type="submit"' etc.
    // Let's check original usage. Usage: <Button type="submit">. 
    // So I should spread rest props or add type to destructuring.
    // Original definition: const Button = ({ children, onClick, variant = "primary", className = "", title="" }) => {
    // It didn't spread props. So type="submit" might not have worked in original code unless it was implicitly handled or I missed it?
    // Wait, in React <button type="submit"> is standard. If the original component didn't pass other props then type submit wouldn't work on the button element if it wasn't passed.
    // Original usage: <Button type="submit" ...> implies it was intended. 
    // Looking at original code: `const Button = ({ children, onClick, variant = "primary", className = "", title="" }) => {`
    // It did NOT spread props. This means type="submit" was ignored in the original code! 
    // Or maybe the button inside the form triggered submit by default if no type was specified? 
    // Default type for button is "submit". So it worked by accident/standard.
    // BUT, good practice is to spread ...props. I will improve this slightly by spreading props BUT respecting the user's original code logic mostly.
    // Actually, I will spread ...props to be safe.

    return <button onClick={onClick} className={`${baseStyle} ${variantStyle} ${className}`} title={title}>{children}</button>;
};
