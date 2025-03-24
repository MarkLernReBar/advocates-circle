import React from 'react';

interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  fullWidth?: boolean;
  helperText?: string;
}

const TextField: React.FC<TextFieldProps> = ({
  label,
  error,
  fullWidth = false,
  helperText,
  className = '',
  ...props
}) => {
  const inputClasses = `px-3 py-2 bg-white border shadow-sm border-slate-300 placeholder-slate-400 
    focus:outline-none focus:border-primary-main focus:ring-primary-main block rounded-md sm:text-sm focus:ring-1
    ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''} 
    ${fullWidth ? 'w-full' : ''} 
    ${className}`;
  
  return (
    <div className={`${fullWidth ? 'w-full' : ''}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      <input
        className={inputClasses}
        {...props}
      />
      {(error || helperText) && (
        <p className={`mt-1 text-sm ${error ? 'text-red-600' : 'text-gray-500'}`}>
          {error || helperText}
        </p>
      )}
    </div>
  );
};

export default TextField; 