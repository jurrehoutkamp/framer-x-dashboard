import { NextRequest, NextResponse } from 'next/server';
import { getTopAuthors } from '@/lib/db';
import type { AuthorQueryOptions } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const options: AuthorQueryOptions = {
      limit: searchParams.get('limit')
        ? parseInt(searchParams.get('limit')!)
        : 20,
      sortBy: (searchParams.get('sortBy') as 'mentions' | 'engagement') || 'mentions',
      period: (searchParams.get('period') as '7d' | '30d' | 'all') || 'all',
    };

    const authors = await getTopAuthors(options);

    return NextResponse.json({
      authors,
      count: authors.length,
    });
  } catch (error) {
    console.error('Error fetching authors:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
