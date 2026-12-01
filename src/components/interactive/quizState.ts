import type {
  CourseId,
  CourseProgressMap,
  OpenMasteryStatus,
  OpenProgress,
  ObjectiveProgress,
  QuestionProgress,
  QuizFilterState,
  QuizQuestion,
} from '../../types/quiz';

export interface CourseStats {
  total: number;
  objectiveTotal: number;
  objectiveSubmitted: number;
  objectiveCorrect: number;
  objectiveAccuracy: number;
  openTotal: number;
  openMastered: number;
  openNeedsReview: number;
  answeredCount: number;
  masteredCount: number;
  needsReviewCount: number;
  unstartedCount: number;
}

export type InlineRichToken =
  | { type: 'text'; value: string }
  | { type: 'code'; value: string }
  | { type: 'math'; value: string; displayMode: boolean }
  | { type: 'bold'; children: InlineRichToken[] }
  | { type: 'linebreak' };

export type RichTextBlock =
  | { type: 'code'; lang: string; code: string }
  | { type: 'math'; tex: string }
  | { type: 'heading'; level: 1 | 2 | 3 | 4; text: string }
  | { type: 'blockquote'; lines: string[] }
  | {
      type: 'table';
      headers: string[];
      alignments: Array<'left' | 'center' | 'right' | null>;
      rows: string[][];
    }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'hr' }
  | { type: 'paragraph'; text: string };

export function getStorageKey(course: CourseId): string {
  return `cqu-course-quiz-v1:${course}`;
}

export function getScopedStorageKey(course: CourseId, userId?: string | null): string {
  return `cqu-course-quiz-v2:${userId ? encodeURIComponent(userId) : 'anon'}:${course}`;
}

function getLegacyClaimKey(course: CourseId): string {
  return `cqu-course-quiz-v2:legacy-owner:${course}`;
}

export function mergeCourseProgress(
  ...maps: readonly CourseProgressMap[]
): CourseProgressMap {
  const merged: CourseProgressMap = {};
  for (const map of maps) {
    for (const [questionId, entry] of Object.entries(map)) {
      const current = merged[questionId];
      if (!current || entry.updatedAt >= current.updatedAt) {
        merged[questionId] = entry;
      }
    }
  }
  return merged;
}

export function normalizeSelection(indices: readonly number[]): number[] {
  const unique = new Set<number>();
  for (const idx of indices) {
    if (Number.isInteger(idx) && idx >= 0) {
      unique.add(idx);
    }
  }
  return Array.from(unique).sort((a, b) => a - b);
}

export function evaluateMultiChoice(
  selected: readonly number[],
  answers: readonly number[]
): boolean {
  if (!Array.isArray(selected) || !Array.isArray(answers) || answers.length === 0) {
    return false;
  }

  const selectedSet = new Set<number>();
  for (const idx of selected) {
    if (!Number.isInteger(idx) || idx < 0) return false;
    selectedSet.add(idx);
  }

  const answerSet = new Set<number>();
  for (const idx of answers) {
    if (!Number.isInteger(idx) || idx < 0) return false;
    answerSet.add(idx);
  }

  if (selectedSet.size === 0 || selectedSet.size !== answerSet.size) {
    return false;
  }

  for (const idx of answerSet) {
    if (!selectedSet.has(idx)) {
      return false;
    }
  }
  return true;
}

export function getQuestionStatus(
  question: QuizQuestion,
  progress: CourseProgressMap
): OpenMasteryStatus {
  const entry = progress[question.id];
  if (!entry) return 'unstarted';

  if (question.kind === 'open') {
    if (entry.kind === 'open') {
      return entry.status;
    }
    return 'unstarted';
  }

  if (entry.kind !== 'open') {
    if (!entry.submitted) return 'unstarted';
    return entry.isCorrect ? 'mastered' : 'needs-review';
  }

  return 'unstarted';
}

