'use client';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  className?: string;
}

export function MetricCard({
  title,
  value,
  subtitle,
  trend,
  className = '',
}: MetricCardProps) {
  const trendIcon = trend === 'up' ? '+' : trend === 'down' ? '-' : '';
  const trendColor =
    trend === 'up'
      ? 'text-green-500'
      : trend === 'down'
        ? 'text-red-500'
        : 'text-gray-500';

  return (
    <div
      className={`bg-zinc-900 border border-zinc-800 rounded-lg p-4 ${className}`}
    >
      <p className="text-sm text-zinc-400 mb-1">{title}</p>
      <div className="flex items-baseline gap-2">
        <p className="text-2xl font-semibold text-white">{value}</p>
        {trend && (
          <span className={`text-sm ${trendColor}`}>{trendIcon}</span>
        )}
      </div>
      {subtitle && <p className="text-xs text-zinc-500 mt-1">{subtitle}</p>}
    </div>
  );
}
