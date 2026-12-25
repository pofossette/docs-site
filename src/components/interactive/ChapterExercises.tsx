import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  Layers,
  CheckCircle2,
  BookmarkCheck,
  CircleDashed,
  ChevronsDownUp,
  ChevronsUpDown,
} from 'lucide-react';
import type { CourseId, OpenProgress, QuizQuestion } from '../../types/quiz';
import { getChapterQuestions } from '../../data/index';
import {
  computeCourseStats,
  getKindLabel,
  getQuestionStatus,
  summarizeQuestionStem,
} from './quizState';
import { QuizCard, type QuizCardStatusChange } from './QuizCard';
import { OpenQuizCard } from './OpenQuizCard';
import { useQuizProgress } from './useQuizProgress';

export interface ChapterExercisesProps {
  course: CourseId;
  chapterSlug: string;
  quizHubHref?: string;
  questionIds?: string[];
  title?: string;
}

type ChapterTab = 'all' | 'objective' | 'open';

export const ChapterExercises: React.FC<ChapterExercisesProps> = ({
  course,
  chapterSlug,
  quizHubHref,
  questionIds,
  title = '本章全量配套练习',
}) => {
  const chapterQuestions = useMemo(() => {
    const questions = getChapterQuestions(course, chapterSlug);
    if (!questionIds) return questions;
    const byId = new Map(questions.map((question) => [question.id, question]));
    return questionIds.flatMap((id) => {
      const question = byId.get(id);
      return question ? [question] : [];
    });
  }, [course, chapterSlug, questionIds]);

  const quizProgress = useQuizProgress(course);
  const { progress } = quizProgress;
  const [activeTab, setActiveTab] = useState<ChapterTab>('all');
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>(() =>
    chapterQuestions[0] ? { [chapterQuestions[0].id]: true } : {}
  );

  const resolvedHubHref = useMemo(() => {
    if (quizHubHref) return quizHubHref;
    const hubSlugs: Record<CourseId, string> = {
      compiler: '13-quiz-master',
      'se-req': '16-quiz-master',
      'ai-intro': '07-quiz-master',
    };
    const hubSlug = hubSlugs[course];
    return `/${course}/${hubSlug}/?chapter=${encodeURIComponent(chapterSlug)}`;
  }, [quizHubHref, course, chapterSlug]);

  const stats = useMemo(
    () => computeCourseStats(chapterQuestions, progress),
    [chapterQuestions, progress]
  );

  const filteredQuestions = useMemo(() => {
    if (activeTab === 'objective') {
      return chapterQuestions.filter((q) => q.kind === 'single' || q.kind === 'multi');
    }
    if (activeTab === 'open') {
      return chapterQuestions.filter((q) => q.kind === 'open');
    }
    return chapterQuestions;
  }, [chapterQuestions, activeTab]);

  // Ensure first item of newly selected tab is expanded if nothing in tab is expanded
  useEffect(() => {
    if (filteredQuestions.length === 0) return;
    setExpandedMap((prev) => {
      const hasAny = filteredQuestions.some((q) => prev[q.id]);
      if (hasAny) return prev;
      return { ...prev, [filteredQuestions[0].id]: true };
    });
  }, [filteredQuestions]);

  const allExpanded = useMemo(
    () =>
      filteredQuestions.length > 0 &&
      filteredQuestions.every((q) => Boolean(expandedMap[q.id])),
    [filteredQuestions, expandedMap]
  );

  const toggleExpandOne = useCallback((id: string) => {
    setExpandedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const toggleExpandAll = useCallback(() => {
    setExpandedMap((prev) => {
      const next = { ...prev };
      const target = !allExpanded;
      for (const q of filteredQuestions) {
        next[q.id] = target;
      }
      return next;
    });
  }, [allExpanded, filteredQuestions]);

  const handleObjectiveChange = useCallback(
    (q: QuizQuestion, res: QuizCardStatusChange) => {
      if (q.kind === 'open') return;
      quizProgress.updateObjective(q.id, q.kind, res);
    },
    [quizProgress.updateObjective]
  );

  const handleOpenChange = useCallback(
    (q: QuizQuestion, nextOpen: OpenProgress) => {
      quizProgress.updateOpen(q.id, nextOpen);
    },
    [quizProgress.updateOpen]
  );

  if (chapterQuestions.length === 0) {
    return (
      <div className="vz-shell not-content my-6 rounded-2xl border border-dashed border-[var(--vz-border-strong)] bg-[var(--vz-surface-subtle)] p-6 text-center space-y-2.5">
        <div className="text-sm font-semibold text-[var(--vz-ink)]">
          本章节配套题库加载中或暂无题目
        </div>
        <a
          href={resolvedHubHref}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[var(--vz-accent-border)] bg-[var(--vz-accent-bg)] text-xs font-medium text-[var(--vz-accent)] hover:opacity-85 transition-opacity"
        >
          <span>前往全课程汇总答题中心</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  const completionPct =
    stats.total > 0 ? Math.round((stats.masteredCount / stats.total) * 100) : 0;

  return (
    <section
      className="vz-shell not-content my-6 rounded-2xl border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink)] overflow-hidden"
      aria-label={title}
    >
      {/* Chapter Summary Header */}
      <div className="vz-header px-5 py-4 bg-[var(--vz-surface-subtle)] border-b border-[var(--vz-border)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-7 h-7 rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface)] flex items-center justify-center text-[var(--vz-ink-muted)] shrink-0">
              <Layers className="w-4 h-4" />
            </span>
            <div>
              <div className="text-sm font-semibold text-[var(--vz-ink)] tracking-tight">
                {title}（{stats.total} 题）
              </div>
              <div className="text-xs font-mono text-[var(--vz-ink-muted)]">
                客观自测 {stats.objectiveTotal} · 开放思考与大题 {stats.openTotal} · 已掌握{' '}
                {stats.masteredCount}/{stats.total}（{completionPct}%）
              </div>
            </div>
          </div>

          <a
            href={resolvedHubHref}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[var(--vz-accent-border)] bg-[var(--vz-accent-bg)] text-xs font-semibold text-[var(--vz-accent)] hover:opacity-85 transition-opacity shrink-0"
          >
            <span>进入汇总中心专练本章</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Hairline Progress Bar */}
        <div className="w-full h-1.5 rounded-full bg-[var(--vz-surface-muted)] overflow-hidden">
          <div
            className="h-full bg-[var(--vz-accent)] transition-all duration-300"
            style={{ width: `${completionPct}%` }}
          />
        </div>

        {/* Tabs + Expand All */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <div
            className="inline-flex items-center gap-1 rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)] p-1"
            role="tablist"
            aria-label="章节题型筛选"
          >
            {(
              [
                { id: 'all', label: `全部 (${stats.total})` },
                { id: 'objective', label: `客观自测 (${stats.objectiveTotal})` },
                { id: 'open', label: `开放思考与大题 (${stats.openTotal})` },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--vz-btn-primary-bg)] text-[var(--vz-btn-primary-fg)]'
                      : 'text-[var(--vz-ink-muted)] hover:text-[var(--vz-ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={toggleExpandAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface)] text-xs font-medium text-[var(--vz-ink-muted)] hover:text-[var(--vz-ink)] hover:border-[var(--vz-border-strong)] transition-colors cursor-pointer"
          >
            {allExpanded ? (
              <>
                <ChevronsDownUp className="w-3.5 h-3.5" />
                <span>全部收起</span>
              </>
            ) : (
              <>
                <ChevronsUpDown className="w-3.5 h-3.5" />
                <span>全部展开</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Card List */}
      <div className="p-4 sm:p-5 space-y-3 bg-[var(--vz-surface)]">
        {filteredQuestions.length === 0 ? (
          <div className="py-8 text-center text-xs text-[var(--vz-ink-subtle)]">
            当前分类下暂无题目
          </div>
        ) : (
          filteredQuestions.map((q, idx) => {
            const isExpanded = Boolean(expandedMap[q.id]);
            const status = getQuestionStatus(q, progress);
            const indexLabel = `#${String(idx + 1).padStart(2, '0')}`;
            const p = progress[q.id];

            return (
              <div
                key={q.id}
                className="rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)]/50 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleExpandOne(q.id)}
                  aria-expanded={isExpanded}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--vz-surface-subtle)] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink)] shrink-0 tabular-nums">
                      {indexLabel}
                    </span>
                    <span className="font-mono text-[11px] px-1.5 py-0.5 rounded border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink-muted)] shrink-0">
                      {getKindLabel(q.kind)}
                    </span>
                    <span className="font-mono text-[11px] px-1.5 py-0.5 rounded border border-[var(--vz-accent-border)] bg-[var(--vz-accent-bg)] text-[var(--vz-accent)] shrink-0 hidden sm:inline-block">
                      {q.source}
                    </span>
                    <span className="text-[13px] font-medium text-[var(--vz-ink)] truncate">
                      {summarizeQuestionStem(q.question)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {status === 'mastered' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">已掌握</span>
                      </span>
                    ) : status === 'needs-review' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-600 dark:text-amber-400">
                        <BookmarkCheck className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">需巩固</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[var(--vz-ink-subtle)]">
                        <CircleDashed className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">未作答</span>
                      </span>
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
                    {q.kind === 'open' ? (
                      <OpenQuizCard
                        key={q.id}
                        question={q}
                        indexLabel={indexLabel}
                        progress={p && p.kind === 'open' ? p : undefined}
                        onProgressChange={(next) => handleOpenChange(q, next)}
                      />
                    ) : (
                      <QuizCard
                        key={q.id}
                        id={q.id}
                        kind={q.kind}
                        question={q.question}
                        options={q.options}
                        answer={q.kind === 'single' ? q.answer : undefined}
                        answers={q.kind === 'multi' ? q.answers : undefined}
                        explanation={q.explanation}
                        category={q.category}
                        source={q.source}
                        indexLabel={indexLabel}
                        codeBlock={q.codeBlock}
                        relatedKnowledge={q.relatedKnowledge}
                        initialSelected={p && p.kind !== 'open' ? p.selected : undefined}
                        initialSubmitted={p && p.kind !== 'open' ? p.submitted : false}
                        onStatusChange={(res) => handleObjectiveChange(q, res)}
                      />
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};

export default ChapterExercises;
