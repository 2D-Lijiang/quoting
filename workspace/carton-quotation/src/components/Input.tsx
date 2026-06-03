import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  suffix?: string;
}

export default function Input({ label, error, suffix, className = '', ...props }: InputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-xs font-medium text-[#8D6E63] mb-1.5 ml-1">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          className={`
            w-full h-11 px-3.5 text-sm rounded-xl
            bg-[#FBF7F2] border outline-none
            transition-all duration-200
            placeholder:text-[#BCAAA4]
            ${error ? 'border-[#D32F2F] focus:border-[#D32F2F]' : 'border-[#E0D5CB] focus:border-[#C95E3A]'}
            ${suffix ? 'pr-10' : ''}
            ${className}
          `}
          {...props}
        />
        {suffix && (
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-[#8D6E63]">
            {suffix}
          </span>
        )}
      </div>
      {error && <p className="text-xs text-[#D32F2F] mt-1 ml-1">{error}</p>}
    </div>
  );
}

interface SelectProps extends InputHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
}

export function Select({ label, options, className = '', ...props }: SelectProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-xs font-medium text-[#8D6E63] mb-1.5 ml-1">
          {label}
        </label>
      )}
      <select
        className={`
          w-full h-11 px-3.5 text-sm rounded-xl
          bg-[#FBF7F2] border border-[#E0D5CB]
          outline-none focus:border-[#C95E3A]
          appearance-none transition-all duration-200
          bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238D6E63' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")]
          bg-[length:12px] bg-[right_12px_center] bg-no-repeat
          ${className}
        `}
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}