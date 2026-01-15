import React, { useContext } from 'react';
import { ThemeContext } from '../../context/ThemeContext';

export const Input = (props) => {
    const theme = useContext(ThemeContext);
    return <input {...props} className={`w-full border-2 p-2 focus:outline-none font-mono text-sm ${theme.input} ${props.className || ''}`} />;
};

export const TextArea = (props) => {
    const theme = useContext(ThemeContext);
    return <textarea {...props} className={`w-full border-2 p-2 focus:outline-none font-mono text-sm min-h-[80px] ${theme.input} ${props.className || ''}`} />;
};

export const Select = ({ children, ...props }) => {
    const theme = useContext(ThemeContext);
    return <select {...props} className={`w-full border-2 p-2 focus:outline-none font-mono text-sm ${theme.input} ${props.className || ''}`}>{children}</select>;
};
