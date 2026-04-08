import { clsx, type ClassValue } from 'clsx';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { forwardRef } from 'react';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, icon, ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5 focus-within:ring-0">
        {label ? (
          <label className="text-[10px] uppercase tracking-[0.2em] text-cyan-400/70 font-display font-black px-1">
            {label}
          </label>
        ) : null}

        <div className="relative group">
          {icon ? (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyber-cyan transition-colors">
              {icon}
            </div>
          ) : null}

          <input
            ref={ref}
            className={cn(
              'w-full bg-slate-900 border border-white/10 rounded-cyber px-4 py-2.5 text-sm font-sans placeholder:text-slate-600 transition-all focus:outline-none focus:border-cyber-cyan focus:bg-slate-800 focus:shadow-[0_0_15px_rgba(34,211,238,0.1)]',
              icon && 'pl-10',
              error && 'border-red-500/50 focus:border-red-500 focus:shadow-red-500/20',
              className
            )}
            {...props}
          />
        </div>

        {error ? (
          <p className="text-[10px] text-red-400 uppercase tracking-wider px-1 animate-in fade-in slide-in-from-top-1">
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };
