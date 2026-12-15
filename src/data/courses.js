import { mcm201Course as mcm201Base } from './mcm201';
import { ift211Course as ift211Base } from './ift211';
import { cos201Course as cos201Base } from './cos201';
import { mcm201SetBQuestions } from './mcm201SetB';
import { ift211SetBQuestions } from './ift211SetB';
import { cos201SetBQuestions } from './cos201SetB';
import { THEORY_BANK } from './theoryBank';

const COURSE_MATERIALS = {
  mcm201: [
    {
      id: 'mcm-hw-1',
      title: 'Handwritten Class Note — Page 1 (Week 2 Group Definition & Classification)',
      kind: 'image',
      localUrl: '/materials/mcm201-hw-1.jpeg',
      driveUrl: 'https://drive.google.com/file/d/16FX2IieZWFvxyTBUAFzyu42nYdntJNlX/view?usp=drive_link',
      badge: 'Handwritten p.1',
    },
    {
      id: 'mcm-hw-2',
      title: 'Handwritten Class Note — Page 2 (Emerging & Disorganized Groups)',
      kind: 'image',
      localUrl: '/materials/mcm201-hw-2.jpeg',
      driveUrl: 'https://drive.google.com/file/d/1CbeWtsarj-hu3WXQXcbryvUk80GQY7Yq/view?usp=drive_link',
      badge: 'Handwritten p.2',
    },
    {
      id: 'mcm-hw-3',
      title: 'Handwritten Class Note — Page 3 (Primary vs. Secondary & Nature)',
      kind: 'image',
      localUrl: '/materials/mcm201-hw-3.jpeg',
      driveUrl: 'https://drive.google.com/file/d/1Xe3D2xcXfvAn7c9LdAm5On9H2P6YKtr_/view?usp=drive_link',
      badge: 'Handwritten p.3',
    },
    {
      id: 'mcm-doc-1',
      title: '201 Group Communication Lecture Note',
      kind: 'drive',
      previewUrl: 'https://drive.google.com/file/d/1ybiKDT7qHyHOsj8gQgHN1vajuxhNTLaT/preview',
      driveUrl: 'https://drive.google.com/file/d/1ybiKDT7qHyHOsj8gQgHN1vajuxhNTLaT/view?usp=drive_link',
      downloadUrl: 'https://drive.google.com/uc?export=download&id=1ybiKDT7qHyHOsj8gQgHN1vajuxhNTLaT',
      badge: 'Lecture Doc',
    },
    {
      id: 'mcm-doc-2',
      title: 'Types of Group Communication',
      kind: 'drive',
      previewUrl: 'https://drive.google.com/file/d/1O5nxec-xI68qItPc9fHErum2rV1qOJji/preview',
      driveUrl: 'https://drive.google.com/file/d/1O5nxec-xI68qItPc9fHErum2rV1qOJji/view?usp=drive_link',
      downloadUrl: 'https://drive.google.com/uc?export=download&id=1O5nxec-xI68qItPc9fHErum2rV1qOJji',
      badge: 'Lecture Doc',
    },
    {
      id: 'mcm-doc-3',
      title: 'Group Formation & Development',
      kind: 'drive',
      previewUrl: 'https://drive.google.com/file/d/1D4ri5aXTdeG8YPDAxB5bUzqF2Jf9CH4u/preview',
      driveUrl: 'https://drive.google.com/file/d/1D4ri5aXTdeG8YPDAxB5bUzqF2Jf9CH4u/view?usp=drive_link',
      downloadUrl: 'https://drive.google.com/uc?export=download&id=1D4ri5aXTdeG8YPDAxB5bUzqF2Jf9CH4u',
      badge: 'Lecture Doc',
    },
    {
      id: 'mcm-doc-4',
      title: 'What is Conflict in Group Communication',
      kind: 'drive',
      previewUrl: 'https://drive.google.com/file/d/1a-8mWic7aCjyC2PTql9-VZPBDTkvbpXO/preview',
      driveUrl: 'https://drive.google.com/file/d/1a-8mWic7aCjyC2PTql9-VZPBDTkvbpXO/view?usp=drive_link',
      downloadUrl: 'https://drive.google.com/uc?export=download&id=1a-8mWic7aCjyC2PTql9-VZPBDTkvbpXO',
      badge: 'Lecture Doc',
    },
    {
      id: 'mcm-doc-5',
      title: 'Conflict Resolution in Group Communication',
      kind: 'drive',
      previewUrl: 'https://drive.google.com/file/d/1Yh6Rc2WdN-fxn-qMcjaJg8HMWXJMYzN5/preview',
      driveUrl: 'https://drive.google.com/file/d/1Yh6Rc2WdN-fxn-qMcjaJg8HMWXJMYzN5/view?usp=drive_link',
      downloadUrl: 'https://drive.google.com/uc?export=download&id=1Yh6Rc2WdN-fxn-qMcjaJg8HMWXJMYzN5',
      badge: 'Lecture Doc',
    },
    {
      id: 'mcm-doc-6',
      title: 'Cultural & Diversity Issues in Group Communication',
      kind: 'drive',
      previewUrl: 'https://drive.google.com/file/d/1DByWlBk9bcyES8Jq8tbZHXgFc7roDw-E/preview',
      driveUrl: 'https://drive.google.com/file/d/1DByWlBk9bcyES8Jq8tbZHXgFc7roDw-E/view?usp=drive_link',
      downloadUrl: 'https://drive.google.com/uc?export=download&id=1DByWlBk9bcyES8Jq8tbZHXgFc7roDw-E',
      badge: 'Lecture Doc',
    },
  ],
  ift211: [
    {
      id: 'ift-pdf',
      title: 'IFT 211 — Digital Logic Design (Chapters 1–5)',
      kind: 'pdf',
      localUrl: '/materials/ift211-notes.pdf',
      driveUrl: 'https://drive.google.com/file/d/1mGraU2Xy_Gb0YKQdot7aD6Wa5AIIhAaa/view?usp=sharing',
      pages: 12,
      badge: 'Full PDF',
    },
  ],
  cos201: [
    {
      id: 'cos-p1',
      title: 'COS 201 Content — Part 1 (Modules 1–3)',
      kind: 'pdf',
      localUrl: '/materials/cos201-part1.pdf',
      driveUrl: 'https://drive.google.com/file/d/1eFDKS4IEaPamb_sdrs_XiAe8r6fAb8Gn/view?usp=drive_link',
      pages: 25,
      badge: 'Part 1 PDF',
    },
    {
      id: 'cos-p2',
      title: 'COS 201 Content — Part 2 (Modules 4–5)',
      kind: 'pdf',
      localUrl: '/materials/cos201-part2.pdf',
      driveUrl: 'https://drive.google.com/file/d/1f6yLmy23LQeoXZMx_33f5qFxG8eowJRQ/view?usp=drive_link',
      pages: 14,
      badge: 'Part 2 PDF',
    },
  ],
};

