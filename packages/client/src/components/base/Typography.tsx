/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { ReactNode } from 'react';

type TypographyVariant = 
  | 'h1' 
  | 'h2' 
  | 'h3' 
  | 'h4' 
  | 'subtitle1' 
  | 'subtitle2' 
  | 'body1' 
  | 'body2' 
  | 'caption' 
  | 'button';

type TypographyColor = 
  | 'default' 
  | 'primary' 
  | 'secondary' 
  | 'subtle' 
  | 'muted' 
  | 'inverse'
  | 'error'
  | 'white'
  | string;

interface TypographyProps {
  variant?: TypographyVariant;
  color?: TypographyColor;
  children: ReactNode;
  className?: string;
  gutterBottom?: boolean;
  as?: React.ElementType;
}

export const Typography: React.FC<TypographyProps> = ({
  variant = 'body1',
  color = 'default',
  children,
  className = '',
  gutterBottom = false,
  as,
}) => {
  const Component = as || getDefaultComponent(variant);

  // Map variants to Tailwind classes
  const variantClasses = {
    h1: 'text-3xl font-bold leading-tight',
    h2: 'text-2xl font-bold leading-tight',
    h3: 'text-xl font-semibold leading-snug',
    h4: 'text-lg font-semibold leading-snug',
    subtitle1: 'text-lg font-medium leading-normal',
    subtitle2: 'text-base font-medium leading-normal',
    body1: 'text-base font-normal leading-normal',
    body2: 'text-sm font-normal leading-relaxed',
    caption: 'text-xs font-normal leading-normal',
    button: 'text-sm font-medium leading-normal',
  };

  // Map colors to Tailwind classes
  const colorClasses: Record<string, string> = {
    default: 'text-neutral-800',
    primary: 'text-primary-main',
    secondary: 'text-secondary-main',
    subtle: 'text-neutral-600',
    muted: 'text-neutral-500',
    inverse: 'text-white',
    white: 'text-white',
    error: 'text-error',
  };

  // Use the color class from the mapping or use the color directly as a style
  const colorClass = colorClasses[color] || '';
  const style = !colorClasses[color] ? { color } : undefined;

  const gutterClass = gutterBottom ? 'mb-2' : '';

  return (
    <Component 
      className={`
        ${variantClasses[variant]} 
        ${colorClass} 
        ${gutterClass} 
        font-sans
        ${className}
      `.trim()}
      style={style}
    >
      {children}
    </Component>
  );
};

function getDefaultComponent(variant: TypographyVariant): React.ElementType {
  switch (variant) {
    case 'h1':
      return 'h1';
    case 'h2':
      return 'h2';
    case 'h3':
      return 'h3';
    case 'h4':
      return 'h4';
    case 'subtitle1':
    case 'subtitle2':
      return 'h6';
    case 'body1':
    case 'body2':
      return 'p';
    case 'caption':
      return 'span';
    case 'button':
      return 'span';
    default:
      return 'p';
  }
}

export default Typography; 