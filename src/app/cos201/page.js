import { Suspense } from 'react';
import { cos201Course } from '@/data/courses';
import CourseHubClient from '@/components/CourseHubClient';

export const metadata = {
  title: 'UIL-COS 201: Computer Programming I | CBT Exam Prep',
  description:
    'Read UIL-COS 201 Computer Programming I notes (Modules 1–5), drill CBT questions (Set A & Set B Simple Notes Edition), and sit 45-question timed mocks.',
  openGraph: {
    title: 'UIL-COS 201: Computer Programming I | CBT Exam Prep',
    description:
      'Modules 1–5 (Paradigms, OOP & Java Basics), Set A & Set B Simple Notes CBT questions, code traces, and 45-question timed mocks.',
  },
};

export default function Cos201Page() {
  return (
    <Suspense fallback={<div className="sr-gutter" style={{ paddingTop: '120px' }}>Loading course...</div>}>
      <CourseHubClient course={cos201Course} />
    </Suspense>
  );
}
