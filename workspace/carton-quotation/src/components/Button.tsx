import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  icon?: ReactNode;
}

const baseStyles: Record<string, string> = {
  primary: 'bg-[#C95E3A] text-white active:bg-[#B04E2E]',
  secondary: 'bg-[#F0E6D8] text-[#5D4037] active:bg-[#E0D0B8]',
  ghost: 'bg-transparent text-[#8D6E63] active:bg-[#F0E6D8]',
  danger: 'bg-[#D32F2F] text-white active:bg-[#B71C1C]',
};

const sizeStyles: Record<string, string> = {
  sm: 'h-8 px-3 text-xs rounded-lg',
  md: 'h-10 px-4 text-sm rounded-xl',
  lg: 'h-12 px-6 text-base rounded-xl',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon,
  children,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      className={`
        inline-flex items-center justify-center gap-2 font-medium
        transition-all duration-200 active:scale-95
        disabled:opacity-40 disabled:active:scale-100
        ${baseStyles[variant]}
        ${sizeStyles[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}