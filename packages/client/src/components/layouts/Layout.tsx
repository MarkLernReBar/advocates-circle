import React, { ReactNode } from 'react';
import Navigation from '../shared/Navigation';
import Footer from '../shared/Footer';

export interface LayoutProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'dashboard';
}

/**
 * A unified Layout component that can be used for both regular and dashboard layouts
 */
const Layout: React.FC<LayoutProps> = ({ 
  children,
  className = '',
  variant = 'default'
}) => {
  // Apply different background styles based on variant
  const backgroundClass = variant === 'dashboard' ? 'bg-background-alt' : '';
  
  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      
      <main className={`flex-grow ${backgroundClass} ${className}`}>
        <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Layout; 