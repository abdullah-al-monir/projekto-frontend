import { createContext } from 'react';
import type { User } from '../types';

export type AuthContextType = {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  setToken: React.Dispatch<React.SetStateAction<string | null>>;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
