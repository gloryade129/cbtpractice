import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getCourse } from '@/data/courses';
import DrillClient from '@/components/DrillClient';

export async function generateMetadata({ params }) {
  const { courseId } = await params;
  const course = getCourse(courseId);
  if (!course) return { title: 'Course Not Found' };
  return {
    title: `${course.code}: ${course.title} | Practice Drill`,
    description: `Interactive practice drill for ${course.code} (${course.title}).`,
  };
}

export default async function DrillPage({ params }) {
  const { courseId } = await params;
  const course = getCourse(courseId);
  if (!course) notFound();

  return (
    <Suspense fallback={<div className="sr-gutter" style={{ paddingTop: '120px' }}>Loading drill...</div>}>
      <DrillClient course={course} />
    </Suspense>
  );
}
