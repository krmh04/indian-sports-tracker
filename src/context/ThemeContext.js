import { createContext } from 'react';

export const ThemeContext = createContext(null);

export const useThemeStyles = (isDarkMode) => ({
  bg: isDarkMode ? 'bg-zinc-950' : 'bg-gray-100',
  text: isDarkMode ? 'text-zinc-100' : 'text-zinc-900',
  card: isDarkMode ? 'bg-zinc-900 border-zinc-700 shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)] text-white' : 'bg-white border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-black',
  cardSecondary: isDarkMode ? 'bg-zinc-800 border-zinc-600 text-zinc-300' : 'bg-white border-black text-black',
  buttonPrimary: isDarkMode ? 'bg-white text-black hover:bg-zinc-200 shadow-[2px_2px_0px_0px_rgba(255,255,255,0.2)]' : 'bg-black text-white hover:bg-zinc-800 shadow-[2px_2px_0px_0px_rgba(100,100,100,0.5)]',
  buttonSecondary: isDarkMode ? 'bg-zinc-800 text-white border-zinc-600 hover:bg-zinc-700 shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)]' : 'bg-white text-black border-black hover:bg-gray-100 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]',
  buttonGhost: isDarkMode ? 'text-zinc-400 hover:text-white hover:bg-zinc-800' : 'text-gray-500 hover:text-black hover:bg-gray-100',
  input: isDarkMode ? 'bg-zinc-900 border-zinc-700 text-white placeholder-zinc-500 focus:border-white focus:ring-1 focus:ring-white' : 'bg-gray-50 border-black text-black placeholder-gray-500 focus:bg-white',
  border: isDarkMode ? 'border-zinc-800' : 'border-black',
  accentBg: isDarkMode ? 'bg-zinc-900' : 'bg-gray-100',
  subText: isDarkMode ? 'text-zinc-500' : 'text-gray-500',
  highlight: isDarkMode ? 'bg-zinc-800 text-white border-zinc-500' : 'bg-black text-white',
  hoverHighlight: isDarkMode ? 'hover:bg-white hover:text-black' : 'hover:bg-black hover:text-white',
  isDark: isDarkMode
});
