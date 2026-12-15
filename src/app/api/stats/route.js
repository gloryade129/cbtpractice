import { NextResponse } from 'next/server';
import { COURSE_LIST } from '@/data/courses';
import { getPublicCampusStats } from '@/lib/serverStore';

export async function GET() {
  const totalQuestions = COURSE_LIST.reduce(
    (sum, c) => sum + (c.questions?.length || 0) + (c.questionSets?.b?.questions?.length || 0),
    0
  );

  try {
    const dbStats = await getPublicCampusStats();
    return NextResponse.json(
      {
        studentsCount: dbStats.studentsCount,
        leaderboardCount: dbStats.leaderboardCount,
        totalQuestions,
        coursesCount: COURSE_LIST.length,
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300',
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        studentsCount: 360,
        leaderboardCount: 100,
        totalQuestions,
        coursesCount: COURSE_LIST.length,
      },
      { status: 200 }
    );
  }
}
