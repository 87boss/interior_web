import { clsx } from 'clsx';

type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'neutral';

interface BadgeProps {
    variant?: BadgeVariant;
    children: React.ReactNode;
    className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
    success: 'bg-[var(--success-light)] text-green-800',
    warning: 'bg-[var(--warning-light)] text-amber-800',
    error: 'bg-[var(--error-light)] text-red-800',
    info: 'bg-[var(--info-light)] text-sky-800',
    neutral: 'bg-[var(--background-hover)] text-[var(--text-muted)]',
};

export function Badge({ variant = 'neutral', children, className }: BadgeProps) {
    return (
        <span
            className={clsx(
                'inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full',
                variantStyles[variant],
                className
            )}
        >
            {children}
        </span>
    );
}
