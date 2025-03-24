import { InputHTMLAttributes, forwardRef, ReactNode } from 'react';
import Typography from './Typography';

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  helperText?: string;
  error?: boolean;
  fullWidth?: boolean;
  className?: string;
  containerClassName?: string;
  size?: 'small' | 'medium' | 'large';
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({
  label,
  helperText,
  error = false,
  fullWidth = true,
  className = '',
  containerClassName = '',
  size = 'medium',
  startAdornment,
  endAdornment,
  disabled,
  id,
  ...props
}, ref) => {
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
  
  const sizeClasses = {
    small: 'py-1 px-2 text-sm',
    medium: 'py-2 px-3 text-base',
    large: 'py-3 px-4 text-lg'
  };
  
  return (
    <div className={`mb-4 ${fullWidth ? 'w-full' : ''} ${containerClassName}`}>
      {label && (
        <label htmlFor={inputId} className="block mb-1 font-medium text-sm">
          {label}
        </label>
      )}
      
      <div className="relative">
        {startAdornment && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-neutral-500">
            {startAdornment}
          </div>
        )}
        
        <input
          ref={ref}
          id={inputId}
          className={`
            w-full border rounded-md bg-white
            ${sizeClasses[size]}
            ${startAdornment ? 'pl-10' : ''}
            ${endAdornment ? 'pr-10' : ''}
            ${error 
              ? 'border-error focus:ring-2 focus:ring-error/30 focus:border-error' 
              : 'border-neutral-300 focus:ring-2 focus:ring-primary-main/30 focus:border-primary-main'}
            ${disabled ? 'bg-neutral-100 text-neutral-500 cursor-not-allowed' : ''}
            transition-all duration-150 ease-in-out
            outline-none
            ${className}
          `}
          disabled={disabled}
          {...props}
        />
        
        {endAdornment && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-neutral-500">
            {endAdornment}
          </div>
        )}
      </div>
      
      {helperText && (
        <Typography 
          variant="caption" 
          color={error ? 'error' : 'muted'}
          className="mt-1"
        >
          {helperText}
        </Typography>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input; 