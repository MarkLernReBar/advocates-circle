import React from 'react';
import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  variant?: 'default' | 'challenge' | 'reward' | 'feature';
  elevation?: 'none' | 'low' | 'medium' | 'high';
  onClick?: () => void;
}

interface CardSubComponentProps {
  children: ReactNode;
  className?: string;
}

interface CardSubComponents {
  Header: React.FC<CardSubComponentProps>;
  Content: React.FC<CardSubComponentProps>;
  Footer: React.FC<CardSubComponentProps>;
  Title: React.FC<CardSubComponentProps>;
  Subtitle: React.FC<CardSubComponentProps>;
  Actions: React.FC<CardSubComponentProps>;
}

const Card: React.FC<CardProps> & CardSubComponents = ({ 
  children, 
  className = '', 
  hover = false,
  variant = 'default',
  elevation = 'low',
  onClick
}: CardProps) => {
  // Variant styles
  const variantStyles = {
    default: 'bg-white rounded-lg overflow-hidden',
    challenge: 'bg-white rounded-lg overflow-hidden border border-neutral-200',
    reward: 'bg-white rounded-lg overflow-hidden border-l-4 border-l-accent-orange border border-neutral-200',
    feature: 'bg-gradient-to-r from-primary-light to-secondary-light bg-opacity-10 rounded-lg overflow-hidden'
  };
  
  // Elevation styles
  const elevationStyles = {
    none: '',
    low: 'shadow-sm',
    medium: 'shadow',
    high: 'shadow-md'
  };
  
  // Hover effect
  const hoverStyles = hover 
    ? 'transition-all duration-300 hover:shadow-md hover:-translate-y-1' 
    : '';
  
  // Interactive style
  const interactiveStyles = onClick 
    ? 'cursor-pointer' 
    : '';
  
  return (
    <div 
      className={`
        ${variantStyles[variant]}
        ${elevationStyles[elevation]}
        ${hoverStyles}
        ${interactiveStyles}
        ${className}
      `}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

// Sub-components
Card.Header = ({ children, className = '' }: CardSubComponentProps) => (
  <div className={`p-4 border-b border-neutral-200 ${className}`}>
    {children}
  </div>
);

Card.Content = ({ children, className = '' }: CardSubComponentProps) => (
  <div className={`p-4 ${className}`}>
    {children}
  </div>
);

Card.Footer = ({ children, className = '' }: CardSubComponentProps) => (
  <div className={`p-4 border-t border-neutral-200 flex justify-between items-center ${className}`}>
    {children}
  </div>
);

Card.Title = ({ children, className = '' }: CardSubComponentProps) => (
  <h3 className={`text-lg font-semibold text-neutral-800 ${className}`}>
    {children}
  </h3>
);

Card.Subtitle = ({ children, className = '' }: CardSubComponentProps) => (
  <p className={`text-sm text-neutral-600 ${className}`}>
    {children}
  </p>
);

Card.Actions = ({ children, className = '' }: CardSubComponentProps) => (
  <div className={`flex items-center gap-2 ${className}`}>
    {children}
  </div>
);

export default Card; 