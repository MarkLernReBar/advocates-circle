import React, { ReactNode } from 'react';
import LoadingSpinner from './LoadingSpinner';

interface LoadingContainerProps {
  children: ReactNode;
  isLoading: boolean;
  className?: string;
  spinnerSize?: 'small' | 'medium' | 'large';
  spinnerColor?: 'primary' | 'secondary' | 'white';
  overlay?: boolean;
  overlayOpacity?: 'light' | 'medium' | 'dark';
}

const LoadingContainer: React.FC<LoadingContainerProps> = ({
  children,
  isLoading,
  className = '',
  spinnerSize = 'medium',
  spinnerColor = 'primary',
  overlay = true,
  overlayOpacity = 'medium'
}) => {
  const overlayOpacityClasses = {
    light: 'bg-white bg-opacity-30',
    medium: 'bg-white bg-opacity-70',
    dark: 'bg-white bg-opacity-90'
  };

  return (
    <div className={`relative ${className}`}>
      {isLoading && overlay && (
        <div className={`absolute inset-0 flex items-center justify-center z-10 ${overlayOpacityClasses[overlayOpacity]}`}>
          <LoadingSpinner size={spinnerSize} color={spinnerColor} />
        </div>
      )}
      
      {isLoading && !overlay && (
        <div className="flex justify-center my-4">
          <LoadingSpinner size={spinnerSize} color={spinnerColor} />
        </div>
      )}
      
      <div className={isLoading ? 'opacity-60 pointer-events-none transition-opacity duration-200' : ''}>
        {children}
      </div>
    </div>
  );
};

export default LoadingContainer; 