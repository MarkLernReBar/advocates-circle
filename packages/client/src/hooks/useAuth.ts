import { useContext } from 'react';
import { AuthContext } from '../context/AuthContextProvider';

// Export the hook separately from the Provider for proper code splitting
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 