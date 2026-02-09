import { NextResponse } from 'next/server';
import { collectAllFramerTweets, estimateCost } from '@/lib/x-collector';
import { upsertTweet, upsertAuthor, insertMetricsSnapshot } from '@/lib/db';
import { FRAMER_QUERIES } from '@/lib/types';
import { calculateEngagementScore, calculateSentiment } from '@/lib/sentiment';

// Allow up to 5 minutes for collection
export const maxDuration = 300;

export async function POST() {
  const startTime = Date.now();

  try {
    // Collect tweets from all Framer queries
    const { results, totalTweets, errors } = await collectAllFramerTweets(
      FRAMER_QUERIES,
      {
        pages: 2,
        since: '7d', // Last 7 days
        sortOrder: 'relevancy',
      }
    );

    // Process and store each tweet
    let insertedCount = 0;
    const snapshotTime = new Date();

    for (const result of results) {
      if (result.error) continue;

      // Metrics for this query
      let queryTweetCount = 0;
      const uniqueAuthors = new Set<string>();
      let totalLikes = 0;
      let totalImpressions = 0;
      let totalEngagement = 0;
      let positiveCount = 0;
      let negativeCount = 0;
      let neutralCount = 0;

      for (const tweet of result.tweets) {
        try {
          // Insert tweet
          await upsertTweet(tweet, result.query.displayName);
          insertedCount++;
          queryTweetCount++;

          // Update author
          const engagementScore = calculateEngagementScore(tweet.metrics);
          await upsertAuthor(
            tweet.author_id,
            tweet.username,
            tweet.name,
            engagementScore,
            tweet.tweet_url
          );

          // Aggregate metrics
          uniqueAuthors.add(tweet.author_id);
          totalLikes += tweet.metrics.likes;
          totalImpressions += tweet.metrics.impressions;
          totalEngagement += engagementScore;

          // Count sentiment
          const sentiment = calculateSentiment(tweet.metrics, tweet.text);
          if (sentiment === 'positive') positiveCount++;
          else if (sentiment === 'negative') negativeCount++;
          else neutralCount++;
        } catch (err) {
          console.error(`Error inserting tweet ${tweet.id}:`, err);
        }
      }

      // Insert metrics snapshot for this query
      if (queryTweetCount > 0) {
        await insertMetricsSnapshot({
          snapshot_time: snapshotTime,
          query: result.query.displayName,
          tweet_count: queryTweetCount,
          unique_authors: uniqueAuthors.size,
          total_likes: totalLikes,
          total_impressions: totalImpressions,
          avg_engagement_score: Math.round(totalEngagement / queryTweetCount),
          positive_count: positiveCount,
          negative_count: negativeCount,
          neutral_count: neutralCount,
        });
      }
    }

    const duration = Date.now() - startTime;
    const estimatedCost = estimateCost(totalTweets);

    return NextResponse.json({
      success: true,
      tweetsCollected: totalTweets,
      tweetsInserted: insertedCount,
      queriesProcessed: results.length,
      errors,
      estimatedCost: `$${estimatedCost.toFixed(2)}`,
      durationMs: duration,
      timestamp: snapshotTime.toISOString(),
    });
  } catch (error) {
    console.error('Collection error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Use POST to trigger data collection',
    queries: FRAMER_QUERIES.map((q) => q.displayName),
  });
}
