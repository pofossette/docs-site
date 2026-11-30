import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  BookOpen,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  Eye,
  EyeOff,
  CheckCircle2,
  BookmarkCheck,
  Sparkles,
  ListChecks,
  Compass,
} from 'lucide-react';
import type { OpenMasteryStatus, OpenProgress, OpenQuestion } from '../../types/quiz';
import { RichText, CodeSnippetBlock } from './RichText';

export interface OpenQuizCardProps {
  question: OpenQuestion;
  indexLabel?: string;
  progress?: OpenProgress;
  onProgressChange?: (next: OpenProgress) => void;
}

export const OpenQuizCard: React.FC<OpenQuizCardProps> = ({
  question,
  indexLabel,
  progress,
  onProgressChange,
}) => {
  const [draft, setDraft] = useState<string>(() => progress?.draft ?? '');
  const [status, setStatus] = useState<OpenMasteryStatus>(
    () => progress?.status ?? 'unstarted'
  );
  const [knowledgeOpen, setKnowledgeOpen] = useState(false);
  const [answerOpen, setAnswerOpen] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestDraftRef = useRef(draft);
  const latestStatusRef = useRef(status);
  latestDraftRef.current = draft;
  latestStatusRef.current = status;

  // Sync when hydration completes or question prop switches
  useEffect(() => {
    setDraft(progress?.draft ?? '');
    setStatus(progress?.status ?? 'unstarted');
  }, [question.id, progress?.draft, progress?.status]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const emitChange = useCallback(
    (nextDraft: string, nextStatus: OpenMasteryStatus) => {
      onProgressChange?.({
        kind: 'open',
        draft: nextDraft,
        status: nextStatus,
        updatedAt: Date.now(),
      });
    },
    [onProgressChange]
  );

  const handleDraftChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const nextVal = e.target.value;
      setDraft(nextVal);
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
      debounceRef.current = setTimeout(() => {
        emitChange(nextVal, latestStatusRef.current);
      }, 250);
    },
    [emitChange]
  );

  const handleDraftBlur = useCallback(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
      emitChange(latestDraftRef.current, latestStatusRef.current);
    }
  }, [emitChange]);

  const handleSetStatus = useCallback(
    (target: 'needs-review' | 'mastered') => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
      const nextStatus: OpenMasteryStatus =
        latestStatusRef.current === target ? 'unstarted' : target;
      setStatus(nextStatus);
      emitChange(latestDraftRef.current, nextStatus);
    },
    [emitChange]
  );

  return (
    <div className="vz-shell not-content my-4 rounded-2xl border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink)] overflow-hidden transition-colors">
      {/* Stage 1 Header */}
      <div className="vz-header px-5 py-3.5 bg-[var(--vz-surface-subtle)] border-b border-[var(--vz-border)] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <span className="w-6 h-6 rounded-md border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink-muted)] inline-flex items-center justify-center shrink-0">
            <BookOpen className="w-3.5 h-3.5" />
          </span>
          {indexLabel && (
            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink)] tabular-nums">
              {indexLabel}
            </span>
          )}
          <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-md border border-[var(--vz-accent-border)] bg-[var(--vz-accent-bg)] text-[var(--vz-accent)]">
            {question.source}
          </span>
          <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-md border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink-muted)]">
            {question.category}
          </span>
        </div>

        {/* Mastery Status Pill */}
        {status === 'mastered' ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-mono font-medium bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60">
            <Sparkles className="w-3 h-3" />
            <span>已掌握</span>
          </span>
        ) : status === 'needs-review' ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-mono font-medium bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60">
            <BookmarkCheck className="w-3 h-3" />
            <span>需要巩固</span>
          </span>
        ) : (
          <span className="text-[11px] font-mono text-[var(--vz-ink-subtle)]">
            开放思考 / 综合大题
          </span>
        )}
      </div>

      {/* Main Body */}
      <div className="p-5 space-y-4">
        {/* Stage 1: Question Stem & Optional Code Block */}
        <div className="space-y-3">
          <div className="text-[15px] font-semibold text-[var(--vz-ink)] leading-relaxed tracking-tight">
            <RichText content={question.question} />
          </div>
          {question.codeBlock?.code && (
            <CodeSnippetBlock
              lang={question.codeBlock.lang}
              code={question.codeBlock.code}
            />
          )}
        </div>

        {/* Stage 2: Related Knowledge & Reference Material Drawer */}
        <div className="rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] overflow-hidden">
          <button
            type="button"
            onClick={() => setKnowledgeOpen((prev) => !prev)}
            aria-expanded={knowledgeOpen}
            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--vz-surface-muted)]/60 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="text-xs font-medium text-[var(--vz-ink)]">
                关联参考材料与前置知识（忘记概念？先看这里找回思路）
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink-muted)] shrink-0">
                {question.relatedKnowledge.length} 条
              </span>
            </div>
            {knowledgeOpen ? (
              <ChevronUp className="w-4 h-4 text-[var(--vz-ink-muted)] shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[var(--vz-ink-muted)] shrink-0" />
            )}
          </button>

          {knowledgeOpen && (
            <div className="px-4 pb-4 pt-2 space-y-2.5 border-t border-[var(--vz-border)]">
              {question.relatedKnowledge.map((rk, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)] p-3.5 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-[var(--vz-ink)]">
                      {rk.title}
                    </span>
                    {rk.linkHref && (
                      <a
                        href={rk.linkHref}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[var(--vz-accent-border)] bg-[var(--vz-accent-bg)] text-[11px] font-medium text-[var(--vz-accent)] hover:opacity-85 transition-opacity"
                      >
                        <span>{rk.linkLabel || '前往对应精讲'}</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <div className="text-[12.5px] text-[var(--vz-ink-muted)] leading-relaxed">
                    <RichText content={rk.summary} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stage 3: Scratchpad + Reference Thinking Guide & Answer + Self-Assessment */}
        <div className="space-y-3 pt-1">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={`draft-${question.id}`}
                className="text-xs font-medium text-[var(--vz-ink-muted)]"
              >
                个人思考草稿（自动保存，登录后同步）
              </label>
              {draft.trim().length > 0 && (
                <span className="text-[11px] font-mono text-[var(--vz-ink-subtle)]">
                  已录入 {draft.trim().length} 字
                </span>
              )}
            </div>
            <textarea
              id={`draft-${question.id}`}
              value={draft}
              onChange={handleDraftChange}
              onBlur={handleDraftBlur}
              rows={3}
              placeholder="先写下你的解题切入点、核心公式或结构要点，再点击下方按钮对照参考思路与标准答案..."
              className="w-full rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] px-3.5 py-2.5 text-[13px] text-[var(--vz-ink)] placeholder:text-[var(--vz-ink-subtle)] leading-relaxed focus:outline-none focus:border-[var(--vz-accent)] focus:ring-2 focus:ring-[var(--vz-accent-bg)] transition-all resize-y"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setAnswerOpen((prev) => !prev)}
              aria-expanded={answerOpen}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--vz-btn-primary-bg)] text-[var(--vz-btn-primary-fg)] hover:opacity-90 active:scale-95 transition-all cursor-pointer"
            >
              {answerOpen ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>收起参考思路与标准答案</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>查看参考思路与标准答案</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-mono text-[var(--vz-ink-subtle)]">
                自评掌握度：
              </span>
              <button
                type="button"
                onClick={() => handleSetStatus('needs-review')}
                aria-pressed={status === 'needs-review'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer active:scale-95 ${
                  status === 'needs-review'
                    ? 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-950/60 dark:border-amber-700/80 dark:text-amber-200'
                    : 'bg-[var(--vz-surface)] border-[var(--vz-border)] text-[var(--vz-ink-muted)] hover:text-[var(--vz-ink)] hover:border-[var(--vz-border-strong)]'
                }`}
              >
                <BookmarkCheck className="w-3.5 h-3.5" />
                <span>需要巩固</span>
              </button>
              <button
                type="button"
                onClick={() => handleSetStatus('mastered')}
                aria-pressed={status === 'mastered'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer active:scale-95 ${
                  status === 'mastered'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/60 dark:border-emerald-700/80 dark:text-emerald-200'
                    : 'bg-[var(--vz-surface)] border-[var(--vz-border)] text-[var(--vz-ink-muted)] hover:text-[var(--vz-ink)] hover:border-[var(--vz-border-strong)]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>已掌握</span>
              </button>
            </div>
          </div>

          {answerOpen && (
            <div className="mt-3 rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] p-4 space-y-4">
              {/* (a) Thinking Guide */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--vz-ink)]">
                  <Compass className="w-3.5 h-3.5 text-[var(--vz-accent)]" />
                  <span>分步参考思路</span>
                </div>
                <ol className="m-0 pl-0 list-none space-y-2">
                  {question.thinkingGuide.map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-[13px] text-[var(--vz-ink-muted)] leading-relaxed"
                    >
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-md border border-[var(--vz-accent-border)] bg-[var(--vz-accent-bg)] text-[var(--vz-accent)] font-mono text-[11px] font-semibold shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <RichText content={step} inline />
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {/* (b) Reference Answer */}
              <div className="space-y-2 pt-3 border-t border-[var(--vz-border)]">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--vz-ink)]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>完整标准答案</span>
                </div>
                <div className="rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)] p-3.5 text-[13.5px] text-[var(--vz-ink)]">
                  <RichText content={question.referenceAnswer} />
                </div>
              </div>

              {/* (c) Key Points */}
              {question.keyPoints && question.keyPoints.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-[var(--vz-border)]">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--vz-ink)]">
                    <ListChecks className="w-3.5 h-3.5 text-amber-500" />
                    <span>核心踩分点</span>
                  </div>
                  <ul className="m-0 pl-0 list-none grid gap-1.5 sm:grid-cols-2">
                    {question.keyPoints.map((kp, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface)] px-3 py-2 text-xs text-[var(--vz-ink-muted)]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <RichText content={kp} inline />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OpenQuizCard;
