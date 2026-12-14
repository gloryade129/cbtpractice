import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getCourse } from '@/data/courses';
import CourseHubClient from '@/components/CourseHubClient';

export async function generateMetadata({ params }) {
  const { courseId } = await params;
  const course = getCourse(courseId);
  if (!course) return {};
  return {
    title: `${course.code}: ${course.title} | CBT Exam Prep`,
    description: course.summary,
    openGraph: {
      title: `${course.code}: ${course.title} | CBT Exam Prep`,
      description: course.summary,
    },
  };
}

export default async function CoursePage({ params }) {
  const { courseId } = await params;
  const course = getCourse(courseId);
  if (!course) notFound();
  return (
    <Suspense fallback={<div className="sr-gutter" style={{ paddingTop: '120px' }}>Loading course...</div>}>
      <CourseHubClient course={course} />
    </Suspense>
  );
}
