import { DDL_CHECK_TRIGGER_QUESTIONS } from './ddlCheckTriggerQuestions.js';
import { PRACTICAL_SELECT_QUESTIONS } from './practicalSelectQuestions.js';
import { FINAL_SELECT_22_24_QUESTIONS } from './finalSelect22_24.js';
import { FINAL_SELECT_24_26_QUESTIONS } from './finalSelect24_26.js';
import { CATEGORY_MAP } from '../schemas/index.js';

const ALL_RAW = [
  ...DDL_CHECK_TRIGGER_QUESTIONS,
  ...PRACTICAL_SELECT_QUESTIONS,
  ...FINAL_SELECT_22_24_QUESTIONS,
  ...FINAL_SELECT_24_26_QUESTIONS,
];

// Sort questions primarily by Category order (Dạng 1 -> Dạng 9), then by Difficulty, then by Code
const DIFF_RANK = { 'Cơ bản': 1, 'Trung bình': 2, 'Nâng cao': 3 };

export const QUESTIONS = [...ALL_RAW].sort((a, b) => {
  const catA = CATEGORY_MAP[a.categoryId]?.order || 99;
  const catB = CATEGORY_MAP[b.categoryId]?.order || 99;
  if (catA !== catB) return catA - catB;
  const dA = DIFF_RANK[a.difficulty] || 2;
  const dB = DIFF_RANK[b.difficulty] || 2;
  if (dA !== dB) return dA - dB;
  return a.id.localeCompare(b.id);
});

export const QUESTION_MAP = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]));
