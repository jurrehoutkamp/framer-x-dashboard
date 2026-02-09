'use client';

import { useMemo } from 'react';

interface DataPoint {
  time: string;
  count: number;
  engagement: number;
  sentiment: {
    positive: number;
    negative: number;
    neutral: number;
  };
}

interface TrendChartProps {
  data: DataPoint[];
  metric: 'count' | 'engagement';
  height?: number;
}

export function TrendChart({ data, metric, height = 200 }: TrendChartProps) {
  const chartData = useMemo(() => {
    if (data.length === 0) return { points: '', max: 0, min: 0 };

    const values = data.map((d) => d[metric]);
    const max = Math.max(...values);
    const min = Math.min(...values);
    const range = max - min || 1;

    const width = 100;
    const padding = 5;
    const chartHeight = height - padding * 2;

    const points = data
      .map((d, i) => {
        const x = (i / (data.length - 1 || 1)) * width;
        const y = chartHeight - ((d[metric] - min) / range) * chartHeight + padding;
        return `${x},${y}`;
      })
      .join(' ');

    return { points, max, min };
  }, [data, metric, height]);

  if (data.length === 0) {
    return (
      <div
        className="flex items-center justify-center bg-zinc-900 rounded-lg"
        style={{ height }}
      >
        <p className="text-zinc-500 text-sm">No data available</p>
      </div>
    );
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-white">
          {metric === 'count' ? 'Tweet Volume' : 'Avg Engagement'}
        </h3>
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <span>Max: {chartData.max}</span>
          <span>Min: {chartData.min}</span>
        </div>
      </div>

      <svg
        viewBox={`0 0 100 ${height}`}
        className="w-full"
        preserveAspectRatio="none"
        style={{ height }}
      >
        {/* Grid lines */}
        <line
          x1="0"
          y1={height / 4}
          x2="100"
          y2={height / 4}
          stroke="#27272a"
          strokeWidth="0.5"
        />
        <line
          x1="0"
          y1={height / 2}
          x2="100"
          y2={height / 2}
          stroke="#27272a"
          strokeWidth="0.5"
        />
        <line
          x1="0"
          y1={(height * 3) / 4}
          x2="100"
          y2={(height * 3) / 4}
          stroke="#27272a"
          strokeWidth="0.5"
        />

        {/* Area fill */}
        <polygon
          points={`0,${height} ${chartData.points} 100,${height}`}
          fill="url(#gradient)"
          opacity="0.3"
        />

        {/* Line */}
        <polyline
          points={chartData.points}
          fill="none"
          stroke="#3b82f6"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />

        {/* Gradient definition */}
        <defs>
          <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Time labels */}
      <div className="flex justify-between mt-2 text-xs text-zinc-500">
        <span>{formatDate(data[0]?.time)}</span>
        <span>{formatDate(data[data.length - 1]?.time)}</span>
      </div>
    </div>
  );
}

function formatDate(dateString?: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}
