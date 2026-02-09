'use client';

interface SentimentGaugeProps {
  positive: number;
  negative: number;
  neutral: number;
}

export function SentimentGauge({
  positive,
  negative,
  neutral,
}: SentimentGaugeProps) {
  const total = positive + negative + neutral;
  if (total === 0) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
        <h3 className="text-sm font-medium text-white mb-4">Sentiment</h3>
        <p className="text-zinc-500 text-sm">No data available</p>
      </div>
    );
  }

  const positivePercent = Math.round((positive / total) * 100);
  const negativePercent = Math.round((negative / total) * 100);
  const neutralPercent = Math.round((neutral / total) * 100);

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
      <h3 className="text-sm font-medium text-white mb-4">Sentiment</h3>

      {/* Stacked bar */}
      <div className="flex h-4 rounded overflow-hidden mb-4">
        <div
          className="bg-green-500"
          style={{ width: `${positivePercent}%` }}
        />
        <div
          className="bg-zinc-600"
          style={{ width: `${neutralPercent}%` }}
        />
        <div
          className="bg-red-500"
          style={{ width: `${negativePercent}%` }}
        />
      </div>

      {/* Legend */}
      <div className="flex justify-between text-xs">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-green-500" />
          <span className="text-zinc-400">
            Positive <span className="text-white">{positivePercent}%</span>
          </span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-zinc-600" />
          <span className="text-zinc-400">
            Neutral <span className="text-white">{neutralPercent}%</span>
          </span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-red-500" />
          <span className="text-zinc-400">
            Negative <span className="text-white">{negativePercent}%</span>
          </span>
        </div>
      </div>
    </div>
  );
}
