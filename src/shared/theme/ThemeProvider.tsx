import React, { createContext, useContext, useState, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { createMMKV, MMKV } from 'react-native-mmkv';
import { lightColors, darkColors, ThemeColors } from './colors';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextType {
  colors: ThemeColors;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const storage = createMMKV();
const THEME_KEY = 'user-app-theme';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  
  // Initialize mode from storage or 'system'
  const savedMode = storage.getString(THEME_KEY) as ThemeMode | undefined;
  const [mode, setModeState] = useState<ThemeMode>(savedMode || 'system');

  const setMode = (newMode: ThemeMode) => {
    setModeState(newMode);
    storage.set(THEME_KEY, newMode);
  };

  const isDark = useMemo(() => {
    if (mode === 'system') {
      return systemColorScheme === 'dark';
    }
    return mode === 'dark';
  }, [mode, systemColorScheme]);

  const colors = isDark ? darkColors : lightColors;

  const value = useMemo(() => ({
    colors,
    mode,
    setMode,
    isDark,
  }), [colors, mode, isDark]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
