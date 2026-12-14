import { Suspense } from 'react';
import { mcm201Course } from '@/data/mcm201';
import CourseHubClient from '@/components/CourseHubClient';

export const metadata = {
  title: 'UIL-MCM 201: Group Communication | CBT Exam Prep',
  description:
    'Read UIL-MCM 201 Group Communication notes, drill CBT questions (Set A & Set B Simple Notes Edition), and sit 45-question timed mocks.',
  openGraph: {
    title: 'UIL-MCM 201: Group Communication | CBT Exam Prep',
    description:
      '6 modules, Set A & Set B Simple Notes CBT questions, handwritten class highlights, and 45-question timed mocks.',
  },
};

export default function Mcm201Page() {
  return (
    <Suspense fallback={<div className="sr-gutter" style={{ paddingTop: '120px' }}>Loading course...</div>}>
      <CourseHubClient course={mcm201Course} />
    </Suspense>
  );
}