export function filterQuestions(
  questions: readonly QuizQuestion[],
  progress: CourseProgressMap,
  filters: QuizFilterState
): QuizQuestion[] {
  const query = filters.search.trim().toLowerCase();

  return questions.filter((q) => {
    if (filters.chapterSlug && filters.chapterSlug !== 'all' && q.chapterSlug !== filters.chapterSlug) {
      return false;
    }
    if (filters.kind && filters.kind !== 'all' && q.kind !== filters.kind) {
      return false;
    }
    if (filters.source && filters.source !== 'all' && q.source !== filters.source) {
      return false;
    }
    if (filters.status && filters.status !== 'all') {
      const status = getQuestionStatus(q, progress);
      if (status !== filters.status) {
        return false;
      }
    }
    if (query.length > 0) {
      const haystackParts: string[] = [
        q.id,
        q.chapterTitle,
        q.source,
        q.category,
        q.question,
      ];
      if (q.codeBlock?.code) {
        haystackParts.push(q.codeBlock.code);
      }
      if (q.relatedKnowledge) {
        for (const rk of q.relatedKnowledge) {
          haystackParts.push(rk.title, rk.summary);
        }
      }
      if (q.kind === 'single' || q.kind === 'multi') {
        haystackParts.push(...q.options, q.explanation);
      } else {
        haystackParts.push(q.referenceAnswer, ...q.thinkingGuide);
        if (q.keyPoints) {
          haystackParts.push(...q.keyPoints);
        }
      }
      const haystack = haystackParts.join('\n').toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });
}

export function computeCourseStats(
  questions: readonly QuizQuestion[],
  progress: CourseProgressMap
): CourseStats {
  let objectiveTotal = 0;
  let objectiveSubmitted = 0;
  let objectiveCorrect = 0;
  let openTotal = 0;
  let openMastered = 0;
  let openNeedsReview = 0;
  let masteredCount = 0;
  let needsReviewCount = 0;
  let unstartedCount = 0;

  for (const q of questions) {
    const status = getQuestionStatus(q, progress);
    if (status === 'mastered') masteredCount++;
    else if (status === 'needs-review') needsReviewCount++;
    else unstartedCount++;

    if (q.kind === 'open') {
      openTotal++;
      if (status === 'mastered') openMastered++;
      else if (status === 'needs-review') openNeedsReview++;
    } else {
      objectiveTotal++;
      const entry = progress[q.id];
      if (entry && entry.kind !== 'open' && entry.submitted) {
        objectiveSubmitted++;
        if (entry.isCorrect) {
          objectiveCorrect++;
        }
      }
    }
  }

  const objectiveAccuracy =
    objectiveSubmitted > 0 ? Math.round((objectiveCorrect / objectiveSubmitted) * 100) : 0;

  return {
    total: questions.length,
    objectiveTotal,
    objectiveSubmitted,
    objectiveCorrect,
    objectiveAccuracy,
    openTotal,
    openMastered,
    openNeedsReview,
    answeredCount: masteredCount + needsReviewCount,
    masteredCount,
    needsReviewCount,
    unstartedCount,
  };
}

export function isValidProgressEntry(val: unknown): val is QuestionProgress {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const obj = val as Record<string, unknown>;
  if (obj.kind === 'open') {
    const validStatus =
      obj.status === 'unstarted' ||
      obj.status === 'needs-review' ||
      obj.status === 'mastered';
    return typeof obj.draft === 'string' && validStatus && typeof obj.updatedAt === 'number';
  }
  if (obj.kind === 'single' || obj.kind === 'multi') {
    return (
      Array.isArray(obj.selected) &&
      obj.selected.every((n) => Number.isInteger(n) && n >= 0) &&
      typeof obj.submitted === 'boolean' &&
      typeof obj.isCorrect === 'boolean' &&
      typeof obj.updatedAt === 'number'
    );
  }
  return false;
}

function sanitizeProgressMap(value: unknown): CourseProgressMap {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const sanitized: CourseProgressMap = {};
  for (const [id, entry] of Object.entries(value as Record<string, unknown>)) {
    if (isValidProgressEntry(entry)) sanitized[id] = entry;
  }
  return sanitized;
}

function readProgressKey(key: string): CourseProgressMap {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? sanitizeProgressMap(JSON.parse(raw)) : {};
  } catch {
    return {};
  }
}

function writeProgressKey(key: string, map: CourseProgressMap): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(map));
    return true;
  } catch {
    return false;
  }
}

function getLegacyOwner(course: CourseId): string | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    return window.localStorage.getItem(getLegacyClaimKey(course));
  } catch {
    return null;
  }
}

export function loadCourseProgress(
  course: CourseId,
  userId?: string | null
): CourseProgressMap {
  const scoped = readProgressKey(getScopedStorageKey(course, userId));
  if (userId || getLegacyOwner(course)) return scoped;

  const legacy = readProgressKey(getStorageKey(course));
  if (Object.keys(legacy).length === 0) return scoped;
  const recovered = mergeCourseProgress(legacy, scoped);
  writeProgressKey(getScopedStorageKey(course), recovered);
  return recovered;
}

