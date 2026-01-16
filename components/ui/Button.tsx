'use client';

import { forwardRef, ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'cta' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    loading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'primary', size = 'md', loading, disabled, children, ...props }, ref) => {
        const baseStyles = 'btn inline-flex items-center justify-center gap-2 font-medium cursor-pointer transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2';

        const variants = {
            primary: 'bg-[var(--primary)] text-white border-none hover:bg-[var(--primary-hover)] active:scale-[0.98] focus-visible:outline-[var(--primary)]',
            secondary: 'bg-transparent text-[var(--foreground)] border border-[var(--border)] hover:bg-[var(--background-hover)] hover:border-[var(--border-hover)]',
            cta: 'bg-[var(--cta)] text-white border-none hover:bg-[var(--cta-hover)] active:scale-[0.98]',
            danger: 'bg-[var(--error)] text-white border-none hover:bg-red-600 active:scale-[0.98]',
            ghost: 'bg-transparent text-[var(--text-muted)] hover:bg-[var(--background-hover)] hover:text-[var(--foreground)]',
        };

        const sizes = {
            sm: 'px-3 py-1.5 text-xs rounded-md',
            md: 'px-4 py-2 text-sm rounded-lg',
            lg: 'px-6 py-3 text-base rounded-lg',
        };

        return (
            <button
                ref={ref}
                className={clsx(
                    baseStyles,
                    variants[variant],
                    sizes[size],
                    (disabled || loading) && 'opacity-50 cursor-not-allowed',
                    className
                )}
                disabled={disabled || loading}
                {...props}
            >
                {loading && (
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                )}
                {children}
            </button>
        );
    }
);

Button.displayName = 'Button';

export { Button };
