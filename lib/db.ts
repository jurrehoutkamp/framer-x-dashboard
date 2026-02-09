import { sql } from '@vercel/postgres';
import type {
  Tweet,
  MetricsSnapshot,
  Author,
  HashtagStat,
  TweetQueryOptions,
  MetricsQueryOptions,
  AuthorQueryOptions,
  HashtagQueryOptions,
  XTweet,
} from './types';
import { calculateEngagementScore, calculateSentiment } from './sentiment';

export { sql };

// Check if database is configured
const isDatabaseConfigured = !!process.env.POSTGRES_URL;

// Mock data for local development
const mockTweets: Tweet[] = [
  {
    id: 1,
    tweet_id: 'mock_1',
    text: 'Just launched my new portfolio with @framer - the animations are incredible!',
    author_id: 'user_1',
    username: 'designerdev',
    display_name: 'Designer Dev',
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000),
    collected_at: new Date(),
    likes: 245,
    retweets: 42,
    replies: 18,
    quotes: 5,
    impressions: 12500,
    bookmarks: 89,
    engagement_score: 580,
    sentiment: 'positive',
    query_matched: '@framer',
    tweet_url: 'https://x.com/designerdev/status/1',
    urls: ['https://myportfolio.com'],
    mentions: ['framer'],
    hashtags: ['framer', 'webdesign'],
  },
  {
    id: 2,
    tweet_id: 'mock_2',
    text: 'These framer templates are saving me so much time. Highly recommend the SaaS starter kit.',
    author_id: 'user_2',
    username: 'saasfounder',
    display_name: 'SaaS Founder',
    created_at: new Date(Date.now() - 4 * 60 * 60 * 1000),
    collected_at: new Date(),
    likes: 189,
    retweets: 31,
    replies: 12,
    quotes: 3,
    impressions: 8900,
    bookmarks: 67,
    engagement_score: 420,
    sentiment: 'positive',
    query_matched: '"framer templates"',
    tweet_url: 'https://x.com/saasfounder/status/2',
    urls: [],
    mentions: [],
    hashtags: ['framer', 'saas', 'templates'],
  },
  {
    id: 3,
    tweet_id: 'mock_3',
    text: 'Made with framer in just 2 hours. No code needed.',
    author_id: 'user_3',
    username: 'nocodebuilder',
    display_name: 'No Code Builder',
    created_at: new Date(Date.now() - 6 * 60 * 60 * 1000),
    collected_at: new Date(),
    likes: 156,
    retweets: 28,
    replies: 22,
    quotes: 7,
    impressions: 7200,
    bookmarks: 45,
    engagement_score: 380,
    sentiment: 'positive',
    query_matched: '"made with framer"',
    tweet_url: 'https://x.com/nocodebuilder/status/3',
    urls: ['https://mysite.framer.website'],
    mentions: [],
    hashtags: ['nocode', 'framer'],
  },
  {
    id: 4,
    tweet_id: 'mock_4',
    text: 'Framer components are so easy to customize. Built a complete design system in a day.',
    author_id: 'user_4',
    username: 'uidesigner',
    display_name: 'UI Designer',
    created_at: new Date(Date.now() - 8 * 60 * 60 * 1000),
    collected_at: new Date(),
    likes: 134,
    retweets: 19,
    replies: 8,
    quotes: 2,
    impressions: 5600,
    bookmarks: 52,
    engagement_score: 310,
    sentiment: 'positive',
    query_matched: '"framer components"',
    tweet_url: 'https://x.com/uidesigner/status/4',
    urls: [],
    mentions: [],
    hashtags: ['framer', 'designsystem'],
  },
  {
    id: 5,
    tweet_id: 'mock_5',
    text: 'Switched my framer website to a custom domain. The process was surprisingly smooth.',
    author_id: 'user_5',
    username: 'webdev',
    display_name: 'Web Developer',
    created_at: new Date(Date.now() - 12 * 60 * 60 * 1000),
    collected_at: new Date(),
    likes: 98,
    retweets: 12,
    replies: 15,
    quotes: 1,
    impressions: 4200,
    bookmarks: 28,
    engagement_score: 210,
    sentiment: 'neutral',
    query_matched: '"framer website"',
    tweet_url: 'https://x.com/webdev/status/5',
    urls: [],
    mentions: [],
    hashtags: ['framer', 'webdev'],
  },
];

