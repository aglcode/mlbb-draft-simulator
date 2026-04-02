import { NextRequest, NextResponse } from 'next/server';

/**
 * Proxy route for MLBB Stats API to bypass CORS restrictions on the client side.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const hero = searchParams.get('hero');
  const type = searchParams.get('type'); // 'trends' or 'counters'

  if (!hero || !type) {
    return NextResponse.json({ error: 'Missing hero or type parameter' }, { status: 400 });
  }

  const BASE_URL = 'https://mlbb-stats.rone.dev/api';
  const targetUrl = `${BASE_URL}/heroes/${hero}/${type}`;

  try {
    const response = await fetch(targetUrl, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'MLBB-Draft-Simulator/1.0',
      },
      next: { revalidate: 3600 } // Cache for 1 hour on server side
    });

    if (!response.ok) {
      return NextResponse.json({ error: `API responded with ${response.status}` }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Proxy Error:', error);
    return NextResponse.json({ error: 'Failed to fetch from external API' }, { status: 500 });
  }
}