const COURSE_CATALOG_META = {
  mcm201: {
    facultyId: 'cis',
    faculty: 'Communication & Information Sciences',
    departmentId: 'mass-comm',
    department: 'Mass Communication',
    level: '200L',
    semester: 'Harmattan',
    examFormat: 'hybrid',
    tags: ['Mass Comm', 'Group Communication', 'CIS', '200L'],
  },
  ift211: {
    facultyId: 'cis',
    faculty: 'Communication & Information Sciences',
    departmentId: 'info-tech',
    department: 'Information Technology',
    level: '200L',
    semester: 'Harmattan',
    examFormat: 'hybrid',
    tags: ['IT', 'Digital Logic', 'Boolean', 'CIS', '200L'],
  },
  cos201: {
    facultyId: 'cis',
    faculty: 'Communication & Information Sciences',
    departmentId: 'computer-science',
    department: 'Computer Science',
    level: '200L',
    semester: 'Harmattan',
    examFormat: 'hybrid',
    tags: ['Computer Science', 'Programming', 'Java', 'CIS', '200L'],
  },
};

function attachQuestionSets(baseCourse, setBQuestions) {
  const catalogMeta = COURSE_CATALOG_META[baseCourse.id] || {
    facultyId: 'general',
    faculty: 'General Studies',
    departmentId: 'general',
    department: 'General',
    level: '200L',
    semester: 'Harmattan',
    examFormat: baseCourse.examFormat || 'hybrid',
    tags: [],
  };

  return {
    ...baseCourse,
    ...catalogMeta,
    examFormat: baseCourse.examFormat || catalogMeta.examFormat || 'hybrid',
    materials: COURSE_MATERIALS[baseCourse.id] || [],
    theoryQuestions: THEORY_BANK[baseCourse.id] || [],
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
const cos201Course = attachQuestionSets(cos201Base, cos201SetBQuestions);

export { mcm201Course, ift211Course, cos201Course };

export const COURSES = {
  mcm201: mcm201Course,
  ift211: ift211Course,
  cos201: cos201Course,
};

export const COURSE_LIST = [mcm201Course, ift211Course, cos201Course];
export const COURSE_IDS = COURSE_LIST.map((c) => c.id);

export function getCourse(courseId) {
  return COURSES[courseId] || null;
}

export function detectCourseFromPathname(pathname) {
  if (!pathname) return null;
  for (const c of COURSE_LIST) {
    if (
      pathname === `/${c.id}` ||
      pathname.startsWith(`/${c.id}/`) ||
      pathname === `/course/${c.id}` ||
      pathname.startsWith(`/course/${c.id}/`)
    ) {
      return c;
    }
  }
  return null;
}

export function getCatalogFaculties() {
  const map = new Map();
  for (const c of COURSE_LIST) {
    if (!map.has(c.facultyId)) {
      map.set(c.facultyId, { id: c.facultyId, name: c.faculty, count: 0 });
    }
    map.get(c.facultyId).count += 1;
  }
  return Array.from(map.values());
}

export function getCatalogDepartments(facultyId = '') {
  const map = new Map();
  for (const c of COURSE_LIST) {
    if (facultyId && c.facultyId !== facultyId) continue;
    if (!map.has(c.departmentId)) {
      map.set(c.departmentId, {
        id: c.departmentId,
        name: c.department,
        facultyId: c.facultyId,
        faculty: c.faculty,
        count: 0,
      });
    }
    map.get(c.departmentId).count += 1;
  }
  return Array.from(map.values());
}

export function getCatalogLevels() {
  const base = ['100L', '200L', '300L', '400L', '500L', 'GST'];
  const present = new Set(COURSE_LIST.map((c) => c.level).filter(Boolean));
  return base.filter((lvl) => present.has(lvl));
}

export function formatExamFormatLabel(fmt) {
  if (fmt === 'written') return 'Written / Theory';
  if (fmt === 'cbt') return 'CBT Only';
  return 'CBT + Written';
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

export function getCourseTheoryQuestions(course) {
  if (!course) return [];
  return course.theoryQuestions || THEORY_BANK[course.id] || [];
}
