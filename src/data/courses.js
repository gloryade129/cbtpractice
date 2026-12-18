import { mcm201Course as mcm201Base } from './mcm201';
import { ift211Course as ift211Base } from './ift211';
import { cos201Course as cos201Base } from './cos201';
import { cyb101Course as cyb101Base } from './cyb101';
import { ent211Course as ent211Base } from './ent211';
import { mcm201SetBQuestions } from './mcm201SetB';
import { ift211SetBQuestions } from './ift211SetB';
import { cos201SetBQuestions } from './cos201SetB';
import { cos201SetCQuestions } from './cos201SetC';
import { cyb101SetBQuestions } from './cyb101SetB';
import { cyb101SetCQuestions } from './cyb101SetC';
import { ent211SetBQuestions } from './ent211SetB';
import { ent211SetCQuestions } from './ent211SetC';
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
    {
      id: 'cos-p3-java',
      title: 'COS 201 Content — Part 3: Introduction to Java Notes (Handwritten + Summary)',
      kind: 'pdf',
      localUrl: '/materials/cos201-part3-java.pdf',
      pages: 7,
      badge: 'Part 3 PDF • NEW',
    },
    {
      id: 'cos-master-80q',
      title: 'COS 201 Master CBT Practice Questions & Answer Key (80 Qs, Classes 1–4)',
      kind: 'pdf',
      localUrl: '/materials/cos201-master-cbt-80q.pdf',
      pages: 9,
      badge: '80-Q CBT Bank • NEW',
    },
    {
      id: 'cos-class-1',
      title: 'COS 201 Class 1 Note — Intro to Programming & PDLC (10 Nov)',
      kind: 'pdf',
      localUrl: '/materials/cos201-class1.pdf',
      pages: 3,
      badge: 'Class 1 Note',
    },
    {
      id: 'cos-class-2',
      title: 'COS 201 Class 2 Note — Language Uses, Translators & Paradigms (17 Nov)',
      kind: 'pdf',
      localUrl: '/materials/cos201-class2.pdf',
      pages: 6,
      badge: 'Class 2 Note',
    },
    {
      id: 'cos-class-3',
      title: 'COS 201 Class 3 Note — Prolog, Scripting, OOP & Java Intro (24 Nov)',
      kind: 'pdf',
      localUrl: '/materials/cos201-class3.pdf',
      pages: 5,
      badge: 'Class 3 Note',
    },
    {
      id: 'cos-class-4',
      title: 'COS 201 Class 4 Note — Java Basics, Types, Variables & Operators (1 Dec)',
      kind: 'pdf',
      localUrl: '/materials/cos201-class4-java.pdf',
      pages: 9,
      badge: 'Class 4 Note',
    },
    {
      id: 'cos-student-note',
      title: 'COS 201 Complete Student Study Note (Revision Pack)',
      kind: 'pdf',
      localUrl: '/materials/cos201-student-study-note.pdf',
      pages: 34,
      badge: '34-Page Guide',
    },
    {
      id: 'cos-credible-guide',
      title: 'COS 201 Comprehensive Lecture Study Guide (by Credible)',
      kind: 'pdf',
      localUrl: '/materials/cos201-comprehensive-guide-credible.pdf',
      pages: 29,
      badge: '29-Page Guide',
    },
  ],
  cyb101: [
    {
      id: 'cyb-pdf',
      title: 'UIL-CYB 101 — Fundamentals of Computer Security (Prof. Abikoye Pack, pp. 1–40)',
      kind: 'pdf',
      localUrl: '/materials/cyb101-notes.pdf',
      pages: 40,
      badge: 'Full 40-Page PDF',
    },
  ],
  ent211: [
    {
      id: 'ent-pdf',
      title: 'ENT 211 — Contemporary Entrepreneurship Development (2nd Ed., TEC Unilorin, pp. 1–151)',
      kind: 'pdf',
      localUrl: '/materials/ent211-notes.pdf',
      driveUrl: 'https://drive.google.com/file/d/1WYqkbZj7q6mkKJT4OQO5_ANEaDA5WrlA/view?usp=drive_link',
      pages: 151,
      badge: 'Full 151-Page PDF',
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
  cyb101: {
    facultyId: 'cis',
    faculty: 'Communication & Information Sciences',
    departmentId: 'cybersecurity',
    department: 'Cybersecurity',
    level: '100L',
    semester: 'Harmattan',
    examFormat: 'written',
    tags: ['Cybersecurity', 'Computer Security', 'InfoSec', 'CIS', '100L'],
  },
  ent211: {
    facultyId: 'tec',
    faculty: 'Technical & Entrepreneurship Centre (TEC)',
    departmentId: 'entrepreneurship',
    department: 'Entrepreneurship (General)',
    level: '200L',
    semester: 'Harmattan',
    examFormat: 'cbt',
    tags: ['Entrepreneurship', 'TEC', 'SMEs', 'E-Commerce', '200L'],
  },
};

function attachQuestionSets(baseCourse, setBQuestions, setCQuestions = null) {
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

  const labels = baseCourse.questionSetLabels || {};
  const questionSets = {
    a: {
      id: 'a',
      label: labels.a || 'Set A — Original CBT Bank',
      shortLabel: labels.aShort || 'Set A (Original)',
      questions: baseCourse.questions,
    },
    b: {
      id: 'b',
      label: labels.b || 'Set B — Simple Notes Edition',
      shortLabel: labels.bShort || 'Set B (Simple Notes)',
      badge: 'NEW • Direct from Notes',
      questions: setBQuestions,
    },
  };

  if (Array.isArray(setCQuestions) && setCQuestions.length > 0) {
    questionSets.c = {
      id: 'c',
      label: labels.c || 'Set C — Master CBT Pack (Classes 1–4)',
      shortLabel: labels.cShort || `Set C (Master ${setCQuestions.length} Qs)`,
      badge: `NEW • ${setCQuestions.length} Qs`,
      questions: setCQuestions,
    };
  }

  return {
    ...baseCourse,
    ...catalogMeta,
    examFormat: baseCourse.examFormat || catalogMeta.examFormat || 'hybrid',
    materials: COURSE_MATERIALS[baseCourse.id] || [],
    theoryQuestions: THEORY_BANK[baseCourse.id] || [],
    questionSets,
  };
}

const mcm201Course = attachQuestionSets(mcm201Base, mcm201SetBQuestions);
const ift211Course = attachQuestionSets(ift211Base, ift211SetBQuestions);
const cos201Course = attachQuestionSets(cos201Base, cos201SetBQuestions, cos201SetCQuestions);
const cyb101Course = attachQuestionSets(cyb101Base, cyb101SetBQuestions, cyb101SetCQuestions);
const ent211Course = attachQuestionSets(ent211Base, ent211SetBQuestions, ent211SetCQuestions);

export { mcm201Course, ift211Course, cos201Course, cyb101Course, ent211Course };

export const COURSES = {
  mcm201: mcm201Course,
  ift211: ift211Course,
  cos201: cos201Course,
  cyb101: cyb101Course,
  ent211: ent211Course,
};

export const COURSE_LIST = [mcm201Course, ift211Course, cos201Course, cyb101Course, ent211Course];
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
    const cQs = course.questionSets?.c?.questions || [];
    return [...aQs, ...bQs, ...cQs];
  }
  if (setId === 'b' && course.questionSets?.b?.questions?.length) {
    return course.questionSets.b.questions;
  }
  if (setId === 'c' && course.questionSets?.c?.questions?.length) {
    return course.questionSets.c.questions;
  }
  return course.questions || [];
}

export function getAllCourseQuestions(course) {
  if (!course) return [];
  const aQs = course.questions || [];
  const bQs = course.questionSets?.b?.questions || [];
  const cQs = course.questionSets?.c?.questions || [];
  return [...aQs, ...bQs, ...cQs];
}

export function getCourseTheoryQuestions(course) {
  if (!course) return [];
  return course.theoryQuestions || THEORY_BANK[course.id] || [];
}
