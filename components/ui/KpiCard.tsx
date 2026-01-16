import { clsx } from 'clsx';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface KpiCardProps {
    label: string;
    value: string | number;
    trend?: {
        value: number;
        label?: string;
    };
    icon?: React.ReactNode;
    className?: string;
}

export function KpiCard({ label, value, trend, icon, className }: KpiCardProps) {
    const isPositive = trend && trend.value >= 0;

    return (
        <div className={clsx('kpi-card', className)}>
            <div className="flex items-start justify-between">
                <div>
                    <p className="kpi-label">{label}</p>
                    <p className="kpi-value mt-1">{value}</p>
                    {trend && (
                        <div className={clsx('kpi-trend mt-2', isPositive ? 'kpi-trend-up' : 'kpi-trend-down')}>
                            {isPositive ? (
                                <TrendingUp className="w-3 h-3" />
                            ) : (
                                <TrendingDown className="w-3 h-3" />
                            )}
                            <span>{isPositive ? '+' : ''}{trend.value}%</span>
                            {trend.label && <span className="text-[var(--text-light)] ml-1">{trend.label}</span>}
                        </div>
                    )}
                </div>
                {icon && (
                    <div className="p-2 rounded-lg bg-[var(--primary-light)] text-[var(--primary)]">
                        {icon}
                    </div>
                )}
            </div>
        </div>
    );
}
