'use client';

import type { HashtagStat } from '@/lib/types';

interface HashtagCloudProps {
  hashtags: HashtagStat[];
  onHashtagClick?: (tag: string) => void;
}

export function HashtagCloud({ hashtags, onHashtagClick }: HashtagCloudProps) {
  if (hashtags.length === 0) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
        <h3 className="text-sm font-medium text-white mb-4">Hashtags</h3>
        <p className="text-zinc-500 text-sm">No data available</p>
      </div>
    );
  }

  // Calculate sizes based on count
  const maxCount = Math.max(...hashtags.map((h) => h.count));
  const minCount = Math.min(...hashtags.map((h) => h.count));
  const range = maxCount - minCount || 1;

  const getSize = (count: number) => {
    const normalized = (count - minCount) / range;
    // Size classes from xs to lg
    if (normalized > 0.75) return 'text-lg';
    if (normalized > 0.5) return 'text-base';
    if (normalized > 0.25) return 'text-sm';
    return 'text-xs';
  };

  const getOpacity = (count: number) => {
    const normalized = (count - minCount) / range;
    return 0.5 + normalized * 0.5;
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
      <h3 className="text-sm font-medium text-white mb-4">Hashtags</h3>

      <div className="flex flex-wrap gap-2">
        {hashtags.slice(0, 20).map((hashtag) => (
          <button
            key={hashtag.tag}
            onClick={() => onHashtagClick?.(hashtag.tag)}
            className={`${getSize(hashtag.count)} px-2 py-1 bg-zinc-800 hover:bg-zinc-700 rounded text-blue-400 transition-colors`}
            style={{ opacity: getOpacity(hashtag.count) }}
            title={`${hashtag.count} tweets, avg ${hashtag.avg_engagement} engagement`}
          >
            #{hashtag.tag}
          </button>
        ))}
      </div>
    </div>
  );
}
