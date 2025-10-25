import { createContext, type ReactNode, useEffect, useState } from "react";

type ThemesAvailable = 'dark' | 'light'

interface Props {
    theme: ThemesAvailable,
    toggleTheme: () => void;
}


export const ThemeContext = createContext({theme: 'dark'} as Props);


export default function ThemeProvider({children}: {children: ReactNode}) {

    const [theme, setTheme] = useState<ThemesAvailable>('dark');

    function toggleTheme() {
        const nextTheme = theme == 'dark' ? 'light' : 'dark';
        setTheme(nextTheme);
        localStorage.setItem('theme', nextTheme);
    }

    useEffect(() => {
        const storageTheme = localStorage.getItem('theme') || 'dark';
        setTheme(storageTheme as ThemesAvailable);
    }, []);

    return <ThemeContext.Provider value={{theme, toggleTheme}}>
        {children}
    </ThemeContext.Provider>
}