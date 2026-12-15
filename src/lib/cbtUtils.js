import { getCourseQuestions } from '@/data/courses';

export const LETTERS = ['A', 'B', 'C', 'D'];

export function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function prepareQuestion(q) {
  const indexed = q.options.map((opt, idx) => ({ opt, isCorrect: idx === q.answer }));
  const shuffled = shuffle(indexed);
  return {
    id: q.id,
    moduleId: q.moduleId,
    type: q.type,
    highYieldHandwritten: Boolean(q.highYieldHandwritten),
    question: q.question,
    diagram: q.diagram || null,
    options: shuffled.map((x) => x.opt),
    answer: shuffled.findIndex((x) => x.isCorrect),
    explanation: q.explanation,
    source: q.source,
  };
}

export function buildFreshDrillQuestions(pool, { seenIds = [], lastIds = [], limit = null } = {}) {
  if (!Array.isArray(pool) || pool.length === 0) return [];
  const seenSet = new Set(seenIds);
  const lastSet = new Set(lastIds);

  const fresh = [];
  const stale = [];
  const recent = [];

  for (const q of pool) {
    if (lastSet.has(q.id)) {
      recent.push(q);
    } else if (seenSet.has(q.id)) {
      stale.push(q);
    } else {
      fresh.push(q);
    }
  }

  let selected;
  if (limit && limit < pool.length) {
    const ordered = [...shuffle(fresh), ...shuffle(stale), ...shuffle(recent)];
    selected = shuffle(ordered.slice(0, limit));
  } else {
    selected = shuffle(pool);
  }

  if (lastIds.length > 0 && selected.length > 1 && selected[0].id === lastIds[0]) {
    const swapIdx = 1 + Math.floor(Math.random() * (selected.length - 1));
    const tmp = selected[0];
    selected[0] = selected[swapIdx];
    selected[swapIdx] = tmp;
  }

  return selected.map(prepareQuestion);
}

export function buildStratifiedMockQuestions(course, setId = 'a') {
  const targetCount = course.mockCount || 45;
  const mods = course.modules;
  const pool = getCourseQuestions(course, setId);
  const perMod = Math.floor(targetCount / mods.length);
  let remainder = targetCount % mods.length;

  let selected = [];
  const usedIds = new Set();

  mods.forEach((m) => {
    const modQs = shuffle(pool.filter((q) => q.moduleId === m.id));
    const take = perMod + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder--;
    modQs.slice(0, take).forEach((q) => {
      selected.push(q);
      usedIds.add(q.id);
    });
  });

  if (selected.length < targetCount) {
    const remaining = shuffle(pool.filter((q) => !usedIds.has(q.id)));
    selected = selected.concat(remaining.slice(0, targetCount - selected.length));
  }

  return shuffle(selected).map(prepareQuestion);
}

export function formatTime(totalSec) {
  const s = Math.max(0, Math.floor(Number(totalSec) || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function computeReadiness(course, courseProgress) {
  if (!course || !courseProgress) return 0;
  const mods = course.modules || [];
  if (!mods.length) return 0;
  const modAvg =
    mods.reduce((acc, m) => {
      const bestForMod = Math.max(
        courseProgress.moduleBest?.[m.id] || 0,
        courseProgress.moduleBest?.[`${m.id}_b`] || 0,
        courseProgress.moduleBest?.[`${m.id}_c`] || 0,
        courseProgress.moduleBest?.[`${m.id}_mix`] || 0
      );
      return acc + bestForMod;
    }, 0) / mods.length;
  const mockHist = courseProgress.mockHistory || [];
  const bestMock = mockHist.length ? Math.max(...mockHist.map((h) => h.pct)) : 0;
  return Math.round(modAvg * 0.6 + bestMock * 0.4);
}
