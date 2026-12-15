import { notFound } from 'next/navigation';
import { getCourse } from '@/data/courses';
import TheoryClient from '@/components/TheoryClient';

export default async function CourseTheoryPage({ params }) {
  const { courseId } = await params;
  const course = getCourse(courseId);
  if (!course) {
    notFound();
  }
  return <TheoryClient course={course} />;
}