export function migrateLegacyProgressToUser(
  course: CourseId,
  userId: string
): CourseProgressMap {
  const current = readProgressKey(getScopedStorageKey(course, userId));
  if (getLegacyOwner(course)) return current;

  const legacy = readProgressKey(getStorageKey(course));
  const anonymous = readProgressKey(getScopedStorageKey(course));
  const recovered = mergeCourseProgress(legacy, anonymous, current);
  if (!writeProgressKey(getScopedStorageKey(course, userId), recovered)) {
    return current;
  }

  try {
    window.localStorage.setItem(getLegacyClaimKey(course), userId);
    window.localStorage.removeItem(getScopedStorageKey(course));
  } catch {
    // The per-user copy and untouched v1 backup still preserve the records.
  }
  return recovered;
}

export function saveCourseProgress(
  course: CourseId,
  map: CourseProgressMap,
  userId?: string | null
): boolean {
  return writeProgressKey(getScopedStorageKey(course, userId), map);
}

export function clearCourseProgress(
  course: CourseId,
  userId?: string | null
): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    window.localStorage.removeItem(getScopedStorageKey(course, userId));
    return true;
  } catch {
    return false;
  }
}

export function updateObjectiveProgressEntry(
  course: CourseId,
  questionId: string,
  kind: 'single' | 'multi',
  res: { selected: number[]; submitted: boolean; isCorrect: boolean },
  currentMap?: CourseProgressMap,
  userId?: string | null
): CourseProgressMap {
  const base = currentMap ? { ...currentMap } : loadCourseProgress(course, userId);
  const next: CourseProgressMap = {
    ...base,
    [questionId]: {
      kind,
      selected: normalizeSelection(res.selected),
      submitted: res.submitted,
      isCorrect: res.isCorrect,
      updatedAt: Date.now(),
    } satisfies ObjectiveProgress,
  };
  saveCourseProgress(course, next, userId);
  return next;
}

export function updateOpenProgressEntry(
  course: CourseId,
  questionId: string,
  nextOpen: OpenProgress,
  currentMap?: CourseProgressMap,
  userId?: string | null
): CourseProgressMap {
  const base = currentMap ? { ...currentMap } : loadCourseProgress(course, userId);
  const next: CourseProgressMap = {
    ...base,
    [questionId]: {
      ...nextOpen,
      kind: 'open',
      updatedAt: Date.now(),
    },
  };
  saveCourseProgress(course, next, userId);
  return next;
}

export function getKindLabel(kind: QuizQuestion['kind']): string {
  if (kind === 'multi') return '多选';
  if (kind === 'open') return '开放题';
  return '单选';
}

export interface ChapterQuestionGroup {
  chapterSlug: string;
  chapterTitle: string;
  items: Array<{ question: QuizQuestion; index: number }>;
}

export function groupQuestionsByChapter(
  questions: readonly QuizQuestion[]
): ChapterQuestionGroup[] {
  const groups: ChapterQuestionGroup[] = [];
  const byChapter = new Map<string, ChapterQuestionGroup>();
  questions.forEach((question, index) => {
    let group = byChapter.get(question.chapterSlug);
    if (!group) {
      group = {
        chapterSlug: question.chapterSlug,
        chapterTitle: question.chapterTitle,
        items: [],
      };
      byChapter.set(question.chapterSlug, group);
      groups.push(group);
    }
    group.items.push({ question, index });
  });
  return groups;
}

export function summarizeQuestionStem(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' [代码] ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' [公式] ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function shuffleQuestions<T>(
  items: readonly T[],
  rng: () => number = Math.random
): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

// ============================================================================
// Pure RichText Block & Inline Tokenizer (SSR & Node-test safe)
// ============================================================================

function splitTableRow(line: string): string[] {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|') && !trimmed.endsWith('\\|')) {
    trimmed = trimmed.slice(0, -1);
  }

  const cells: string[] = [];
  let current = '';
  let inBackticks = false;
  let inMath = false;

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];

    if (ch === '\\' && i + 1 < trimmed.length) {
      const next = trimmed[i + 1];
      if (next === '|') {
        current += '|';
        i++;
        continue;
      }
      current += ch + next;
      i++;
      continue;
    }

    if (ch === '`') {
      inBackticks = !inBackticks;
      current += ch;
      continue;
    }

    if (!inBackticks && ch === '$') {
      if (trimmed[i + 1] === '$') {
        inMath = !inMath;
        current += '$$';
        i++;
        continue;
      }
      inMath = !inMath;
      current += ch;
      continue;
    }

    if (!inBackticks && !inMath && ch === '|') {
      cells.push(current.trim());
      current = '';
      continue;
    }

    current += ch;
  }

  cells.push(current.trim());
  return cells;
}

