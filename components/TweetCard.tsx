'use client';

import type { Tweet } from '@/lib/types';
import { getSentimentColor } from '@/lib/sentiment';

interface TweetCardProps {
  tweet: Tweet;
}

export function TweetCard({ tweet }: TweetCardProps) {
  const sentimentColor = getSentimentColor(tweet.sentiment);
  const timeAgo = formatTimeAgo(new Date(tweet.created_at));

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 hover:border-zinc-700 transition-colors">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-zinc-800 rounded-full flex items-center justify-center text-xs font-medium text-zinc-400">
            {tweet.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-medium text-white">
              {tweet.display_name || tweet.username}
            </p>
            <p className="text-xs text-zinc-500">@{tweet.username}</p>
          </div>
        </div>
        <span className="text-xs text-zinc-500">{timeAgo}</span>
      </div>

      <p className="text-sm text-zinc-300 mb-3 line-clamp-3">{tweet.text}</p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs text-zinc-500">
          <span>{tweet.likes.toLocaleString()} likes</span>
          <span>{tweet.retweets.toLocaleString()} RT</span>
          <span>{tweet.replies.toLocaleString()} replies</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs ${sentimentColor}`}>
            {tweet.sentiment}
          </span>
          <a
            href={tweet.tweet_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-400 hover:text-blue-300"
          >
            View
          </a>
        </div>
      </div>

      {tweet.hashtags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {tweet.hashtags.slice(0, 5).map((tag) => (
            <span
              key={tag}
              className="text-xs bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}
