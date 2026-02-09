'use client';

import { useState } from 'react';

interface CollectButtonProps {
  onCollectionComplete?: () => void;
  lastCollected?: Date | null;
}

export function CollectButton({
  onCollectionComplete,
  lastCollected,
}: CollectButtonProps) {
  const [isCollecting, setIsCollecting] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const handleCollect = async () => {
    setIsCollecting(true);
    setResult(null);

    try {
      const response = await fetch('/api/collect', {
        method: 'POST',
      });

      const data = await response.json();

      if (data.success) {
        setResult({
          success: true,
          message: `Collected ${data.tweetsCollected} tweets (${data.estimatedCost})`,
        });
        onCollectionComplete?.();
      } else {
        setResult({
          success: false,
          message: data.error || 'Collection failed',
        });
      }
    } catch (error) {
      setResult({
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    } finally {
      setIsCollecting(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      <button
        onClick={handleCollect}
        disabled={isCollecting}
        className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
          isCollecting
            ? 'bg-zinc-700 text-zinc-400 cursor-not-allowed'
            : 'bg-blue-600 text-white hover:bg-blue-500'
        }`}
      >
        {isCollecting ? (
          <span className="flex items-center gap-2">
            <svg
              className="animate-spin h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Collecting...
          </span>
        ) : (
          'Collect Data'
        )}
      </button>

      <div className="text-sm text-zinc-500">
        {result && (
          <span className={result.success ? 'text-green-500' : 'text-red-500'}>
            {result.message}
          </span>
        )}
        {!result && lastCollected && (
          <span>Last collected: {formatTimeAgo(lastCollected)}</span>
        )}
      </div>
    </div>
  );
}

function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffMins < 60) return `${diffMins} minutes ago`;
  if (diffHours < 24) return `${diffHours} hours ago`;
  return date.toLocaleDateString();
}
