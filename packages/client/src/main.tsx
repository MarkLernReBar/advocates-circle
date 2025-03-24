import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './components/theme/globalStyles.css';
import { ThemeProvider } from './components/theme/ThemeProvider';
import { AuthProvider } from './context/AuthContext';

// Add this for debugging
console.log('Styles are being loaded');

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </AuthProvider>
  </React.StrictMode>,
); 