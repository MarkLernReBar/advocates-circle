import React, { ButtonHTMLAttributes, ReactNode } from 'react';
// Remove unused import
// import { useTheme } from '../theme/ThemeProvider';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'text' | 'danger';
  size?: 'small' | 'medium' | 'large';
  className?: string;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  loading?: boolean;
}

/**
 * Primary button component for user interaction
 */
const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'medium',
  className = '', 
  icon,
  iconPosition = 'left',
  fullWidth = false,
  loading = false,
  disabled,
  ...props 
}) => {
  // Remove unused variable
  // const { colors } = useTheme();
  
  // Determine base styles based on variant
  const variantClasses = {
    primary: 'bg-primary-main text-white hover:bg-primary-dark focus:ring-primary-light',
    secondary: 'bg-white text-primary-main border border-primary-main hover:bg-primary-light hover:bg-opacity-20 focus:ring-primary-light',
    text: 'bg-transparent text-primary-main hover:bg-primary-light hover:bg-opacity-10 focus:ring-primary-light',
    danger: 'bg-error text-white hover:bg-opacity-90 focus:ring-error/30'
  };
  
  // Determine size styles
  const sizeClasses = {
    small: 'py-1 px-3 text-xs',
    medium: 'py-2 px-4 text-sm',
    large: 'py-3 px-6 text-base'
  };
  
  const isDisabled = disabled || loading;
  
  return (
    <button 
      className={`
        ${variantClasses[variant]} 
        ${sizeClasses[size]}
        ${fullWidth ? 'w-full' : ''}
        inline-flex items-center justify-center gap-2 font-medium rounded-md
        transition-colors duration-200
        focus:outline-none focus:ring-2 focus:ring-offset-2
        ${isDisabled ? 'opacity-60 cursor-not-allowed' : ''}
        ${className}
      `} 
      disabled={isDisabled}
      {...props}
    >
      {loading && (
        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
      )}
      
      {!loading && icon && iconPosition === 'left' && (
        <span className="btn-icon">{icon}</span>
      )}
      
      <span>{children}</span>
      
      {!loading && icon && iconPosition === 'right' && (
        <span className="btn-icon">{icon}</span>
      )}
    </button>
  );
};

export default Button; 