import React from 'react';

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  className?: string;
}

const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  size = 'medium',
  disabled = false,
  className = '',
}) => {
  const sizeClasses = {
    small: {
      switch: 'w-8 h-4',
      dot: 'h-3 w-3',
      translate: 'translate-x-4',
    },
    medium: {
      switch: 'w-11 h-6',
      dot: 'h-5 w-5',
      translate: 'translate-x-5',
    },
    large: {
      switch: 'w-14 h-7',
      dot: 'h-6 w-6',
      translate: 'translate-x-7',
    },
  };

  const { switch: switchClass, dot: dotClass, translate } = sizeClasses[size];

  return (
    <button
      type="button"
      className={`${switchClass} ${checked ? 'bg-primary-main' : 'bg-gray-200'} 
        relative inline-flex flex-shrink-0 border-2 border-transparent rounded-full 
        transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 
        focus:ring-offset-2 focus:ring-primary-main
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}`}
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      aria-pressed={checked}
    >
      <span className="sr-only">Use setting</span>
      <span
        className={`${dotClass} ${
          checked ? translate : 'translate-x-0'
        } pointer-events-none inline-block rounded-full bg-white shadow transform transition ease-in-out duration-200`}
      />
    </button>
  );
};

export default Switch; 