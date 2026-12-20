import type { QuizQuestion } from '../types/quiz';
import { compilerQuestionsPart1 } from './compilerQuestionsPart1.ts';
import { compilerQuestionsPart2 } from './compilerQuestionsPart2.ts';
import { compilerQuestionsPart3 } from './compilerQuestionsPart3.ts';
import { compilerExamFocusQuestions } from './compilerExamFocusQuestions.ts';

export const compilerQuestions: QuizQuestion[] = [
  ...compilerQuestionsPart1,
  ...compilerQuestionsPart2,
  ...compilerQuestionsPart3,
  ...compilerExamFocusQuestions,
];
