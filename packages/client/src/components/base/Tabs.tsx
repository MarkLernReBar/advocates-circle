import React from 'react';

interface TabsProps {
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
  variant?: 'default' | 'pills';
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({ 
  value, 
  onChange, 
  children,
  variant = 'default',
  className = ''
}) => {
  return (
    <div className={`border-b border-gray-200 ${className}`}>
      <div className="flex space-x-2 overflow-x-auto">
        {React.Children.map(children, (child) => {
          if (React.isValidElement(child)) {
            return React.cloneElement(child as React.ReactElement<any>, {
              isActive: child.props.value === value,
              onClick: () => onChange(child.props.value),
              variant
            });
          }
          return child;
        })}
      </div>
    </div>
  );
};

interface TabProps {
  value: string;
  label: string;
  isActive?: boolean;
  onClick?: () => void;
  variant?: 'default' | 'pills';
}

export const Tab: React.FC<TabProps> = ({ 
  label, 
  isActive, 
  onClick,
  variant = 'default'
}) => {
  const defaultStyles = isActive
    ? 'border-b-2 border-primary-main text-primary-main'
    : 'border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300';
  
  const pillStyles = isActive
    ? 'bg-primary-main text-white rounded-full'
    : 'text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-full';
  
  const styles = variant === 'default' ? defaultStyles : pillStyles;
  
  return (
    <button
      className={`py-2 px-4 text-sm font-medium ${styles}`}
      onClick={onClick}
    >
      {label}
    </button>
  );
};

export default Tabs; 