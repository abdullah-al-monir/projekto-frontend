import { createContext } from 'react';
import type { User } from '../types';

export interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isDarkMode: boolean;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setIsDarkMode: (isDark: boolean) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);