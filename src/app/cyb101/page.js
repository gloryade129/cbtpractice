import { Suspense } from 'react';
import { cyb101Course } from '@/data/courses';
import CourseHubClient from '@/components/CourseHubClient';

export const metadata = {
  title: 'CYB 101: Fundamentals of Computer Security | Unilorin Exam Prep',
  description:
    'Read detailed CYB 101 lecture guides & 40-page PDF notes (Modules 1–3), practice Easy/German/Hard Set A–C questions, and master German short-answer & written theory questions.',
  openGraph: {
    title: 'CYB 101: Fundamentals of Computer Security | Unilorin Exam Prep',
    description:
      'Department of Cybersecurity (100L) — detailed lecture guides, CIA triad & threat models, Set A/B/C by difficulty, and German + Essay exam practice.',
  },
};

export default function Cyb101Page() {
  return (
    <Suspense fallback={<div className="sr-gutter" style={{ paddingTop: '120px' }}>Loading course...</div>}>
      <CourseHubClient course={cyb101Course} />
    </Suspense>
  );
}
