import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getCourse } from '@/data/courses';
import MockClient from '@/components/MockClient';

export async function generateMetadata({ params }) {
  const { courseId } = await params;
  const course = getCourse(courseId);
  if (!course) return { title: 'Course Not Found' };
  return {
    title: `${course.code}: ${course.title} | Timed CBT Mock`,
    description: `Timed CBT mock exam for ${course.code} (${course.title}).`,
  };
}

export default async function MockPage({ params }) {
  const { courseId } = await params;
  const course = getCourse(courseId);
  if (!course) notFound();

  return (
    <Suspense fallback={<div className="sr-gutter" style={{ paddingTop: '120px' }}>Loading mock exam...</div>}>
      <MockClient course={course} />
    </Suspense>
  );
}
