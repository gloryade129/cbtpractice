import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getCourse } from '@/data/courses';
import MaterialsClient from '@/components/MaterialsClient';

export async function generateMetadata({ params }) {
  const { courseId } = await params;
  const course = getCourse(courseId);
  if (!course) return {};
  return {
    title: `${course.code} Course Materials & PDFs | Unilorin CBT Practice`,
    description: `Read and preview original ${course.code} (${course.title}) PDFs and lecture materials in-app.`,
  };
}

export default async function MaterialsPage({ params }) {
  const { courseId } = await params;
  const course = getCourse(courseId);
  if (!course) notFound();
  return (
    <Suspense fallback={<div className="sr-gutter" style={{ paddingTop: '120px' }}>Loading materials...</div>}>
      <MaterialsClient course={course} />
    </Suspense>
  );
}
