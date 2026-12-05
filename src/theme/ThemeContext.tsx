import React, { createContext, useContext, useEffect, useState } from 'react';
import { Appearance, useColorScheme } from 'react-native';
import { getDb } from '../db';
import { loadSettings, saveSettings, AppearanceMode } from '../db/settings';
import { lightColors, darkColors, ThemeColors } from './colors';

type ThemeContextValue = {
  appearanceMode: AppearanceMode;
  resolvedScheme: 'light' | 'dark';
  setAppearanceMode: (mode: AppearanceMode) => void;
  themeColors: ThemeColors;
};

const ThemeContext = createContext<ThemeContextValue>({
  appearanceMode: 'system',
  resolvedScheme: 'light',
  setAppearanceMode: () => {},
  themeColors: lightColors,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [appearanceMode, setAppearanceModeState] = useState<AppearanceMode>(
    () => loadSettings(getDb()).appearanceMode,
  );

  const resolvedScheme: 'light' | 'dark' =
    appearanceMode === 'system' ? (systemScheme ?? 'light') : appearanceMode;

  const themeColors = resolvedScheme === 'dark' ? darkColors : lightColors;

  function setAppearanceMode(mode: AppearanceMode) {
    saveSettings(getDb(), { appearanceMode: mode });
    setAppearanceModeState(mode);
    Appearance.setColorScheme(mode === 'system' ? 'unspecified' : mode);
  }

  return (
    <ThemeContext.Provider value={{ appearanceMode, resolvedScheme, setAppearanceMode, themeColors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeColors(): ThemeColors {
  return useContext(ThemeContext).themeColors;
}

export function useAppearance(): ThemeContextValue {
  return useContext(ThemeContext);
}
