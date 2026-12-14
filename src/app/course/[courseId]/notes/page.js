import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getCourse } from '@/data/courses';
import NotesClient from '@/components/NotesClient';

export async function generateMetadata({ params }) {
  const { courseId } = await params;
  const course = getCourse(courseId);
  if (!course) return { title: 'Course Not Found' };
  return {
    title: `${course.code}: ${course.title} | Study Notes`,
    description: `Study notes and diagrams for ${course.code} (${course.title}).`,
  };
}

export default async function NotesPage({ params }) {
  const { courseId } = await params;
  const course = getCourse(courseId);
  if (!course) notFound();

  return (
    <Suspense fallback={<div className="sr-gutter" style={{ paddingTop: '120px' }}>Loading notes...</div>}>
      <NotesClient course={course} />
    </Suspense>
  );
}
