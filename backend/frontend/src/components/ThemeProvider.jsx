import { createContext, useContext, useState, useEffect } from 'react';
import { themes } from '../config/themes';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState(() => {
    const savedTheme = localStorage.getItem('app-theme');
    return savedTheme && themes[savedTheme] ? savedTheme : 'default';
  });

  useEffect(() => {
    localStorage.setItem('app-theme', currentTheme);
  }, [currentTheme]);

  useEffect(() => {
    const theme = themes[currentTheme];
    const root = document.documentElement;
    
    root.style.setProperty('--primary-50', theme.colors.primary[50]);
    root.style.setProperty('--primary-100', theme.colors.primary[100]);
    root.style.setProperty('--primary-200', theme.colors.primary[200]);
    root.style.setProperty('--primary-300', theme.colors.primary[300]);
    root.style.setProperty('--primary-400', theme.colors.primary[400]);
    root.style.setProperty('--primary-500', theme.colors.primary[500]);
    root.style.setProperty('--primary-600', theme.colors.primary[600]);
    root.style.setProperty('--primary-700', theme.colors.primary[700]);
    root.style.setProperty('--primary-800', theme.colors.primary[800]);
    root.style.setProperty('--primary-900', theme.colors.primary[900]);
    root.style.setProperty('--background', theme.background);
    root.style.setProperty('--surface', theme.surface);
    root.style.setProperty('--text', theme.text);
    root.style.setProperty('--sidebar', theme.sidebar);
    root.style.setProperty('--sidebar-text', theme.sidebarText);
  }, [currentTheme]);

  const theme = themes[currentTheme];

  const setTheme = (themeKey) => {
    if (themes[themeKey]) {
      setCurrentTheme(themeKey);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, currentTheme, setTheme, themes }}>
      {children}
    </ThemeContext.Provider>
  );
};
