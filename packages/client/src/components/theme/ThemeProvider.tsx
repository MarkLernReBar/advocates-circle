/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, ReactNode } from 'react';
import { colors } from './colors';
import { typography, Typography } from './typography';
import { spacing, SpacingValues } from './spacing';

type ThemeContextType = {
  colors: typeof colors;
  typography: Typography;
  spacing: SpacingValues;
};

const defaultThemeContext: ThemeContextType = {
  colors,
  typography,
  spacing
};

const ThemeContext = createContext<ThemeContextType>(defaultThemeContext);

export const useTheme = () => useContext(ThemeContext);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  return (
    <ThemeContext.Provider value={defaultThemeContext}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider; 