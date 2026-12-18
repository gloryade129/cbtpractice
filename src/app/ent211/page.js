import { Suspense } from 'react';
import { ent211Course } from '@/data/courses';
import CourseHubClient from '@/components/CourseHubClient';

export const metadata = {
  title: 'ENT 211: Contemporary Entrepreneurship Development | Unilorin Exam Prep',
  description:
    'Study all 9 chapters of ENT 211 with scannable lecture cards, 151-page TEC textbook PDF viewer, 135 CBT practice questions (Sets A–C), and 50-question timed exam simulation.',
  openGraph: {
    title: 'ENT 211: Contemporary Entrepreneurship Development | Unilorin Exam Prep',
    description:
      'Technical & Entrepreneurship Centre (200L CBT Exam) — scannable 9-chapter summaries, Set A/B/C by difficulty, and 50-question timed CBT exam.',
  },
};

export default function Ent211Page() {
  return (
    <Suspense fallback={<div className="sr-gutter" style={{ paddingTop: '120px' }}>Loading course...</div>}>
      <CourseHubClient course={ent211Course} />
    </Suspense>
  );
}
