import { NextRequest, NextResponse } from 'next/server';
import { getHashtagBreakdown } from '@/lib/db';
import type { HashtagQueryOptions } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const options: HashtagQueryOptions = {
      limit: searchParams.get('limit')
        ? parseInt(searchParams.get('limit')!)
        : 30,
      period: (searchParams.get('period') as '7d' | '30d') || '7d',
    };

    const hashtags = await getHashtagBreakdown(options);

    return NextResponse.json({
      hashtags,
      count: hashtags.length,
    });
  } catch (error) {
    console.error('Error fetching hashtags:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
