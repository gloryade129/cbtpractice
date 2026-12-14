import { Suspense } from 'react';
import { ift211Course } from '@/data/ift211';
import CourseHubClient from '@/components/CourseHubClient';

export const metadata = {
  title: 'UIL-IFT 211: Digital Logic Design | CBT Exam Prep',
  description:
    'Read UIL-IFT 211 Digital Logic Design notes (Chapters 1–5), drill CBT questions (Set A & Set B Simple Notes Edition), and sit 45-question timed mocks.',
  openGraph: {
    title: 'UIL-IFT 211: Digital Logic Design | CBT Exam Prep',
    description:
      'Chapters 1–5, Set A & Set B Simple Notes CBT questions, truth tables, logic gate diagrams, and 45-question timed mocks.',
  },
};

export default function Ift211Page() {
  return (
    <Suspense fallback={<div className="sr-gutter" style={{ paddingTop: '120px' }}>Loading course...</div>}>
      <CourseHubClient course={ift211Course} />
    </Suspense>
  );
}
