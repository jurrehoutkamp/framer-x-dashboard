/**
 * TypeScript interfaces for Framer X Dashboard
 */

// Tweet from X API (matches x-research skill output)
export interface XTweet {
  id: string;
  text: string;
  author_id: string;
  username: string;
  name: string;
  created_at: string;
  conversation_id: string;
  metrics: {
    likes: number;
    retweets: number;
    replies: number;
    quotes: number;
    impressions: number;
    bookmarks: number;
  };
  urls: string[];
  mentions: string[];
  hashtags: string[];
  tweet_url: string;
}

// Tweet stored in database
export interface Tweet {
  id: number;
  tweet_id: string;
  text: string;
  author_id: string;
  username: string;
  display_name: string | null;
  created_at: Date;
  collected_at: Date;
  likes: number;
  retweets: number;
  replies: number;
  quotes: number;
  impressions: number;
  bookmarks: number;
  engagement_score: number;
  sentiment: 'positive' | 'negative' | 'neutral';
  query_matched: string;
  tweet_url: string;
  urls: string[];
  mentions: string[];
  hashtags: string[];
}

// Time-series snapshot for trend charts
export interface MetricsSnapshot {
  id: number;
  snapshot_time: Date;
  query: string;
  tweet_count: number;
  unique_authors: number;
  total_likes: number;
  total_impressions: number;
  avg_engagement_score: number;
  positive_count: number;
  negative_count: number;
  neutral_count: number;
}

// Author in leaderboard
export interface Author {
  id: number;
  author_id: string;
  username: string;
  display_name: string | null;
  total_mentions: number;
  total_engagement: number;
  first_seen_at: Date;
  last_seen_at: Date;
  last_tweet_url: string | null;
}

// Hashtag stats
export interface HashtagStat {
  tag: string;
  count: number;
  avg_engagement: number;
}

// Search queries configuration
export interface SearchQuery {
  query: string;
  displayName: string;
}

// API response types
export interface CollectResponse {
  success: boolean;
  tweetsCollected: number;
  queriesProcessed: number;
  errors: string[];
  timestamp: string;
}

export interface TweetsResponse {
  tweets: Tweet[];
  total: number;
  offset: number;
  limit: number;
}

export interface MetricsResponse {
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
    sentimentBreakdown: {
      positive: number;
      negative: number;
      neutral: number;
    };
  };
}

export interface AuthorsResponse {
  authors: Author[];
}

export interface HashtagsResponse {
  hashtags: HashtagStat[];
}

// Query options
export interface TweetQueryOptions {
  query?: string;
  author?: string;
  sentiment?: 'positive' | 'negative' | 'neutral';
  minEngagement?: number;
  limit?: number;
  offset?: number;
  since?: string;
  until?: string;
  sortBy?: 'engagement' | 'recent' | 'likes' | 'impressions';
}

export interface MetricsQueryOptions {
  query?: string;
  period?: '24h' | '7d' | '30d';
}

export interface AuthorQueryOptions {
  limit?: number;
  sortBy?: 'mentions' | 'engagement';
  period?: '7d' | '30d' | 'all';
}

export interface HashtagQueryOptions {
  limit?: number;
  period?: '7d' | '30d';
}

// Framer search queries
export const FRAMER_QUERIES: SearchQuery[] = [
  { query: '@framer', displayName: '@framer' },
  { query: '"framer templates" -is:retweet', displayName: 'Framer Templates' },
  { query: '"framer components" -is:retweet', displayName: 'Framer Components' },
  { query: '"framer website" -is:retweet', displayName: 'Framer Website' },
  { query: '"framer design" -is:retweet', displayName: 'Framer Design' },
  { query: '"made with framer" -is:retweet', displayName: 'Made with Framer' },
];
