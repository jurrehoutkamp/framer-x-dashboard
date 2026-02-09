import { NextRequest, NextResponse } from 'next/server';
import { getTweets } from '@/lib/db';
import type { TweetQueryOptions } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const options: TweetQueryOptions = {
      query: searchParams.get('query') || undefined,
      author: searchParams.get('author') || undefined,
      sentiment: (searchParams.get('sentiment') as 'positive' | 'negative' | 'neutral') || undefined,
      minEngagement: searchParams.get('minEngagement')
        ? parseInt(searchParams.get('minEngagement')!)
        : undefined,
      limit: searchParams.get('limit')
        ? parseInt(searchParams.get('limit')!)
        : 20,
      offset: searchParams.get('offset')
        ? parseInt(searchParams.get('offset')!)
        : 0,
      since: searchParams.get('since') || undefined,
      until: searchParams.get('until') || undefined,
      sortBy: (searchParams.get('sortBy') as TweetQueryOptions['sortBy']) || 'engagement',
    };

    const tweets = await getTweets(options);

    return NextResponse.json({
      tweets,
      count: tweets.length,
      offset: options.offset,
      limit: options.limit,
    });
  } catch (error) {
    console.error('Error fetching tweets:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
