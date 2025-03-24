import { createContext } from 'react';
import { User, LoginCredentials, RegisterData } from '../services/auth';

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
}

// Create context in separate file for React refresh compatibility
export const AuthContext = createContext<AuthContextType | undefined>(undefined); 