const mockAuthors: Author[] = [
  {
    id: 1,
    author_id: 'user_1',
    username: 'designerdev',
    display_name: 'Designer Dev',
    total_mentions: 15,
    total_engagement: 2400,
    first_seen_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    last_seen_at: new Date(Date.now() - 2 * 60 * 60 * 1000),
    last_tweet_url: 'https://x.com/designerdev/status/1',
  },
  {
    id: 2,
    author_id: 'user_2',
    username: 'saasfounder',
    display_name: 'SaaS Founder',
    total_mentions: 12,
    total_engagement: 1800,
    first_seen_at: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
    last_seen_at: new Date(Date.now() - 4 * 60 * 60 * 1000),
    last_tweet_url: 'https://x.com/saasfounder/status/2',
  },
  {
    id: 3,
    author_id: 'user_3',
    username: 'nocodebuilder',
    display_name: 'No Code Builder',
    total_mentions: 8,
    total_engagement: 1200,
    first_seen_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    last_seen_at: new Date(Date.now() - 6 * 60 * 60 * 1000),
    last_tweet_url: 'https://x.com/nocodebuilder/status/3',
  },
];

/**
 * Initialize database tables
 */
export async function initializeDatabase(): Promise<void> {
  if (!isDatabaseConfigured) {
    console.log('Database not configured, using mock data');
    return;
  }

  // Tweets table
  await sql`
    CREATE TABLE IF NOT EXISTS tweets (
      id SERIAL PRIMARY KEY,
      tweet_id VARCHAR(255) UNIQUE NOT NULL,
      text TEXT NOT NULL,
      author_id VARCHAR(255) NOT NULL,
      username VARCHAR(255) NOT NULL,
      display_name VARCHAR(255),
      created_at TIMESTAMP NOT NULL,
      collected_at TIMESTAMP DEFAULT NOW(),
      likes INTEGER DEFAULT 0,
      retweets INTEGER DEFAULT 0,
      replies INTEGER DEFAULT 0,
      quotes INTEGER DEFAULT 0,
      impressions INTEGER DEFAULT 0,
      bookmarks INTEGER DEFAULT 0,
      engagement_score INTEGER DEFAULT 0,
      sentiment VARCHAR(20) DEFAULT 'neutral',
      query_matched VARCHAR(255),
      tweet_url TEXT NOT NULL,
      urls TEXT[],
      mentions TEXT[],
      hashtags TEXT[]
    )
  `;

  // Metrics snapshots table
  await sql`
    CREATE TABLE IF NOT EXISTS metrics_snapshots (
      id SERIAL PRIMARY KEY,
      snapshot_time TIMESTAMP NOT NULL,
      query VARCHAR(255) NOT NULL,
      tweet_count INTEGER DEFAULT 0,
      unique_authors INTEGER DEFAULT 0,
      total_likes INTEGER DEFAULT 0,
      total_impressions INTEGER DEFAULT 0,
      avg_engagement_score DECIMAL(10, 2) DEFAULT 0,
      positive_count INTEGER DEFAULT 0,
      negative_count INTEGER DEFAULT 0,
      neutral_count INTEGER DEFAULT 0,
      UNIQUE(snapshot_time, query)
    )
  `;

  // Authors table
  await sql`
    CREATE TABLE IF NOT EXISTS authors (
      id SERIAL PRIMARY KEY,
      author_id VARCHAR(255) UNIQUE NOT NULL,
      username VARCHAR(255) NOT NULL,
      display_name VARCHAR(255),
      total_mentions INTEGER DEFAULT 0,
      total_engagement INTEGER DEFAULT 0,
      first_seen_at TIMESTAMP,
      last_seen_at TIMESTAMP,
      last_tweet_url TEXT
    )
  `;

  // Indexes
  await sql`CREATE INDEX IF NOT EXISTS idx_tweets_created_at ON tweets(created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_tweets_query ON tweets(query_matched)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_tweets_author ON tweets(author_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_tweets_sentiment ON tweets(sentiment)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_tweets_engagement ON tweets(engagement_score DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_metrics_time ON metrics_snapshots(snapshot_time DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_metrics_query ON metrics_snapshots(query)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_authors_mentions ON authors(total_mentions DESC)`;
}

/**
 * Insert or update a tweet
 */
