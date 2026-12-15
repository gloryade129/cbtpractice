import { Suspense } from 'react';
import CoursesCatalogClient from '@/components/CoursesCatalogClient';

export const metadata = {
  title: 'Course Directory — Search by Department & Level | Unilorin Exam Prep',
  description:
    'Browse all Unilorin CBT and Written/Theory courses categorized by Faculty, Department, Level, and Exam Format. Pin your courses or upload new department materials.',
  openGraph: {
    title: 'Unilorin Exam Prep — Categorized Course Directory',
    description:
      'Search and filter Unilorin CBT & Written courses by Department, Level (100L–500L), and Exam Format.',
  },
};

export default function CoursesPage() {
  return (
    <Suspense fallback={<div className="sr-gutter" style={{ paddingTop: '120px' }}>Loading course directory...</div>}>
      <CoursesCatalogClient />
    </Suspense>
  );
}
