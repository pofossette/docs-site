import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import {
  Search,
  X,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  BookOpenCheck,
  Target,
  LayoutGrid,
  Filter,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  ChevronsDownUp,
  ChevronsUpDown,
} from 'lucide-react';
import type {
  CourseId,
  OpenProgress,
  QuestionKind,
  QuizFilterState,
  QuizQuestion,
  StatusFilter,
} from '../../types/quiz';
import { COURSE_CHAPTER_META, getCourseQuestions } from '../../data/index';
import {
  computeCourseStats,
  filterQuestions,
  getQuestionStatus,
  groupQuestionsByChapter,
  shuffleQuestions,
  summarizeQuestionStem,
} from './quizState';
import { QuizCard, type QuizCardStatusChange } from './QuizCard';
import { OpenQuizCard } from './OpenQuizCard';
import { useQuizProgress } from './useQuizProgress';

export interface QuizWorkbenchProps {
  course: CourseId;
}

type WorkbenchMode = 'quiz' | 'shuffle' | 'review';
const REVIEW_PAGE_SIZE = 15;

const DEFAULT_FILTERS: QuizFilterState = {
  chapterSlug: 'all',
  kind: 'all',
  source: 'all',
  status: 'all',
  search: '',
};

export const QuizWorkbench: React.FC<QuizWorkbenchProps> = ({ course }) => {
  const allQuestions = useMemo(() => getCourseQuestions(course), [course]);
  const chapters = useMemo(() => COURSE_CHAPTER_META[course] ?? [], [course]);

  const quizProgress = useQuizProgress(course);
  const { progress } = quizProgress;
  const [filters, setFilters] = useState<QuizFilterState>(DEFAULT_FILTERS);
  const [mode, setMode] = useState<WorkbenchMode>('quiz');
  const [confirmReset, setConfirmReset] = useState(false);

  // Quiz Mode state
  const [quizIndex, setQuizIndex] = useState(0);
  const [showMatrix, setShowMatrix] = useState(false);

  // Shuffle Mode state
  const [shuffleLimit, setShuffleLimit] = useState<number>(20); // 0 = all
  const [shuffleIds, setShuffleIds] = useState<string[]>([]);
  const [shuffleIndex, setShuffleIndex] = useState(0);
  const [showShuffleSummary, setShowShuffleSummary] = useState(false);

  // Review Mode state
  const [reviewPage, setReviewPage] = useState(1);
  const [reviewExpandedMap, setReviewExpandedMap] = useState<Record<string, boolean>>({});
  // Retain questions answered/modified in current status-filtered view so cards don't vanish mid-read
  const [retainedIds, setRetainedIds] = useState<Set<string>>(() => new Set());

  // Hydrate initial URL query params on client mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams(window.location.search);
      const nextFilters: Partial<QuizFilterState> = {};
      const ch = params.get('chapter');
      if (ch && (ch === 'all' || chapters.some((c) => c.slug === ch))) {
        nextFilters.chapterSlug = ch;
      }
      const st = params.get('status');
      if (
        st === 'all' ||
        st === 'unstarted' ||
        st === 'needs-review' ||
        st === 'mastered'
      ) {
        nextFilters.status = st as StatusFilter;
      }
      const kd = params.get('kind');
      if (kd === 'all' || kd === 'single' || kd === 'multi' || kd === 'open') {
        nextFilters.kind = kd as 'all' | QuestionKind;
      }
      const md = params.get('mode');
      if (md === 'quiz' || md === 'shuffle' || md === 'review') {
        setMode(md);
      }
      if (Object.keys(nextFilters).length > 0) {
        setFilters((prev) => ({ ...prev, ...nextFilters }));
      }
    } catch {
      // Ignore invalid URLSearchParams
    }
  }, [course, chapters]);

  const chapterCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const q of allQuestions) {
      map.set(q.chapterSlug, (map.get(q.chapterSlug) ?? 0) + 1);
    }
    return map;
  }, [allQuestions]);

  const sources = useMemo(() => {
    const set = new Set<string>();
    for (const q of allQuestions) {
      if (q.source) set.add(q.source);
    }
    return Array.from(set);
  }, [allQuestions]);

  const stats = useMemo(
    () => computeCourseStats(allQuestions, progress),
    [allQuestions, progress]
  );

  const baseFilteredQuestions = useMemo(
    () => filterQuestions(allQuestions, progress, filters),
    [allQuestions, progress, filters]
  );

  const filteredQuestions = useMemo(() => {
    if (filters.status === 'all' || retainedIds.size === 0) {
      return baseFilteredQuestions;
    }
    // Keep retained items that match non-status filters in stable original order
    const statusAgnosticMatches = new Set(
      filterQuestions(allQuestions, progress, {
        ...filters,
        status: 'all',
      }).map((q) => q.id)
    );
    const baseIds = new Set(baseFilteredQuestions.map((q) => q.id));
    return allQuestions.filter(
      (q) =>
        baseIds.has(q.id) ||
        (retainedIds.has(q.id) && statusAgnosticMatches.has(q.id))
    );
  }, [allQuestions, progress, filters, baseFilteredQuestions, retainedIds]);

  const questionMatrixGroups = useMemo(
    () => groupQuestionsByChapter(filteredQuestions),
    [filteredQuestions]
  );

  // Clear retained IDs & reset page when explicit filters change
  useEffect(() => {
    setRetainedIds(new Set());
  }, [
    filters.chapterSlug,
    filters.kind,
    filters.source,
    filters.status,
    filters.search,
  ]);

  const latestFilteredRef = useRef<QuizQuestion[]>(filteredQuestions);
  latestFilteredRef.current = filteredQuestions;

  // Clamp quizIndex & reviewPage whenever filteredQuestions shrinks
  useEffect(() => {
    setQuizIndex((prev) =>
      filteredQuestions.length === 0
        ? 0
        : Math.min(prev, filteredQuestions.length - 1)
    );
    setReviewPage(1);
  }, [
    filteredQuestions.length,
    filters.chapterSlug,
    filters.kind,
    filters.source,
    filters.status,
    filters.search,
  ]);

  const questionById = useMemo(() => {
    const map = new Map<string, QuizQuestion>();
    for (const q of allQuestions) map.set(q.id, q);
    return map;
  }, [allQuestions]);

  const startShuffleSession = useCallback(
    (pool: readonly QuizQuestion[], limit: number) => {
      const shuffled = shuffleQuestions(pool);
      const sliced = limit > 0 ? shuffled.slice(0, limit) : shuffled;
      setShuffleIds(sliced.map((q) => q.id));
      setShuffleIndex(0);
      setShowShuffleSummary(false);
    },
    []
  );

  // Initialize shuffle session when entering shuffle mode or explicit filter criteria change (not on progress updates)
  useEffect(() => {
    if (mode === 'shuffle') {
      startShuffleSession(latestFilteredRef.current, shuffleLimit);
    }
  }, [
    mode,
    shuffleLimit,
    filters.chapterSlug,
    filters.kind,
    filters.source,
    filters.status,
    filters.search,
    startShuffleSession,
  ]);

  const shuffleSessionQuestions = useMemo(
    () =>
      shuffleIds
        .map((id) => questionById.get(id))
        .filter((q): q is QuizQuestion => Boolean(q)),
    [shuffleIds, questionById]
  );

  const shuffleStats = useMemo(
    () => computeCourseStats(shuffleSessionQuestions, progress),
    [shuffleSessionQuestions, progress]
  );

  const weakChaptersInSession = useMemo(() => {
    const counts = new Map<string, { title: string; count: number }>();
    for (const q of shuffleSessionQuestions) {
      if (getQuestionStatus(q, progress) === 'needs-review') {
        const cur = counts.get(q.chapterSlug);
        counts.set(q.chapterSlug, {
          title: q.chapterTitle,
          count: (cur?.count ?? 0) + 1,
        });
      }
    }
    return Array.from(counts.entries())
      .map(([slug, data]) => ({ slug, ...data }))
      .sort((a, b) => b.count - a.count);
  }, [shuffleSessionQuestions, progress]);

  // Keyboard shortcuts (← / →) in Quiz & Shuffle modes
  useEffect(() => {
    if (mode === 'review') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        if (mode === 'quiz' && quizIndex > 0) {
          e.preventDefault();
          setQuizIndex((prev) => Math.max(0, prev - 1));
        } else if (mode === 'shuffle' && !showShuffleSummary && shuffleIndex > 0) {
          e.preventDefault();
          setShuffleIndex((prev) => Math.max(0, prev - 1));
        }
      } else if (e.key === 'ArrowRight') {
        if (mode === 'quiz' && quizIndex < filteredQuestions.length - 1) {
          e.preventDefault();
          setQuizIndex((prev) =>
            Math.min(filteredQuestions.length - 1, prev + 1)
          );
        } else if (
          mode === 'shuffle' &&
          !showShuffleSummary &&
          shuffleIndex < shuffleSessionQuestions.length - 1
        ) {
          e.preventDefault();
          setShuffleIndex((prev) =>
            Math.min(shuffleSessionQuestions.length - 1, prev + 1)
          );
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    mode,
    quizIndex,
    filteredQuestions.length,
    shuffleIndex,
    shuffleSessionQuestions.length,
    showShuffleSummary,
  ]);

  const handleObjectiveChange = useCallback(
    (q: QuizQuestion, res: QuizCardStatusChange) => {
      if (q.kind === 'open') return;
      if (res.submitted) {
        setRetainedIds((prev) => {
          if (prev.has(q.id)) return prev;
          const next = new Set(prev);
          next.add(q.id);
          return next;
        });
      }
      quizProgress.updateObjective(q.id, q.kind, res);
    },
    [quizProgress.updateObjective]
  );

  const handleOpenChange = useCallback(
    (q: QuizQuestion, nextOpen: OpenProgress) => {
      setRetainedIds((prev) => {
        if (prev.has(q.id)) return prev;
        const next = new Set(prev);
        next.add(q.id);
        return next;
      });
      quizProgress.updateOpen(q.id, nextOpen);
    },
    [quizProgress.updateOpen]
  );

  const handleResetProgress = useCallback(async () => {
    if (await quizProgress.resetProgress()) {
      setRetainedIds(new Set());
      setConfirmReset(false);
    }
  }, [quizProgress.resetProgress]);

  const hasActiveFilters =
    filters.chapterSlug !== 'all' ||
    filters.kind !== 'all' ||
    filters.source !== 'all' ||
    filters.status !== 'all' ||
    filters.search.trim().length > 0;

  // Review mode pagination
  const totalReviewPages = Math.max(
    1,
    Math.ceil(filteredQuestions.length / REVIEW_PAGE_SIZE)
  );
  const safeReviewPage = Math.min(reviewPage, totalReviewPages);
  const reviewPageItems = useMemo(() => {
    const start = (safeReviewPage - 1) * REVIEW_PAGE_SIZE;
    return filteredQuestions.slice(start, start + REVIEW_PAGE_SIZE);
  }, [filteredQuestions, safeReviewPage]);

  const allReviewPageExpanded = useMemo(
    () =>
      reviewPageItems.length > 0 &&
      reviewPageItems.every((q) => Boolean(reviewExpandedMap[q.id])),
    [reviewPageItems, reviewExpandedMap]
  );

  const toggleReviewPageAll = useCallback(() => {
    setReviewExpandedMap((prev) => {
      const next = { ...prev };
      const target = !allReviewPageExpanded;
      for (const q of reviewPageItems) next[q.id] = target;
      return next;
    });
  }, [allReviewPageExpanded, reviewPageItems]);

  const renderQuestionCard = (q: QuizQuestion, idxLabel: string) => {
    const p = progress[q.id];
    if (q.kind === 'open') {
      return (
        <OpenQuizCard
          key={q.id}
          question={q}
          indexLabel={idxLabel}
          progress={p && p.kind === 'open' ? p : undefined}
          onProgressChange={(next) => handleOpenChange(q, next)}
        />
      );
    }
    return (
      <QuizCard
        key={q.id}
        id={q.id}
        kind={q.kind}
        question={q.question}
        options={q.options}
        answer={q.kind === 'single' ? q.answer : undefined}
        answers={q.kind === 'multi' ? q.answers : undefined}
        explanation={q.explanation}
        category={`${q.chapterTitle} · ${q.category}`}
        source={q.source}
        indexLabel={idxLabel}
        codeBlock={q.codeBlock}
        relatedKnowledge={q.relatedKnowledge}
        initialSelected={p && p.kind !== 'open' ? p.selected : undefined}
        initialSubmitted={p && p.kind !== 'open' ? p.submitted : false}
        onStatusChange={(res) => handleObjectiveChange(q, res)}
      />
    );
  };

  const masteredPct =
    stats.total > 0 ? Math.round((stats.masteredCount / stats.total) * 100) : 0;

  return (
    <div className="vz-shell not-content my-6 rounded-2xl border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink)] overflow-hidden">
      {/* Top Dashboard */}
      <div className="vz-header p-5 bg-[var(--vz-surface-subtle)] border-b border-[var(--vz-border)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h3 className="m-0 text-base font-bold tracking-tight text-[var(--vz-ink)]">
              交互式全量刷题与复习工作台
            </h3>
            <p className="m-0 text-xs text-[var(--vz-ink-muted)]">
              支持单选 / 多选 / 三段式开放思考题，作答状态与草稿自动保存，登录后可跨设备同步。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  status: prev.status === 'needs-review' ? 'all' : 'needs-review',
                }))
              }
              aria-pressed={filters.status === 'needs-review'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                filters.status === 'needs-review'
                  ? 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-950/60 dark:border-amber-700 dark:text-amber-200'
                  : 'bg-[var(--vz-surface)] border-[var(--vz-border)] text-[var(--vz-ink-muted)] hover:text-[var(--vz-ink)] hover:border-[var(--vz-border-strong)]'
              }`}
            >
              <BookmarkCheck className="w-3.5 h-3.5" />
              <span>
                只刷错题/待复习 ({stats.needsReviewCount})
              </span>
            </button>

            {confirmReset ? (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-2.5 py-1 dark:border-rose-800 dark:bg-rose-950/50">
                <span className="text-[11px] font-medium text-rose-700 dark:text-rose-200">
                  确认清空全部记录？
                </span>
                <button
                  type="button"
                  onClick={handleResetProgress}
                  className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[11px] font-semibold hover:bg-rose-700 cursor-pointer"
                >
                  确认
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-0.5 rounded-md border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[11px] text-[var(--vz-ink-muted)] hover:text-[var(--vz-ink)] cursor-pointer"
                >
                  取消
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)] text-xs font-medium text-[var(--vz-ink-muted)] hover:text-rose-600 hover:border-rose-300 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>重置进度</span>
              </button>
            )}
          </div>
        </div>

        {/* 4 Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)] p-3.5 space-y-1">
            <div className="text-[11px] font-mono text-[var(--vz-ink-subtle)]">
              题库覆盖与已练
            </div>
            <div className="text-lg font-bold font-mono tabular-nums text-[var(--vz-ink)]">
              {stats.answeredCount}{' '}
              <span className="text-xs font-normal text-[var(--vz-ink-subtle)]">
                / {stats.total} 题
              </span>
            </div>
            <div className="w-full h-1 rounded-full bg-[var(--vz-surface-muted)] overflow-hidden">
              <div
                className="h-full bg-[var(--vz-accent)] transition-all"
                style={{ width: `${masteredPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)] p-3.5 space-y-1">
            <div className="text-[11px] font-mono text-[var(--vz-ink-subtle)]">
              已掌握题目
            </div>
            <div className="text-lg font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
              {stats.masteredCount}
              <span className="ml-1.5 text-[11px] font-normal text-[var(--vz-ink-subtle)]">
                ({masteredPct}%)
              </span>
            </div>
            <div className="text-[11px] text-[var(--vz-ink-muted)]">
              客观 {stats.objectiveCorrect} · 开放 {stats.openMastered}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)] p-3.5 space-y-1">
            <div className="text-[11px] font-mono text-[var(--vz-ink-subtle)]">
              客观题正确率
            </div>
            <div className="text-lg font-bold font-mono tabular-nums text-[var(--vz-accent)]">
              {stats.objectiveAccuracy}%
            </div>
            <div className="text-[11px] text-[var(--vz-ink-muted)]">
              已提交 {stats.objectiveSubmitted} / {stats.objectiveTotal} 题
            </div>
          </div>

          <div className="rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)] p-3.5 space-y-1">
            <div className="text-[11px] font-mono text-[var(--vz-ink-subtle)]">
              错题 / 待巩固
            </div>
            <div className="text-lg font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
              {stats.needsReviewCount}
            </div>
            <div className="text-[11px] text-[var(--vz-ink-muted)]">
              未作答 {stats.unstartedCount} 题
            </div>
          </div>
        </div>

        {/* 5-Dimensional Filter Bar */}
        <div className="rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)] p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--vz-ink)]">
              <Filter className="w-3.5 h-3.5 text-[var(--vz-accent)]" />
              <span>五维精准筛题</span>
              <span className="ml-1 font-mono text-[11px] font-normal px-2 py-0.5 rounded-md bg-[var(--vz-surface-subtle)] border border-[var(--vz-border)] text-[var(--vz-ink-muted)]">
                命中 {filteredQuestions.length} / {allQuestions.length} 题
              </span>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--vz-accent)] hover:underline cursor-pointer"
              >
                <X className="w-3 h-3" />
                <span>清空全部筛选</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {/* 1. Chapter */}
            <select
              aria-label="按章节筛选"
              value={filters.chapterSlug}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, chapterSlug: e.target.value }))
              }
              className="rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] px-2.5 py-2 text-xs text-[var(--vz-ink)] focus:outline-none focus:border-[var(--vz-accent)]"
            >
              <option value="all">全部章节 ({allQuestions.length})</option>
              {chapters.map((ch) => (
                <option key={ch.slug} value={ch.slug}>
                  {ch.title} ({chapterCounts.get(ch.slug) ?? 0})
                </option>
              ))}
            </select>

            {/* 2. Kind */}
            <select
              aria-label="按题型筛选"
              value={filters.kind}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  kind: e.target.value as 'all' | QuestionKind,
                }))
              }
              className="rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] px-2.5 py-2 text-xs text-[var(--vz-ink)] focus:outline-none focus:border-[var(--vz-accent)]"
            >
              <option value="all">全部题型</option>
              <option value="single">单选题</option>
              <option value="multi">多选题</option>
              <option value="open">开放思考与大题</option>
            </select>

            {/* 3. Source */}
            <select
              aria-label="按来源筛选"
              value={filters.source}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, source: e.target.value }))
              }
              className="rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] px-2.5 py-2 text-xs text-[var(--vz-ink)] focus:outline-none focus:border-[var(--vz-accent)]"
            >
              <option value="all">全部来源</option>
              {sources.map((src) => (
                <option key={src} value={src}>
                  {src}
                </option>
              ))}
            </select>

            {/* 4. Status */}
            <select
              aria-label="按掌握状态筛选"
              value={filters.status}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  status: e.target.value as StatusFilter,
                }))
              }
              className="rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] px-2.5 py-2 text-xs text-[var(--vz-ink)] focus:outline-none focus:border-[var(--vz-accent)]"
            >
              <option value="all">全部状态</option>
              <option value="unstarted">未作答</option>
              <option value="needs-review">错题 / 待复习</option>
              <option value="mastered">已掌握</option>
            </select>

            {/* 5. Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[var(--vz-ink-subtle)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                aria-label="关键词搜索题目"
                value={filters.search}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, search: e.target.value }))
                }
                placeholder="搜索题干、考点、解析..."
                className="w-full rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] pl-8 pr-7 py-2 text-xs text-[var(--vz-ink)] placeholder:text-[var(--vz-ink-subtle)] focus:outline-none focus:border-[var(--vz-accent)]"
              />
              {filters.search && (
                <button
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, search: '' }))}
                  aria-label="清除搜索关键词"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--vz-ink-subtle)] hover:text-[var(--vz-ink)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex items-center gap-1 rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)] p-1"
            role="tablist"
            aria-label="练习模式切换"
          >
            {(
              [
                { id: 'quiz', label: '专注刷题模式', icon: Target },
                { id: 'shuffle', label: '随机抽题模式', icon: Shuffle },
                { id: 'review', label: '背题浏览模式', icon: BookOpenCheck },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--vz-btn-primary-bg)] text-[var(--vz-btn-primary-fg)]'
                      : 'text-[var(--vz-ink-muted)] hover:text-[var(--vz-ink)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {mode !== 'review' && filteredQuestions.length > 0 && (
            <span className="text-[11px] font-mono text-[var(--vz-ink-subtle)] hidden sm:inline">
              快捷键：<kbd className="vz-keycap">←</kbd>{' '}
              <kbd className="vz-keycap">→</kbd> 切换上一题 / 下一题
            </span>
          )}
        </div>
      </div>

      {/* Main Mode Viewport */}
      <div className="p-4 sm:p-5 bg-[var(--vz-surface)]">
        {allQuestions.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <div className="text-sm font-semibold text-[var(--vz-ink)]">
              题库数据尚未加载
            </div>
            <p className="m-0 text-xs text-[var(--vz-ink-muted)]">
              全量题库接入后将自动展示所有章节题目。
            </p>
          </div>
        ) : filteredQuestions.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <div className="text-sm font-semibold text-[var(--vz-ink)]">
              没有符合当前筛选条件的题目
            </div>
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[var(--vz-accent-border)] bg-[var(--vz-accent-bg)] text-xs font-semibold text-[var(--vz-accent)] cursor-pointer"
            >
              <span>重置所有筛选条件</span>
            </button>
          </div>
        ) : mode === 'quiz' ? (
          /* Mode 1: Focused Quiz Mode */
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] tabular-nums">
                  {String(quizIndex + 1).padStart(2, '0')} /{' '}
                  {String(filteredQuestions.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => setShowMatrix((prev) => !prev)}
                  aria-expanded={showMatrix}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    showMatrix
                      ? 'border-[var(--vz-accent-border)] bg-[var(--vz-accent-bg)] text-[var(--vz-accent)]'
                      : 'border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] text-[var(--vz-ink-muted)] hover:text-[var(--vz-ink)]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>{showMatrix ? '收起题号矩阵' : '展开题号矩阵'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuizIndex((prev) => Math.max(0, prev - 1))}
                  disabled={quizIndex === 0}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] text-xs font-medium text-[var(--vz-ink)] hover:border-[var(--vz-border-strong)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>上一题</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setQuizIndex((prev) =>
                      Math.min(filteredQuestions.length - 1, prev + 1)
                    )
                  }
                  disabled={quizIndex >= filteredQuestions.length - 1}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] text-xs font-medium text-[var(--vz-ink)] hover:border-[var(--vz-border-strong)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                >
                  <span>下一题</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {showMatrix && (
              <div className="rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[var(--vz-ink-muted)]">
                  <span>点击题号快速跳转</span>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
                      已掌握
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block" />
                      需巩固/错题
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm border border-[var(--vz-border-strong)] bg-[var(--vz-surface)] inline-block" />
                      未作答
                    </span>
                  </div>
                </div>
                <div className="max-h-64 space-y-3 overflow-y-auto p-0.5">
                  {questionMatrixGroups.map((group) => (
                    <section
                      key={group.chapterSlug}
                      aria-label={`${group.chapterTitle}题号`}
                      className="rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)] p-2.5"
                    >
                      <div className="mb-2 flex items-center justify-between gap-3 px-1">
                        <h4 className="m-0 truncate text-[11px] font-semibold text-[var(--vz-ink)]">
                          {group.chapterTitle}
                        </h4>
                        <span className="shrink-0 font-mono text-[10px] text-[var(--vz-ink-subtle)]">
                          {group.items.length} 题
                        </span>
                      </div>
                      <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-12 md:grid-cols-16">
                        {group.items.map(({ question: q, index }) => {
                          const status = getQuestionStatus(q, progress);
                          const isCurrent = index === quizIndex;
                          let cellCls =
                            'border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink-muted)] hover:border-[var(--vz-border-strong)]';
                          if (status === 'mastered') {
                            cellCls =
                              'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700/70 dark:bg-emerald-950/60 dark:text-emerald-300';
                          } else if (status === 'needs-review') {
                            cellCls =
                              'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-700/70 dark:bg-rose-950/60 dark:text-rose-300';
                          }
                          return (
                            <button
                              key={q.id}
                              type="button"
                              onClick={() => setQuizIndex(index)}
                              aria-label={`第 ${index + 1} 题，${q.category}`}
                              className={`h-8 rounded-lg border font-mono text-[11px] font-semibold tabular-nums transition-all cursor-pointer ${cellCls} ${
                                isCurrent ? 'ring-2 ring-[var(--vz-accent)] ring-offset-1' : ''
                              }`}
                              title={`${index + 1}. ${q.category}`}
                            >
                              {index + 1}
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  ))}
                </div>
              </div>
            )}

            {filteredQuestions[quizIndex] &&
              renderQuestionCard(
                filteredQuestions[quizIndex],
                `#${String(quizIndex + 1).padStart(2, '0')}`
              )}
          </div>
        ) : mode === 'shuffle' ? (
          /* Mode 2: Shuffle / Mock Session Mode */
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1 rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] p-0.5">
                  {[
                    { val: 10, label: '10 题' },
                    { val: 20, label: '20 题' },
                    { val: 0, label: '全量乱序' },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setShuffleLimit(opt.val)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-colors cursor-pointer ${
                        shuffleLimit === opt.val
                          ? 'bg-[var(--vz-surface)] text-[var(--vz-ink)] font-semibold shadow-2xs'
                          : 'text-[var(--vz-ink-muted)] hover:text-[var(--vz-ink)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    startShuffleSession(filteredQuestions, shuffleLimit)
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] text-xs font-medium text-[var(--vz-ink)] hover:border-[var(--vz-border-strong)] cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5 text-[var(--vz-accent)]" />
                  <span>重新洗牌抽题</span>
                </button>
              </div>

              {shuffleSessionQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowShuffleSummary((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--vz-accent-border)] bg-[var(--vz-accent-bg)] text-xs font-semibold text-[var(--vz-accent)] cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {showShuffleSummary ? '返回继续作答' : '结束本轮并查看小结'}
                  </span>
                </button>
              )}
            </div>

            {showShuffleSummary ? (
              <div className="rounded-2xl border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] p-5 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--vz-ink)]">
                  <Sparkles className="w-4 h-4 text-[var(--vz-accent)]" />
                  <span>本轮随机自测小结</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)] p-3">
                    <div className="text-[11px] font-mono text-[var(--vz-ink-subtle)]">
                      抽题总数
                    </div>
                    <div className="text-base font-bold font-mono">
                      {shuffleStats.total} 题
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)] p-3">
                    <div className="text-[11px] font-mono text-[var(--vz-ink-subtle)]">
                      本轮已完成
                    </div>
                    <div className="text-base font-bold font-mono">
                      {shuffleStats.answeredCount} 题
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)] p-3">
                    <div className="text-[11px] font-mono text-[var(--vz-ink-subtle)]">
                      客观题正确率
                    </div>
                    <div className="text-base font-bold font-mono text-[var(--vz-accent)]">
                      {shuffleStats.objectiveAccuracy}%
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)] p-3">
                    <div className="text-[11px] font-mono text-[var(--vz-ink-subtle)]">
                      待巩固 / 错题
                    </div>
                    <div className="text-base font-bold font-mono text-amber-600 dark:text-amber-400">
                      {shuffleStats.needsReviewCount} 题
                    </div>
                  </div>
                </div>

                {weakChaptersInSession.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--vz-ink)]">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                      <span>本轮薄弱章节分布</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {weakChaptersInSession.map((ch) => (
                        <button
                          key={ch.slug}
                          type="button"
                          onClick={() => {
                            setFilters((prev) => ({
                              ...prev,
                              chapterSlug: ch.slug,
                              status: 'needs-review',
                            }));
                            setMode('quiz');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-xs font-medium text-amber-800 hover:opacity-85 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200 cursor-pointer"
                        >
                          <span>{ch.title}</span>
                          <span className="font-mono font-semibold">
                            {ch.count} 题
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      startShuffleSession(filteredQuestions, shuffleLimit)
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--vz-btn-primary-bg)] text-[var(--vz-btn-primary-fg)] hover:opacity-90 cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>开启新一轮抽题</span>
                  </button>
                  {shuffleStats.needsReviewCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        const wrongOnly = shuffleSessionQuestions.filter(
                          (q) => getQuestionStatus(q, progress) === 'needs-review'
                        );
                        setShuffleIds(wrongOnly.map((q) => q.id));
                        setShuffleIndex(0);
                        setShowShuffleSummary(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)] text-xs font-semibold text-[var(--vz-ink)] hover:border-[var(--vz-border-strong)] cursor-pointer"
                    >
                      <span>仅重刷本轮错题</span>
                    </button>
                  )}
                </div>
              </div>
            ) : shuffleSessionQuestions.length > 0 ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] tabular-nums">
                    抽题进度 {String(shuffleIndex + 1).padStart(2, '0')} /{' '}
                    {String(shuffleSessionQuestions.length).padStart(2, '0')}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setShuffleIndex((prev) => Math.max(0, prev - 1))
                      }
                      disabled={shuffleIndex === 0}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] text-xs font-medium text-[var(--vz-ink)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>上一题</span>
                    </button>
                    {shuffleIndex >= shuffleSessionQuestions.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => setShowShuffleSummary(true)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[var(--vz-btn-primary-bg)] text-[var(--vz-btn-primary-fg)] cursor-pointer"
                      >
                        <span>完成本轮查看小结</span>
                        <Sparkles className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setShuffleIndex((prev) =>
                            Math.min(
                              shuffleSessionQuestions.length - 1,
                              prev + 1
                            )
                          )
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] text-xs font-medium text-[var(--vz-ink)] cursor-pointer"
                      >
                        <span>下一题</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {shuffleSessionQuestions[shuffleIndex] &&
                  renderQuestionCard(
                    shuffleSessionQuestions[shuffleIndex],
                    `抽题 #${String(shuffleIndex + 1).padStart(2, '0')}`
                  )}
              </div>
            ) : null}
          </div>
        ) : (
          /* Mode 3: Review Browse Mode (Paginated) */
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="text-xs font-mono text-[var(--vz-ink-muted)]">
                第 {safeReviewPage} / {totalReviewPages} 页（每页最多 {REVIEW_PAGE_SIZE} 题，共{' '}
                {filteredQuestions.length} 题）
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleReviewPageAll}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] text-xs font-medium text-[var(--vz-ink-muted)] hover:text-[var(--vz-ink)] cursor-pointer"
                >
                  {allReviewPageExpanded ? (
                    <>
                      <ChevronsDownUp className="w-3.5 h-3.5" />
                      <span>本页全部收起</span>
                    </>
                  ) : (
                    <>
                      <ChevronsUpDown className="w-3.5 h-3.5" />
                      <span>本页全部展开</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {reviewPageItems.map((q, idx) => {
                const globalIndex =
                  (safeReviewPage - 1) * REVIEW_PAGE_SIZE + idx + 1;
                const indexLabel = `#${String(globalIndex).padStart(2, '0')}`;
                const isExpanded = Boolean(reviewExpandedMap[q.id]);
                const status = getQuestionStatus(q, progress);

                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)]/50 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setReviewExpandedMap((prev) => ({
                          ...prev,
                          [q.id]: !prev[q.id],
                        }))
                      }
                      aria-expanded={isExpanded}
                      className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--vz-surface-subtle)] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink)] shrink-0 tabular-nums">
                          {indexLabel}
                        </span>
                        <span className="font-mono text-[11px] px-1.5 py-0.5 rounded border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink-muted)] shrink-0 hidden sm:inline">
                          {q.chapterTitle}
                        </span>
                        <span className="font-mono text-[11px] px-1.5 py-0.5 rounded border border-[var(--vz-accent-border)] bg-[var(--vz-accent-bg)] text-[var(--vz-accent)] shrink-0">
                          {q.source}
                        </span>
                        <span className="text-[13px] font-medium text-[var(--vz-ink)] truncate">
                          {summarizeQuestionStem(q.question)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {status === 'mastered' && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        )}
                        {status === 'needs-review' && (
                          <BookmarkCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        )}
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-[var(--vz-ink-muted)]" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[var(--vz-ink-muted)]" />
                        )}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="px-3 pb-3 pt-1 border-t border-[var(--vz-border)] bg-[var(--vz-surface)]">
                        {renderQuestionCard(q, indexLabel)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {totalReviewPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewPage((p) => Math.max(1, p - 1))}
                  disabled={safeReviewPage <= 1}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] text-xs font-medium disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>上一页</span>
                </button>
                <span className="font-mono text-xs text-[var(--vz-ink-muted)] px-2 tabular-nums">
                  {safeReviewPage} / {totalReviewPages}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setReviewPage((p) => Math.min(totalReviewPages, p + 1))
                  }
                  disabled={safeReviewPage >= totalReviewPages}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] text-xs font-medium disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                >
                  <span>下一页</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizWorkbench;