export async function upsertTweet(xTweet: XTweet, queryMatched: string): Promise<void> {
  if (!isDatabaseConfigured) {
    console.log('Database not configured, skipping insert');
    return;
  }

  const engagementScore = calculateEngagementScore(xTweet.metrics);
  const sentiment = calculateSentiment(xTweet.metrics, xTweet.text);

  // Convert arrays to PostgreSQL array format
  const urlsArray = `{${xTweet.urls.map(u => `"${u.replace(/"/g, '\\"')}"`).join(',')}}`;
  const mentionsArray = `{${xTweet.mentions.map(m => `"${m}"`).join(',')}}`;
  const hashtagsArray = `{${xTweet.hashtags.map(h => `"${h}"`).join(',')}}`;

  await sql.query(
    `INSERT INTO tweets (
      tweet_id, text, author_id, username, display_name, created_at,
      likes, retweets, replies, quotes, impressions, bookmarks,
      engagement_score, sentiment, query_matched, tweet_url,
      urls, mentions, hashtags
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
    ON CONFLICT (tweet_id) DO UPDATE SET
      likes = EXCLUDED.likes,
      retweets = EXCLUDED.retweets,
      replies = EXCLUDED.replies,
      quotes = EXCLUDED.quotes,
      impressions = EXCLUDED.impressions,
      bookmarks = EXCLUDED.bookmarks,
      engagement_score = EXCLUDED.engagement_score,
      sentiment = EXCLUDED.sentiment,
      collected_at = NOW()`,
    [
      xTweet.id, xTweet.text, xTweet.author_id, xTweet.username,
      xTweet.name, xTweet.created_at, xTweet.metrics.likes,
      xTweet.metrics.retweets, xTweet.metrics.replies, xTweet.metrics.quotes,
      xTweet.metrics.impressions, xTweet.metrics.bookmarks,
      engagementScore, sentiment, queryMatched, xTweet.tweet_url,
      urlsArray, mentionsArray, hashtagsArray
    ]
  );
}

/**
 * Get tweets with filtering
 */
export async function getTweets(options: TweetQueryOptions = {}): Promise<Tweet[]> {
  const {
    query,
    author,
    sentiment,
    minEngagement,
    limit = 20,
    offset = 0,
    since,
    until,
    sortBy = 'engagement',
  } = options;

  if (!isDatabaseConfigured) {
    let filtered = [...mockTweets];
    if (query) filtered = filtered.filter(t => t.query_matched.includes(query));
    if (author) filtered = filtered.filter(t => t.username === author);
    if (sentiment) filtered = filtered.filter(t => t.sentiment === sentiment);
    if (minEngagement) filtered = filtered.filter(t => t.engagement_score >= minEngagement);

    // Sort
    if (sortBy === 'engagement') {
      filtered.sort((a, b) => b.engagement_score - a.engagement_score);
    } else if (sortBy === 'recent') {
      filtered.sort((a, b) => b.created_at.getTime() - a.created_at.getTime());
    } else if (sortBy === 'likes') {
      filtered.sort((a, b) => b.likes - a.likes);
    } else if (sortBy === 'impressions') {
      filtered.sort((a, b) => b.impressions - a.impressions);
    }

    return filtered.slice(offset, offset + limit);
  }

  let queryStr = 'SELECT * FROM tweets WHERE 1=1';
  const params: (string | number)[] = [];
  let paramIndex = 1;

  if (query) {
    queryStr += ` AND query_matched ILIKE $${paramIndex}`;
    params.push(`%${query}%`);
    paramIndex++;
  }

  if (author) {
    queryStr += ` AND username = $${paramIndex}`;
    params.push(author);
    paramIndex++;
  }

  if (sentiment) {
    queryStr += ` AND sentiment = $${paramIndex}`;
    params.push(sentiment);
    paramIndex++;
  }

  if (minEngagement) {
    queryStr += ` AND engagement_score >= $${paramIndex}`;
    params.push(minEngagement);
    paramIndex++;
  }

  if (since) {
    queryStr += ` AND created_at >= $${paramIndex}`;
    params.push(since);
    paramIndex++;
  }

  if (until) {
    queryStr += ` AND created_at <= $${paramIndex}`;
    params.push(until);
    paramIndex++;
  }

  // Sorting
  const sortColumn = {
    engagement: 'engagement_score',
    recent: 'created_at',
    likes: 'likes',
    impressions: 'impressions',
  }[sortBy] || 'engagement_score';

  queryStr += ` ORDER BY ${sortColumn} DESC`;
  queryStr += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
  params.push(limit, offset);

  const result = await sql.query(queryStr, params);
  return result.rows as Tweet[];
}

/**
 * Get metrics time-series data
 */
