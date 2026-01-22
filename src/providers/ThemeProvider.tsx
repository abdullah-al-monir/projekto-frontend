'use client';

import { useState, useEffect, useMemo, type ReactNode } from 'react';
import { ThemeContext, type Theme, type ThemeContextType } from '../context/ThemeContext';
import type { ThemeMode } from '../types';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'system';
    const saved = window.localStorage.getItem('theme') as ThemeMode | null;
    return saved ?? 'system';
  });

  const resolvedTheme = useMemo<'light' | 'dark'>(() => {
    if (theme === 'system') {
      // We check only once on mount + when theme changes
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return theme;
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;

    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // Persist only explicit user choice
    if (theme === 'system') {
      window.localStorage.removeItem('theme');
    } else {
      window.localStorage.setItem('theme', theme);
    }
  }, [resolvedTheme, theme]);

  // Listen for system preference changes (only when theme = 'system')
  useEffect(() => {
    if (theme !== 'system') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleChange = (e: MediaQueryListEvent) => {
      document.documentElement.classList.toggle('dark', e.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  const value: ThemeContextType = useMemo(
    () => ({
      theme,
      setTheme,
      resolvedTheme,
    }),
    [theme, resolvedTheme]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}