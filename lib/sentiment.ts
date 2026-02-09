/**
 * Basic sentiment analysis based on engagement patterns and keywords
 */

export type Sentiment = 'positive' | 'negative' | 'neutral';

interface Metrics {
  likes: number;
  retweets: number;
  replies: number;
  quotes: number;
  impressions: number;
  bookmarks: number;
}

// Positive keywords that suggest satisfaction/enthusiasm
const POSITIVE_KEYWORDS = [
  'love', 'amazing', 'awesome', 'incredible', 'beautiful', 'perfect',
  'best', 'fantastic', 'great', 'excellent', 'stunning', 'gorgeous',
  'recommend', 'impressive', 'finally', 'game changer', 'saved',
  'easy', 'smooth', 'clean', 'fast', 'powerful', 'intuitive',
];

// Negative keywords that suggest frustration/issues
const NEGATIVE_KEYWORDS = [
  'bug', 'broken', 'issue', 'problem', 'hate', 'worst', 'terrible',
  'awful', 'frustrated', 'disappointing', 'crash', 'slow', 'laggy',
  'expensive', 'overpriced', 'confusing', 'difficult', 'complicated',
  'missing', 'lacking', 'failed', "doesn't work", "can't",
];

/**
 * Calculate engagement score using weighted metrics
 * Formula from design-feed pattern:
 * - Quotes: 6x (highest value - added commentary)
 * - Bookmarks: 5x (saved for reference)
 * - Retweets: 3x (active sharing)
 * - Replies: 2x (discussion)
 * - Likes: 1x (baseline)
 */
export function calculateEngagementScore(metrics: Metrics): number {
  const {
    likes = 0,
    retweets = 0,
    replies = 0,
    quotes = 0,
    bookmarks = 0,
  } = metrics;

  const weightedScore =
    likes * 1 +
    replies * 2 +
    retweets * 3 +
    bookmarks * 5 +
    quotes * 6;

  // Diversity bonus: reward tweets with multiple types of engagement
  const engagementTypes = [
    likes > 0,
    retweets > 0,
    replies > 0,
    quotes > 0,
    bookmarks > 0,
  ].filter(Boolean).length;

  const diversityBonus = engagementTypes > 2 ? weightedScore * 0.1 * (engagementTypes - 2) : 0;

  return Math.round(weightedScore + diversityBonus);
}

/**
 * Calculate sentiment based on engagement patterns and text keywords
 *
 * Heuristics:
 * - High engagement (likes > 50) with low controversy (replies < likes/5) = likely positive
 * - High replies relative to likes (replies > likes/2) = potentially negative/controversial
 * - Keyword matching for positive/negative indicators
 * - Default to neutral if no strong signals
 */
export function calculateSentiment(metrics: Metrics, text: string): Sentiment {
  const { likes = 0, replies = 0 } = metrics;
  const lowerText = text.toLowerCase();

  // Score based on keywords
  let keywordScore = 0;

  for (const keyword of POSITIVE_KEYWORDS) {
    if (lowerText.includes(keyword)) {
      keywordScore += 1;
    }
  }

  for (const keyword of NEGATIVE_KEYWORDS) {
    if (lowerText.includes(keyword)) {
      keywordScore -= 1;
    }
  }

  // Engagement pattern analysis
  let engagementSignal: 'positive' | 'negative' | 'neutral' = 'neutral';

  if (likes >= 50) {
    // High engagement tweet
    const replyRatio = likes > 0 ? replies / likes : 0;

    if (replyRatio < 0.2) {
      // Low controversy - generally positive reception
      engagementSignal = 'positive';
    } else if (replyRatio > 0.5) {
      // High controversy - potentially negative
      engagementSignal = 'negative';
    }
  } else if (likes >= 10) {
    // Moderate engagement
    const replyRatio = likes > 0 ? replies / likes : 0;

    if (replyRatio > 1) {
      // More replies than likes often indicates issues/questions
      engagementSignal = 'negative';
    }
  }

  // Combine signals
  // Keywords have more weight than engagement patterns
  if (keywordScore >= 2) {
    return 'positive';
  } else if (keywordScore <= -2) {
    return 'negative';
  } else if (keywordScore >= 1 && engagementSignal !== 'negative') {
    return 'positive';
  } else if (keywordScore <= -1 || engagementSignal === 'negative') {
    return 'negative';
  } else if (engagementSignal === 'positive') {
    return 'positive';
  }

  return 'neutral';
}

/**
 * Get sentiment emoji for display
 */
export function getSentimentEmoji(sentiment: Sentiment): string {
  switch (sentiment) {
    case 'positive':
      return '+';
    case 'negative':
      return '-';
    case 'neutral':
      return '~';
  }
}

/**
 * Get sentiment color for display (Tailwind classes)
 */
export function getSentimentColor(sentiment: Sentiment): string {
  switch (sentiment) {
    case 'positive':
      return 'text-green-500';
    case 'negative':
      return 'text-red-500';
    case 'neutral':
      return 'text-gray-500';
  }
}
