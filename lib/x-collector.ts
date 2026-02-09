/**
 * X API collector for Framer popularity tracking
 * Based on x-research skill's api.ts but adapted for serverless deployment
 */

import type { XTweet, SearchQuery, FRAMER_QUERIES } from './types';

const BASE = 'https://api.x.com/2';
const RATE_DELAY_MS = 350; // stay under 450 req/15min

function getToken(): string {
  const token = process.env.X_BEARER_TOKEN;
  if (!token) {
    throw new Error('X_BEARER_TOKEN environment variable is required');
  }
  return token;
}

async function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

interface RawResponse {
  data?: any[];
  includes?: { users?: any[] };
  meta?: { next_token?: string; result_count?: number };
  errors?: any[];
  title?: string;
  detail?: string;
  status?: number;
}

function parseTweets(raw: RawResponse): XTweet[] {
  if (!raw.data) return [];

  const users: Record<string, any> = {};
  for (const u of raw.includes?.users || []) {
    users[u.id] = u;
  }

  return raw.data.map((t: any) => {
    const u = users[t.author_id] || {};
    const m = t.public_metrics || {};
    return {
      id: t.id,
      text: t.text,
      author_id: t.author_id,
      username: u.username || '?',
      name: u.name || '?',
      created_at: t.created_at,
      conversation_id: t.conversation_id,
      metrics: {
        likes: m.like_count || 0,
        retweets: m.retweet_count || 0,
        replies: m.reply_count || 0,
        quotes: m.quote_count || 0,
        impressions: m.impression_count || 0,
        bookmarks: m.bookmark_count || 0,
      },
      urls: (t.entities?.urls || [])
        .map((u: any) => u.expanded_url)
        .filter(Boolean),
      mentions: (t.entities?.mentions || [])
        .map((m: any) => m.username)
        .filter(Boolean),
      hashtags: (t.entities?.hashtags || [])
        .map((h: any) => h.tag)
        .filter(Boolean),
      tweet_url: `https://x.com/${u.username || '?'}/status/${t.id}`,
    };
  });
}

const FIELDS =
  'tweet.fields=created_at,public_metrics,author_id,conversation_id,entities&expansions=author_id&user.fields=username,name,public_metrics';

/**
 * Parse a "since" value into an ISO 8601 timestamp.
 * Accepts: "1h", "2h", "6h", "12h", "1d", "2d", "3d", "7d"
 * Or a raw ISO 8601 string.
 */
function parseSince(since: string): string | null {
  const match = since.match(/^(\d+)(m|h|d)$/);
  if (match) {
    const num = parseInt(match[1]);
    const unit = match[2];
    const ms =
      unit === 'm'
        ? num * 60_000
        : unit === 'h'
          ? num * 3_600_000
          : num * 86_400_000;
    const startTime = new Date(Date.now() - ms);
    return startTime.toISOString();
  }

  if (since.includes('T') || since.includes('-')) {
    try {
      return new Date(since).toISOString();
    } catch {
      return null;
    }
  }

  return null;
}

async function apiGet(url: string): Promise<RawResponse> {
  const token = getToken();
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (res.status === 429) {
    const reset = res.headers.get('x-rate-limit-reset');
    const waitSec = reset
      ? Math.max(parseInt(reset) - Math.floor(Date.now() / 1000), 1)
      : 60;
    throw new Error(`Rate limited. Resets in ${waitSec}s`);
  }

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`X API ${res.status}: ${body.slice(0, 200)}`);
  }

  return res.json();
}

export interface SearchOptions {
  maxResults?: number;
  pages?: number;
  sortOrder?: 'relevancy' | 'recency';
  since?: string;
}

/**
 * Search recent tweets (last 7 days)
 */
export async function searchTweets(
  query: string,
  opts: SearchOptions = {}
): Promise<XTweet[]> {
  const maxResults = Math.max(Math.min(opts.maxResults || 100, 100), 10);
  const pages = opts.pages || 1;
  const sort = opts.sortOrder || 'relevancy';
  const encoded = encodeURIComponent(query);

  // Build time filter - default to last 24h
  let timeFilter = '';
  const since = opts.since || '24h';
  const startTime = parseSince(since);
  if (startTime) {
    timeFilter = `&start_time=${startTime}`;
  }

  const allTweets: XTweet[] = [];
  let nextToken: string | undefined;

  for (let page = 0; page < pages; page++) {
    const pagination = nextToken ? `&pagination_token=${nextToken}` : '';
    const url = `${BASE}/tweets/search/recent?query=${encoded}&max_results=${maxResults}&${FIELDS}&sort_order=${sort}${timeFilter}${pagination}`;

    const raw = await apiGet(url);
    const tweets = parseTweets(raw);
    allTweets.push(...tweets);

    nextToken = raw.meta?.next_token;
    if (!nextToken) break;
    if (page < pages - 1) await sleep(RATE_DELAY_MS);
  }

  return allTweets;
}

/**
 * Deduplicate tweets by ID
 */
export function dedupeTweets(tweets: XTweet[]): XTweet[] {
  const seen = new Set<string>();
  return tweets.filter((t) => {
    if (seen.has(t.id)) return false;
    seen.add(t.id);
    return true;
  });
}

/**
 * Sort tweets by engagement metric
 */
export function sortByEngagement(
  tweets: XTweet[],
  metric: 'likes' | 'impressions' | 'retweets' | 'replies' = 'likes'
): XTweet[] {
  return [...tweets].sort((a, b) => b.metrics[metric] - a.metrics[metric]);
}

export interface CollectionResult {
  query: SearchQuery;
  tweets: XTweet[];
  error?: string;
}

/**
 * Collect tweets for all Framer queries
 */
export async function collectAllFramerTweets(
  queries: SearchQuery[],
  options: SearchOptions = {}
): Promise<{
  results: CollectionResult[];
  totalTweets: number;
  errors: string[];
}> {
  const results: CollectionResult[] = [];
  const errors: string[] = [];
  let totalTweets = 0;

  for (const searchQuery of queries) {
    try {
      console.log(`Searching: ${searchQuery.displayName}`);
      const tweets = await searchTweets(searchQuery.query, options);
      const deduped = dedupeTweets(tweets);

      results.push({
        query: searchQuery,
        tweets: deduped,
      });

      totalTweets += deduped.length;
      console.log(`Found ${deduped.length} tweets for ${searchQuery.displayName}`);

      // Rate limit between queries
      await sleep(RATE_DELAY_MS);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      errors.push(`${searchQuery.displayName}: ${errorMessage}`);
      results.push({
        query: searchQuery,
        tweets: [],
        error: errorMessage,
      });
    }
  }

  return { results, totalTweets, errors };
}

/**
 * Estimate API cost for a collection run
 * Based on x-research pricing: $0.005 per tweet
 */
export function estimateCost(tweetCount: number): number {
  return tweetCount * 0.005;
}
