import { Suspense } from 'react';
import LeaderboardClient from '@/components/LeaderboardClient';

export default function LeaderboardPage() {
  return (
    <Suspense fallback={<div className="sr-gutter" style={{ paddingTop: '120px' }}>Loading leaderboard...</div>}>
      <LeaderboardClient />
    </Suspense>
  );
}
