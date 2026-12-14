import { mcm201Course as mcm201Base } from './mcm201';
import { ift211Course as ift211Base } from './ift211';
import { mcm201SetBQuestions } from './mcm201SetB';
import { ift211SetBQuestions } from './ift211SetB';

function attachQuestionSets(baseCourse, setBQuestions) {
  return {
    ...baseCourse,
    questionSets: {
      a: {
        id: 'a',
        label: 'Set A — Original CBT Bank',
        shortLabel: 'Set A (Original)',
        questions: baseCourse.questions,
      },
      b: {
        id: 'b',
        label: 'Set B — Simple Notes Edition',
        shortLabel: 'Set B (Simple Notes)',
        badge: 'NEW • Direct from Notes',
        questions: setBQuestions,
      },
    },
  };
}

const mcm201Course = attachQuestionSets(mcm201Base, mcm201SetBQuestions);
const ift211Course = attachQuestionSets(ift211Base, ift211SetBQuestions);

export { mcm201Course, ift211Course };

export const COURSES = {
  mcm201: mcm201Course,
  ift211: ift211Course,
};

export const COURSE_LIST = [mcm201Course, ift211Course];

export function getCourse(courseId) {
  return COURSES[courseId] || null;
}

export function getCourseQuestions(course, setId = 'a') {
  if (!course) return [];
  if (setId === 'mix') {
    const aQs = course.questions || [];
    const bQs = course.questionSets?.b?.questions || [];
    return [...aQs, ...bQs];
  }
  if (setId === 'b' && course.questionSets?.b?.questions?.length) {
    return course.questionSets.b.questions;
  }
  return course.questions || [];
}

export function getAllCourseQuestions(course) {
  if (!course) return [];
  const aQs = course.questions || [];
  const bQs = course.questionSets?.b?.questions || [];
  return [...aQs, ...bQs];
}
