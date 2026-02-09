import { NextRequest, NextResponse } from 'next/server';
import { getMetricsTimeSeries, getSummaryStats } from '@/lib/db';
import type { MetricsQueryOptions } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const options: MetricsQueryOptions = {
      query: searchParams.get('query') || undefined,
      period: (searchParams.get('period') as '24h' | '7d' | '30d') || '7d',
    };

    const [timeSeries, summary] = await Promise.all([
      getMetricsTimeSeries(options),
      getSummaryStats(options.period),
    ]);

    // Transform time-series data for charting
    const dataPoints = timeSeries.map((snapshot) => ({
      time: snapshot.snapshot_time.toISOString(),
      count: snapshot.tweet_count,
      engagement: snapshot.avg_engagement_score,
      sentiment: {
        positive: snapshot.positive_count,
        negative: snapshot.negative_count,
        neutral: snapshot.neutral_count,
      },
    }));

    return NextResponse.json({
      dataPoints,
      summary: {
        totalTweets: summary.totalTweets,
        avgEngagement: summary.avgEngagement,
        totalAuthors: summary.totalAuthors,
        sentimentBreakdown: summary.sentimentBreakdown,
      },
      period: options.period,
      query: options.query || 'all',
    });
  } catch (error) {
    console.error('Error fetching metrics:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