function parseTableSeparatorRow(
  line: string
): Array<'left' | 'center' | 'right' | null> | null {
  const trimmed = line.trim();
  if (!trimmed.includes('|') || !trimmed.includes('-')) return null;

  const rawCells = splitTableRow(trimmed);
  if (rawCells.length === 0) return null;

  const alignments: Array<'left' | 'center' | 'right' | null> = [];
  for (const cell of rawCells) {
    if (!/^:?-{2,}:?$/.test(cell)) {
      return null;
    }
    const left = cell.startsWith(':');
    const right = cell.endsWith(':');
    if (left && right) alignments.push('center');
    else if (right) alignments.push('right');
    else if (left) alignments.push('left');
    else alignments.push(null);
  }
  return alignments;
}

function isUnorderedListLine(line: string): boolean {
  return /^\s{0,3}[-*+]\s+/.test(line);
}

function isOrderedListLine(line: string): boolean {
  return /^\s{0,3}\d+[.)]\s+/.test(line);
}

function stripListMarker(line: string, ordered: boolean): string {
  return ordered
    ? line.replace(/^\s{0,3}\d+[.)]\s+/, '')
    : line.replace(/^\s{0,3}[-*+]\s+/, '');
}

function isBlockStarter(lines: string[], index: number): boolean {
  const line = lines[index];
  const trimmed = line.trim();
  if (!trimmed) return true;
  if (/^\s{0,3}```/.test(line)) return true;
  if (/^\s{0,3}\$\$/.test(trimmed) && (trimmed === '$$' || /^\$\$[\s\S]+\$\$$/.test(trimmed))) {
    return true;
  }
  if (/^#{1,4}\s+/.test(trimmed)) return true;
  if (/^([-*_])\1{2,}$/.test(trimmed)) return true;
  if (/^\s{0,3}>\s?/.test(line)) return true;
  if (isUnorderedListLine(line) || isOrderedListLine(line)) return true;
  if (
    line.includes('|') &&
    index + 1 < lines.length &&
    parseTableSeparatorRow(lines[index + 1]) !== null
  ) {
    return true;
  }
  return false;
}

export function parseRichTextBlocks(input: string): RichTextBlock[] {
  if (!input) return [];
  const lines = input.replace(/\r\n/g, '\n').split('\n');
  const blocks: RichTextBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // 1. Fenced code block ```lang ... ```
    const fenceMatch = line.match(/^\s{0,3}```([^\s`]*)\s*$/);
    if (fenceMatch) {
      const lang = fenceMatch[1] || '';
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !/^\s{0,3}```\s*$/.test(lines[i])) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length && /^\s{0,3}```\s*$/.test(lines[i])) {
        i++;
      }
      blocks.push({ type: 'code', lang, code: codeLines.join('\n') });
      continue;
    }

    // 2. Standalone display math block $$ ... $$
    if (trimmed.startsWith('$$')) {
      if (trimmed.length > 4 && trimmed.endsWith('$$')) {
        blocks.push({ type: 'math', tex: trimmed.slice(2, -2).trim() });
        i++;
        continue;
      }
      if (trimmed === '$$') {
        const mathLines: string[] = [];
        let j = i + 1;
        let closed = false;
        while (j < lines.length) {
          if (lines[j].trim() === '$$') {
            closed = true;
            break;
          }
          mathLines.push(lines[j]);
          j++;
        }
        if (closed) {
          blocks.push({ type: 'math', tex: mathLines.join('\n').trim() });
          i = j + 1;
          continue;
        }
      }
    }

    // 3. Heading # .. ####
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length as 1 | 2 | 3 | 4,
        text: headingMatch[2].trim(),
      });
      i++;
      continue;
    }

    // 4. Horizontal rule
    if (/^([-*_])\1{2,}$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i++;
      continue;
    }

    // 5. Markdown table
    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      parseTableSeparatorRow(lines[i + 1]) !== null
    ) {
      const headers = splitTableRow(line);
      const alignments = parseTableSeparatorRow(lines[i + 1])!;
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim() !== '' && lines[i].includes('|')) {
        const row = splitTableRow(lines[i]);
        while (row.length < headers.length) row.push('');
        rows.push(row.slice(0, headers.length));
        i++;
      }
      blocks.push({ type: 'table', headers, alignments, rows });
      continue;
    }

    // 6. Blockquote
    if (/^\s{0,3}>\s?/.test(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length && /^\s{0,3}>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^\s{0,3}>\s?/, ''));
        i++;
      }
      blocks.push({ type: 'blockquote', lines: quoteLines });
      continue;
    }

    // 7. Unordered / Ordered List
    const unordered = isUnorderedListLine(line);
    const ordered = !unordered && isOrderedListLine(line);
    if (unordered || ordered) {
      const items: string[] = [];
      while (i < lines.length) {
        const cur = lines[i];
        const matchesKind = ordered ? isOrderedListLine(cur) : isUnorderedListLine(cur);
        if (matchesKind) {
          items.push(stripListMarker(cur, ordered).trim());
          i++;
        } else if (
          items.length > 0 &&
          cur.trim() !== '' &&
          /^\s{2,}/.test(cur) &&
          !isUnorderedListLine(cur) &&
          !isOrderedListLine(cur)
        ) {
          items[items.length - 1] += `\n${cur.trim()}`;
          i++;
        } else {
          break;
        }
      }
      blocks.push({ type: 'list', ordered, items });
      continue;
    }

    // 8. Paragraph
    const paraLines: string[] = [line];
    i++;
    while (i < lines.length && !isBlockStarter(lines, i)) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push({ type: 'paragraph', text: paraLines.join('\n') });
  }

  return blocks;
}

export function tokenizeInlineRichText(input: string, depth = 0): InlineRichToken[] {
  if (!input) return [];
  const tokens: InlineRichToken[] = [];
  let buffer = '';

  const flushBuffer = () => {
    if (buffer.length > 0) {
      tokens.push({ type: 'text', value: buffer });
      buffer = '';
    }
  };

  let i = 0;
  while (i < input.length) {
    const ch = input[i];

    // Newline inside inline content
    if (ch === '\n') {
      flushBuffer();
      tokens.push({ type: 'linebreak' });
      i++;
      continue;
    }

    // Escaped dollar \$
    if (ch === '\\' && input[i + 1] === '$') {
      buffer += '$';
      i += 2;
      continue;
    }

    // Inline code (`...` or ``...``)
    if (ch === '`') {
      let ticks = 1;
      while (input[i + ticks] === '`') ticks++;
      const fence = '`'.repeat(ticks);
      const closeIdx = input.indexOf(fence, i + ticks);
      if (closeIdx !== -1) {
        flushBuffer();
        const codeVal = input.slice(i + ticks, closeIdx);
        tokens.push({ type: 'code', value: codeVal.trim() === '' ? codeVal : codeVal.replace(/^ | $/g, '') });
        i = closeIdx + ticks;
        continue;
      }
      buffer += fence;
      i += ticks;
      continue;
    }

    // Display math $$ ... $$ inside inline context
    if (ch === '$' && input[i + 1] === '$') {
      const closeIdx = input.indexOf('$$', i + 2);
      if (closeIdx !== -1 && closeIdx > i + 2) {
        flushBuffer();
        tokens.push({
          type: 'math',
          value: input.slice(i + 2, closeIdx).trim(),
          displayMode: true,
        });
        i = closeIdx + 2;
        continue;
      }
      buffer += '$$';
      i += 2;
      continue;
    }

    // Inline math $ ... $ (carefully excluding unclosed or currency pairs like $50 ... $100)
    if (ch === '$') {
      let j = i + 1;
      let foundClose = -1;
      while (j < input.length) {
        if (input[j] === '\\' && input[j + 1] === '$') {
          j += 2;
          continue;
        }
        if (input[j] === '\n') break;
        if (input[j] === '$') {
          foundClose = j;
          break;
        }
        j++;
      }

      if (foundClose !== -1) {
        const inner = input.slice(i + 1, foundClose);
        const nextAfterClose = input[foundClose + 1] ?? '';
        const looksLikeCurrencyPair =
          (/^\d/.test(inner) && /\s$/.test(inner)) ||
          (/^\s/.test(inner) && /\s$/.test(inner)) ||
          (/^\d[\d,.\s-]*$/.test(inner) && /\d/.test(nextAfterClose));

        if (inner.length > 0 && !looksLikeCurrencyPair) {
          flushBuffer();
          tokens.push({ type: 'math', value: inner, displayMode: false });
          i = foundClose + 1;
          continue;
        }
      }

      buffer += '$';
      i++;
      continue;
    }

    // Bold **...**
    if (ch === '*' && input[i + 1] === '*' && depth < 4) {
      const closeIdx = input.indexOf('**', i + 2);
      if (closeIdx !== -1 && closeIdx > i + 2) {
        const inner = input.slice(i + 2, closeIdx);
        if (!inner.includes('\n')) {
          flushBuffer();
          tokens.push({
            type: 'bold',
            children: tokenizeInlineRichText(inner, depth + 1),
          });
          i = closeIdx + 2;
          continue;
        }
      }
    }

    buffer += ch;
    i++;
  }

  flushBuffer();
  return tokens;
}
