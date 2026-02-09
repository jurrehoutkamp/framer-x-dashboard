'use client';

import { useState, useEffect, useCallback } from 'react';
import { MetricCard } from '@/components/MetricCard';
import { CollectButton } from '@/components/CollectButton';
import { TrendChart } from '@/components/TrendChart';
import { TopTweetsCard } from '@/components/TopTweetsCard';
import { SentimentGauge } from '@/components/SentimentGauge';
import { AuthorLeaderboard } from '@/components/AuthorLeaderboard';
import { HashtagCloud } from '@/components/HashtagCloud';
import type { Tweet, Author, HashtagStat } from '@/lib/types';

interface MetricsData {
  dataPoints: {
    time: string;
    count: number;
    engagement: number;
    sentiment: {
      positive: number;
      negative: number;
      neutral: number;
    };
  }[];
  summary: {
    totalTweets: number;
    avgEngagement: number;
    totalAuthors: number;
    sentimentBreakdown: {
      positive: number;
      negative: number;
      neutral: number;
    };
  };
}

export default function Dashboard() {
  const [period, setPeriod] = useState<'24h' | '7d' | '30d'>('7d');
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [metrics, setMetrics] = useState<MetricsData | null>(null);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [hashtags, setHashtags] = useState<HashtagStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastCollected, setLastCollected] = useState<Date | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [tweetsRes, metricsRes, authorsRes, hashtagsRes] = await Promise.all([
        fetch(`/api/tweets?limit=10&sortBy=engagement`),
        fetch(`/api/metrics?period=${period}`),
        fetch('/api/authors?limit=10'),
        fetch('/api/hashtags?limit=20'),
      ]);

      const [tweetsData, metricsData, authorsData, hashtagsData] = await Promise.all([
        tweetsRes.json(),
        metricsRes.json(),
        authorsRes.json(),
        hashtagsRes.json(),
      ]);

      setTweets(tweetsData.tweets || []);
      setMetrics(metricsData);
      setAuthors(authorsData.authors || []);
      setHashtags(hashtagsData.hashtags || []);

      // Get last collected time from most recent tweet
      if (tweetsData.tweets?.length > 0) {
        const mostRecent = tweetsData.tweets.reduce(
          (latest: Tweet, tweet: Tweet) =>
            new Date(tweet.collected_at) > new Date(latest.collected_at)
              ? tweet
              : latest,
          tweetsData.tweets[0]
        );
        setLastCollected(new Date(mostRecent.collected_at));
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCollectionComplete = () => {
    fetchData();
  };

  const handleAuthorClick = (username: string) => {
    window.open(`https://x.com/${username}`, '_blank');
  };

  const handleHashtagClick = (tag: string) => {
    window.open(`https://x.com/search?q=%23${tag}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-black p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Framer X Dashboard
            </h1>
            <p className="text-sm text-zinc-500">
              Track Framer popularity on X/Twitter
            </p>
          </div>
          <div className="flex items-center gap-4">
            <CollectButton
              onCollectionComplete={handleCollectionComplete}
              lastCollected={lastCollected}
            />
          </div>
        </div>

        {/* Period selector */}
        <div className="flex gap-2 mb-6">
          {(['24h', '7d', '30d'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                period === p
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <MetricCard
            title="Total Mentions"
            value={metrics?.summary?.totalTweets ?? 0}
            subtitle={`Last ${period}`}
          />
          <MetricCard
            title="Avg Engagement"
            value={metrics?.summary?.avgEngagement ?? 0}
            subtitle="Score per tweet"
          />
          <MetricCard
            title="Unique Authors"
            value={metrics?.summary?.totalAuthors ?? 0}
            subtitle="People talking"
          />
          <MetricCard
            title="Positive Sentiment"
            value={`${
              metrics?.summary?.sentimentBreakdown
                ? Math.round(
                    (metrics.summary.sentimentBreakdown.positive /
                      (metrics.summary.sentimentBreakdown.positive +
                        metrics.summary.sentimentBreakdown.negative +
                        metrics.summary.sentimentBreakdown.neutral || 1)) *
                      100
                  )
                : 0
            }%`}
            subtitle="Of all tweets"
          />
        </div>

        {/* Loading state */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin h-8 w-8 border-2 border-blue-500 border-t-transparent rounded-full" />
          </div>
        )}

        {/* Main content */}
        {!loading && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left column - Charts and tweets */}
            <div className="lg:col-span-2 space-y-6">
              {/* Trend charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TrendChart
                  data={metrics?.dataPoints || []}
                  metric="count"
                  height={180}
                />
                <TrendChart
                  data={metrics?.dataPoints || []}
                  metric="engagement"
                  height={180}
                />
              </div>

              {/* Sentiment */}
              <SentimentGauge
                positive={metrics?.summary?.sentimentBreakdown?.positive ?? 0}
                negative={metrics?.summary?.sentimentBreakdown?.negative ?? 0}
                neutral={metrics?.summary?.sentimentBreakdown?.neutral ?? 0}
              />

              {/* Top tweets */}
              <TopTweetsCard tweets={tweets} title="Top Engaging Tweets" />
            </div>

            {/* Right column - Sidebar */}
            <div className="space-y-6">
              <AuthorLeaderboard
                authors={authors}
                onAuthorClick={handleAuthorClick}
              />
              <HashtagCloud
                hashtags={hashtags}
                onHashtagClick={handleHashtagClick}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
