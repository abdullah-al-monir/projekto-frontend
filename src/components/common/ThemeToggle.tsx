'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  if (typeof window === 'undefined') {
    return <div className="h-10 w-10" />;
  }

  return (
    <div className="inline-flex items-center rounded-full border bg-background/80 backdrop-blur-sm p-1 shadow-sm">
      <button
        onClick={() => setTheme('light')}
        className={`rounded-full p-2 transition-colors ${
          theme === 'light'
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'hover:bg-muted'
        }`}
        aria-label="Light mode"
      >
        <Sun className="h-4 w-4" />
      </button>

      <button
        onClick={() => setTheme('dark')}
        className={`rounded-full p-2 transition-colors ${
          theme === 'dark'
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'hover:bg-muted'
        }`}
        aria-label="Dark mode"
      >
        <Moon className="h-4 w-4" />
      </button>

      <button
        onClick={() => setTheme('system')}
        className={`rounded-full p-2 transition-colors ${
          theme === 'system'
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'hover:bg-muted'
        }`}
        aria-label="Follow system"
      >
        <Monitor className="h-4 w-4" />
      </button>
    </div>
  );
}
