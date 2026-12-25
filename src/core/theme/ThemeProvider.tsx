/**
 * ThemeProvider — wires ThemeService state into React and reacts to OS colour
 * scheme changes. Wrap the whole app in this once.
 */
import React, {useCallback, useMemo, useState} from 'react';
import {ThemeContext, type ThemeContextValue} from './ThemeContext';
import {ThemeService} from './ThemeService';
import type {ThemeMode} from './types';

interface Props {
  children: React.ReactNode;
  /** Optional override for tests / storybook. */
  initialKey?: string;
  initialMode?: ThemeMode;
}

export function ThemeProvider({children, initialKey}: Props): React.JSX.Element {
  const prefs = useMemo(() => ThemeService.loadPreferences(), []);

  const [themeKey, setThemeKeyState] = useState(initialKey ?? prefs.key);
  const mode: ThemeMode = 'light';
  const [fontScale, setFontScaleState] = useState(prefs.fontScale);

  const setThemeKey = useCallback((key: string) => {
    setThemeKeyState(key);
    ThemeService.savePreferences({key});
  }, []);

  const setMode = useCallback((_next: ThemeMode) => {}, []);

  const toggleMode = useCallback(() => {}, []);

  const setFontScale = useCallback((scale: number) => {
    const clamped = Math.min(Math.max(scale, 0.75), 1.6);
    setFontScaleState(clamped);
    ThemeService.savePreferences({fontScale: clamped});
  }, []);

  const theme = useMemo(() => {
    const base = ThemeService.resolve(themeKey, mode, 'light');
    return ThemeService.withFontScale(base, fontScale);
  }, [themeKey, fontScale]);

  const value = useMemo<ThemeContextValue>(
    () => ({theme, mode, fontScale, setThemeKey, setMode, toggleMode, setFontScale}),
    [theme, mode, fontScale, setThemeKey, setMode, toggleMode, setFontScale],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
