'use client';

import type { Author } from '@/lib/types';

interface AuthorLeaderboardProps {
  authors: Author[];
  onAuthorClick?: (username: string) => void;
}

export function AuthorLeaderboard({
  authors,
  onAuthorClick,
}: AuthorLeaderboardProps) {
  if (authors.length === 0) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
        <h3 className="text-sm font-medium text-white mb-4">Top Authors</h3>
        <p className="text-zinc-500 text-sm">No data available</p>
      </div>
    );
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
      <h3 className="text-sm font-medium text-white mb-4">Top Authors</h3>

      <div className="space-y-3">
        {authors.slice(0, 10).map((author, index) => (
          <div
            key={author.author_id}
            className="flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <span className="text-xs text-zinc-500 w-4">
                {index + 1}
              </span>
              <div
                className="w-6 h-6 bg-zinc-800 rounded-full flex items-center justify-center text-xs font-medium text-zinc-400 cursor-pointer hover:bg-zinc-700"
                onClick={() => onAuthorClick?.(author.username)}
              >
                {author.username.charAt(0).toUpperCase()}
              </div>
              <div>
                <p
                  className="text-sm text-white cursor-pointer hover:text-blue-400"
                  onClick={() => onAuthorClick?.(author.username)}
                >
                  @{author.username}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-white">
                {author.total_mentions} mentions
              </p>
              <p className="text-xs text-zinc-500">
                {author.total_engagement.toLocaleString()} engagement
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