export async function getMetricsTimeSeries(options: MetricsQueryOptions = {}): Promise<MetricsSnapshot[]> {
  const { query, period = '7d' } = options;

  if (!isDatabaseConfigured) {
    // Return mock time-series data
    const now = Date.now();
    const mockSnapshots: MetricsSnapshot[] = [];
    const intervals = period === '24h' ? 24 : period === '7d' ? 28 : 30;
    const intervalMs = period === '24h' ? 60 * 60 * 1000 : 6 * 60 * 60 * 1000;

    for (let i = intervals; i >= 0; i--) {
      mockSnapshots.push({
        id: i,
        snapshot_time: new Date(now - i * intervalMs),
        query: query || 'all',
        tweet_count: Math.floor(Math.random() * 50) + 20,
        unique_authors: Math.floor(Math.random() * 30) + 10,
        total_likes: Math.floor(Math.random() * 1000) + 500,
        total_impressions: Math.floor(Math.random() * 50000) + 10000,
        avg_engagement_score: Math.floor(Math.random() * 200) + 100,
        positive_count: Math.floor(Math.random() * 30) + 15,
        negative_count: Math.floor(Math.random() * 10) + 2,
        neutral_count: Math.floor(Math.random() * 20) + 5,
      });
    }
    return mockSnapshots;
  }

  const periodInterval = {
    '24h': '24 hours',
    '7d': '7 days',
    '30d': '30 days',
  }[period] || '7 days';

  let queryStr = `
    SELECT * FROM metrics_snapshots
    WHERE snapshot_time > NOW() - INTERVAL '${periodInterval}'
  `;
  const params: string[] = [];

  if (query && query !== 'all') {
    queryStr += ` AND query = $1`;
    params.push(query);
  }

  queryStr += ' ORDER BY snapshot_time ASC';

  const result = await sql.query(queryStr, params);
  return result.rows as MetricsSnapshot[];
}

/**
 * Insert metrics snapshot
 */
export async function insertMetricsSnapshot(snapshot: Omit<MetricsSnapshot, 'id'>): Promise<void> {
  if (!isDatabaseConfigured) {
    console.log('Database not configured, skipping snapshot insert');
    return;
  }

  await sql`
    INSERT INTO metrics_snapshots (
      snapshot_time, query, tweet_count, unique_authors,
      total_likes, total_impressions, avg_engagement_score,
      positive_count, negative_count, neutral_count
    )
    VALUES (
      ${snapshot.snapshot_time.toISOString()}, ${snapshot.query},
      ${snapshot.tweet_count}, ${snapshot.unique_authors},
      ${snapshot.total_likes}, ${snapshot.total_impressions},
      ${snapshot.avg_engagement_score}, ${snapshot.positive_count},
      ${snapshot.negative_count}, ${snapshot.neutral_count}
    )
    ON CONFLICT (snapshot_time, query) DO UPDATE SET
      tweet_count = EXCLUDED.tweet_count,
      unique_authors = EXCLUDED.unique_authors,
      total_likes = EXCLUDED.total_likes,
      total_impressions = EXCLUDED.total_impressions,
      avg_engagement_score = EXCLUDED.avg_engagement_score,
      positive_count = EXCLUDED.positive_count,
      negative_count = EXCLUDED.negative_count,
      neutral_count = EXCLUDED.neutral_count
  `;
}

/**
 * Get top authors
 */
export async function getTopAuthors(options: AuthorQueryOptions = {}): Promise<Author[]> {
  const { limit = 20, sortBy = 'mentions', period = 'all' } = options;

  if (!isDatabaseConfigured) {
    const sorted = [...mockAuthors].sort((a, b) =>
      sortBy === 'mentions'
        ? b.total_mentions - a.total_mentions
        : b.total_engagement - a.total_engagement
    );
    return sorted.slice(0, limit);
  }

  const sortColumn = sortBy === 'mentions' ? 'total_mentions' : 'total_engagement';

  let queryStr = `SELECT * FROM authors`;

  if (period !== 'all') {
    const periodInterval = period === '7d' ? '7 days' : '30 days';
    queryStr += ` WHERE last_seen_at > NOW() - INTERVAL '${periodInterval}'`;
  }

  queryStr += ` ORDER BY ${sortColumn} DESC LIMIT $1`;

  const result = await sql.query(queryStr, [limit]);
  return result.rows as Author[];
}

/**
 * Update or insert author
 */
