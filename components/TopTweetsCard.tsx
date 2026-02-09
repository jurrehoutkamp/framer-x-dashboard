'use client';

import type { Tweet } from '@/lib/types';
import { TweetCard } from './TweetCard';

interface TopTweetsCardProps {
  tweets: Tweet[];
  title?: string;
}

export function TopTweetsCard({
  tweets,
  title = 'Top Tweets',
}: TopTweetsCardProps) {
  if (tweets.length === 0) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
        <h3 className="text-sm font-medium text-white mb-4">{title}</h3>
        <p className="text-zinc-500 text-sm">No tweets available</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-sm font-medium text-white mb-4">{title}</h3>
      <div className="space-y-3">
        {tweets.map((tweet) => (
          <TweetCard key={tweet.tweet_id} tweet={tweet} />
        ))}
      </div>
    </div>
  );
}
