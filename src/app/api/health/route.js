import { NextResponse } from 'next/server';
import { runSystemHealthCheck } from '@/lib/systemAlerts';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const notify =
      searchParams.get('notify') === '1' || request.headers.get('x-vercel-cron') === '1';

    const health = await runSystemHealthCheck({ notify });
    return NextResponse.json(health, {
      status: health.ok ? 200 : 503,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        status: 'down',
        error: err?.message || 'Health check failed.',
      },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