export async function upsertAuthor(
  authorId: string,
  username: string,
  displayName: string | null,
  engagementScore: number,
  tweetUrl: string
): Promise<void> {
  if (!isDatabaseConfigured) {
    console.log('Database not configured, skipping author upsert');
    return;
  }

  await sql`
    INSERT INTO authors (
      author_id, username, display_name, total_mentions, total_engagement,
      first_seen_at, last_seen_at, last_tweet_url
    )
    VALUES (
      ${authorId}, ${username}, ${displayName}, 1, ${engagementScore},
      NOW(), NOW(), ${tweetUrl}
    )
    ON CONFLICT (author_id) DO UPDATE SET
      username = EXCLUDED.username,
      display_name = EXCLUDED.display_name,
      total_mentions = authors.total_mentions + 1,
      total_engagement = authors.total_engagement + EXCLUDED.total_engagement,
      last_seen_at = NOW(),
      last_tweet_url = EXCLUDED.last_tweet_url
  `;
}

/**
 * Get hashtag breakdown
 */
export async function getHashtagBreakdown(options: HashtagQueryOptions = {}): Promise<HashtagStat[]> {
  const { limit = 30, period = '7d' } = options;

  if (!isDatabaseConfigured) {
    // Return mock hashtag data
    return [
      { tag: 'framer', count: 245, avg_engagement: 320 },
      { tag: 'webdesign', count: 156, avg_engagement: 280 },
      { tag: 'nocode', count: 134, avg_engagement: 310 },
      { tag: 'templates', count: 98, avg_engagement: 250 },
      { tag: 'portfolio', count: 87, avg_engagement: 290 },
      { tag: 'saas', count: 76, avg_engagement: 260 },
      { tag: 'designsystem', count: 65, avg_engagement: 240 },
      { tag: 'ui', count: 54, avg_engagement: 220 },
    ].slice(0, limit);
  }

  const periodInterval = period === '7d' ? '7 days' : '30 days';

  const result = await sql`
    SELECT
      unnest(hashtags) as tag,
      COUNT(*)::int as count,
      ROUND(AVG(engagement_score))::int as avg_engagement
    FROM tweets
    WHERE created_at > NOW() - INTERVAL ${periodInterval}
      AND hashtags IS NOT NULL
      AND array_length(hashtags, 1) > 0
    GROUP BY tag
    ORDER BY count DESC
    LIMIT ${limit}
  `;

  return result.rows as HashtagStat[];
}

/**
 * Get last collection timestamp
 */
export async function getLastCollectionTime(): Promise<Date | null> {
  if (!isDatabaseConfigured) {
    return new Date(Date.now() - 2 * 60 * 60 * 1000); // 2 hours ago for mock
  }

  const result = await sql`
    SELECT MAX(collected_at) as last_collected FROM tweets
  `;

  return result.rows[0]?.last_collected || null;
}

/**
 * Get summary stats
 */
export async function getSummaryStats(period: '24h' | '7d' | '30d' = '7d'): Promise<{
  totalTweets: number;
  avgEngagement: number;
  totalAuthors: number;
  sentimentBreakdown: { positive: number; negative: number; neutral: number };
}> {
  if (!isDatabaseConfigured) {
    return {
      totalTweets: mockTweets.length,
      avgEngagement: Math.round(mockTweets.reduce((sum, t) => sum + t.engagement_score, 0) / mockTweets.length),
      totalAuthors: mockAuthors.length,
      sentimentBreakdown: {
        positive: mockTweets.filter(t => t.sentiment === 'positive').length,
        negative: mockTweets.filter(t => t.sentiment === 'negative').length,
        neutral: mockTweets.filter(t => t.sentiment === 'neutral').length,
      },
    };
  }

  const periodInterval = {
    '24h': '24 hours',
    '7d': '7 days',
    '30d': '30 days',
  }[period] || '7 days';

  const result = await sql`
    SELECT
      COUNT(*)::int as total_tweets,
      COALESCE(ROUND(AVG(engagement_score))::int, 0) as avg_engagement,
      COUNT(DISTINCT author_id)::int as total_authors,
      COUNT(*) FILTER (WHERE sentiment = 'positive')::int as positive,
      COUNT(*) FILTER (WHERE sentiment = 'negative')::int as negative,
      COUNT(*) FILTER (WHERE sentiment = 'neutral')::int as neutral
    FROM tweets
    WHERE created_at > NOW() - INTERVAL '${periodInterval}'
  `;

  const row = result.rows[0];
  return {
    totalTweets: row.total_tweets || 0,
    avgEngagement: row.avg_engagement || 0,
    totalAuthors: row.total_authors || 0,
    sentimentBreakdown: {
      positive: row.positive || 0,
      negative: row.negative || 0,
      neutral: row.neutral || 0,
    },
  };
}
