import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  HelpCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  AlertCircle,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  Check,
} from 'lucide-react';
import type { CodeBlockSpec, RelatedKnowledgeItem } from '../../types/quiz';
import { evaluateMultiChoice, normalizeSelection } from './quizState';
import { RichText, CodeSnippetBlock } from './RichText';

export interface QuizOptionObject {
  text: string;
  isCorrect?: boolean;
  explanation?: string;
}

export type QuizOption = string | QuizOptionObject;

export interface QuizCardStatusChange {
  selected: number[];
  submitted: boolean;
  isCorrect: boolean;
}

export interface QuizCardProps {
  id?: string;
  question: string;
  options: QuizOption[];
  answer?: number; // 0-indexed correct option (single-choice)
  answers?: number[]; // 0-indexed correct options (multi-choice)
  kind?: 'single' | 'multi';
  explanation?: string;
  title?: string;
  category?: string;
  source?: string;
  indexLabel?: string;
  codeBlock?: CodeBlockSpec;
  relatedKnowledge?: RelatedKnowledgeItem[];
  initialSelected?: number[];
  initialSubmitted?: boolean;
  onStatusChange?: (res: QuizCardStatusChange) => void;
}

export const QuizCard: React.FC<QuizCardProps> = ({
  id,
  question,
  options = [],
  answer,
  answers,
  kind = 'single',
  explanation = '',
  title,
  category,
  source,
  indexLabel,
  codeBlock,
  relatedKnowledge,
  initialSelected,
  initialSubmitted = false,
  onStatusChange,
}) => {
  const initialSelectedKey = normalizeSelection(initialSelected ?? []).join(',');
  const [selectedIndices, setSelectedIndices] = useState<number[]>(() =>
    normalizeSelection(initialSelected ?? [])
  );
  const [submitted, setSubmitted] = useState<boolean>(initialSubmitted);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [knowledgeOpen, setKnowledgeOpen] = useState(false);

  // Sync external persistence hydration or question switches
  useEffect(() => {
    const nextSelected = initialSelectedKey
      ? initialSelectedKey.split(',').map((s) => Number(s))
      : [];
    setSelectedIndices(nextSelected);
    setSubmitted(Boolean(initialSubmitted));
  }, [id, initialSelectedKey, initialSubmitted]);

  useEffect(() => {
    setHoveredIdx(null);
    setKnowledgeOpen(false);
  }, [id]);

  const isMulti = kind === 'multi';
  const displayCategory = category || title || '随堂思考自测';
  const subtitle = category && title && category !== title ? title : null;

  // Normalize options whether they are strings or { text, isCorrect, explanation } objects
  const normalizedOptions = useMemo(() => {
    const answerSet = new Set(
      isMulti
        ? answers ?? []
        : answer !== undefined
        ? [answer]
        : []
    );

    return options.map((opt, idx) => {
      if (typeof opt === 'string') {
        return {
          text: opt,
          isCorrect: answerSet.has(idx),
          explanation,
        };
      }
      return {
        text: opt.text || '',
        isCorrect:
          opt.isCorrect !== undefined ? opt.isCorrect : answerSet.has(idx),
        explanation: opt.explanation || explanation,
      };
    });
  }, [options, answer, answers, isMulti, explanation]);

  // Determine the correct option index / indices
  const correctAnswerIndices = useMemo(() => {
    if (isMulti) {
      if (answers && answers.length > 0) {
        return normalizeSelection(answers);
      }
      return normalizedOptions
        .map((o, idx) => (o.isCorrect ? idx : -1))
        .filter((idx) => idx >= 0);
    }
    if (answer !== undefined) return [answer];
    const found = normalizedOptions.findIndex((o) => o.isCorrect);
    return [found !== -1 ? found : 0];
  }, [isMulti, answers, answer, normalizedOptions]);

  const correctAnswerSet = useMemo(
    () => new Set(correctAnswerIndices),
    [correctAnswerIndices]
  );

  // Client-safe, reduced-motion-aware dynamic confetti launcher
  const fireFireworks = useCallback(async () => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    try {
      const confettiModule = await import('canvas-confetti');
      const confetti = confettiModule.default || confettiModule;
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.75 },
        disableForReducedMotion: true,
        colors: ['#0070f3', '#10b981', '#6366f1', '#f59e0b'],
      });
    } catch {
      // Ignore if canvas-confetti is unavailable
    }
  }, []);

  const handleClickOption = useCallback(
    (idx: number) => {
      if (submitted) return;

      if (!isMulti) {
        const nextSelected = [idx];
        const correct = idx === (correctAnswerIndices[0] ?? 0);
        setSelectedIndices(nextSelected);
        setSubmitted(true);
        setHoveredIdx(null);

        if (correct) {
          fireFireworks();
        }
        onStatusChange?.({
          selected: nextSelected,
          submitted: true,
          isCorrect: correct,
        });
        return;
      }

      // Multi-choice: toggle selection without submitting
      setSelectedIndices((prev) => {
        const exists = prev.includes(idx);
        const next = exists
          ? prev.filter((item) => item !== idx)
          : normalizeSelection([...prev, idx]);
        onStatusChange?.({
          selected: next,
          submitted: false,
          isCorrect: false,
        });
        return next;
      });
    },
    [submitted, isMulti, correctAnswerIndices, fireFireworks, onStatusChange]
  );

  const handleSubmitMulti = useCallback(() => {
    if (!isMulti || submitted || selectedIndices.length === 0) return;
    const correct = evaluateMultiChoice(selectedIndices, correctAnswerIndices);
    setSubmitted(true);
    setHoveredIdx(null);

    if (correct) {
      fireFireworks();
    }
    onStatusChange?.({
      selected: selectedIndices,
      submitted: true,
      isCorrect: correct,
    });
  }, [
    isMulti,
    submitted,
    selectedIndices,
    correctAnswerIndices,
    fireFireworks,
    onStatusChange,
  ]);

  const handleRetry = useCallback(() => {
    setSelectedIndices([]);
    setSubmitted(false);
    setHoveredIdx(null);
    onStatusChange?.({
      selected: [],
      submitted: false,
      isCorrect: false,
    });
  }, [onStatusChange]);

  const isCorrect = useMemo(() => {
    if (!submitted) return false;
    if (isMulti) {
      return evaluateMultiChoice(selectedIndices, correctAnswerIndices);
    }
    return selectedIndices.length === 1 && selectedIndices[0] === correctAnswerIndices[0];
  }, [submitted, isMulti, selectedIndices, correctAnswerIndices]);

  const currentExplanation = useMemo(() => {
    if (!isMulti && selectedIndices.length === 1) {
      return normalizedOptions[selectedIndices[0]]?.explanation || explanation;
    }
    return explanation;
  }, [isMulti, selectedIndices, normalizedOptions, explanation]);

  const multiAnswerLetters = useMemo(
    () => correctAnswerIndices.map((idx) => String.fromCharCode(65 + idx)).join('、'),
    [correctAnswerIndices]
  );

  const multiMissedCount = useMemo(() => {
    if (!isMulti || !submitted) return 0;
    return correctAnswerIndices.filter((idx) => !selectedIndices.includes(idx)).length;
  }, [isMulti, submitted, correctAnswerIndices, selectedIndices]);

  const multiWrongCount = useMemo(() => {
    if (!isMulti || !submitted) return 0;
    return selectedIndices.filter((idx) => !correctAnswerSet.has(idx)).length;
  }, [isMulti, submitted, selectedIndices, correctAnswerSet]);

  return (
    <div className="vz-shell not-content my-4 rounded-2xl border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink)] overflow-hidden transition-colors">
      {/* Header Bar */}
      <div className="vz-header px-5 py-3.5 bg-[var(--vz-surface-subtle)] border-b border-[var(--vz-border)] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <span className="w-6 h-6 rounded-md border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink-muted)] inline-flex items-center justify-center shrink-0">
            <HelpCircle className="w-3.5 h-3.5" />
          </span>
          {indexLabel && (
            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink)] tabular-nums">
              {indexLabel}
            </span>
          )}
          {source && (
            <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-md border border-[var(--vz-accent-border)] bg-[var(--vz-accent-bg)] text-[var(--vz-accent)]">
              {source}
            </span>
          )}
          <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-md border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink-muted)]">
            {displayCategory}
          </span>
          {subtitle && (
            <span className="text-xs font-medium text-[var(--vz-ink-subtle)] truncate">
              {subtitle}
            </span>
          )}
        </div>

        {/* Status Pill */}
        {submitted ? (
          isCorrect ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-mono font-medium bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60">
              <Sparkles className="w-3 h-3" />
              <span>+1 掌握</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-mono font-medium bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60">
              <XCircle className="w-3 h-3" />
              <span>{isMulti ? '未完全命中' : '再想想'}</span>
            </span>
          )
        ) : (
          <span className="text-[11px] font-mono text-[var(--vz-ink-subtle)]">
            {isMulti ? '多选自测（可选多项）' : '单选自测'}
          </span>
        )}
      </div>

      {/* Main Content */}
      <div className="p-5">
        {/* Question Body */}
        <div className="m-0 text-[15px] font-semibold text-[var(--vz-ink)] mb-4 leading-relaxed tracking-tight">
          <RichText content={question} />
        </div>

        {/* Optional Code Block */}
        {codeBlock?.code && (
          <div className="mb-4">
            <CodeSnippetBlock lang={codeBlock.lang} code={codeBlock.code} />
          </div>
        )}

        {/* Options List */}
        <div className="space-y-2.5" role="group" aria-label={displayCategory}>
          {normalizedOptions.map((opt, idx) => {
            const isSelected = selectedIndices.includes(idx);
            const isOptionCorrect = correctAnswerSet.has(idx);
            const isHovered = !submitted && hoveredIdx === idx;
            const letter = String.fromCharCode(65 + idx);

            let buttonStateClasses =
              'bg-[var(--vz-surface)] border-[var(--vz-border)] text-[var(--vz-ink)] hover:border-[var(--vz-accent-border)] hover:bg-[var(--vz-accent-bg)] cursor-pointer active:scale-[0.995]';

            if (!submitted && isMulti && isSelected) {
              buttonStateClasses =
                'bg-[var(--vz-accent-bg)] border-[var(--vz-accent-border)] text-[var(--vz-ink)] font-medium cursor-pointer';
            } else if (submitted) {
              if (isMulti) {
                if (isOptionCorrect && isSelected) {
                  buttonStateClasses =
                    'bg-emerald-50/80 border-emerald-300 text-emerald-950 font-medium dark:bg-emerald-950/40 dark:border-emerald-700/70 dark:text-emerald-100';
                } else if (!isOptionCorrect && isSelected) {
                  buttonStateClasses =
                    'bg-rose-50/80 border-rose-300 text-rose-950 dark:bg-rose-950/40 dark:border-rose-700/70 dark:text-rose-100';
                } else if (isOptionCorrect && !isSelected) {
                  buttonStateClasses =
                    'bg-amber-50/85 border-amber-300 text-amber-950 font-medium dark:bg-amber-950/35 dark:border-amber-700/70 dark:text-amber-100';
                } else {
                  buttonStateClasses =
                    'opacity-50 border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] text-[var(--vz-ink-muted)] cursor-not-allowed';
                }
              } else {
                if (isOptionCorrect) {
                  buttonStateClasses =
                    'bg-emerald-50/80 border-emerald-300 text-emerald-950 font-medium dark:bg-emerald-950/40 dark:border-emerald-700/70 dark:text-emerald-100';
                } else if (isSelected && !isOptionCorrect) {
                  buttonStateClasses =
                    'bg-rose-50/80 border-rose-300 text-rose-950 dark:bg-rose-950/40 dark:border-rose-700/70 dark:text-rose-100';
                } else {
                  buttonStateClasses =
                    'opacity-50 border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] text-[var(--vz-ink-muted)] cursor-not-allowed';
                }
              }
            }

            let keycapClasses =
              'vz-keycap bg-[var(--vz-surface-muted)] border-[var(--vz-border)] text-[var(--vz-ink-muted)]';

            if (!submitted && isMulti && isSelected) {
              keycapClasses =
                'bg-[var(--vz-accent)] border-[var(--vz-accent)] text-white';
            } else if (submitted) {
              if (isMulti) {
                if (isOptionCorrect && isSelected) {
                  keycapClasses =
                    'bg-emerald-600 border-emerald-600 text-white dark:bg-emerald-500 dark:border-emerald-500 dark:text-slate-950';
                } else if (!isOptionCorrect && isSelected) {
                  keycapClasses =
                    'bg-rose-600 border-rose-600 text-white dark:bg-rose-500 dark:border-rose-500 dark:text-slate-950';
                } else if (isOptionCorrect && !isSelected) {
                  keycapClasses =
                    'bg-amber-500 border-amber-500 text-slate-950 dark:bg-amber-400 dark:border-amber-400 dark:text-slate-950';
                } else {
                  keycapClasses =
                    'bg-[var(--vz-surface-muted)] border-[var(--vz-border)] text-[var(--vz-ink-subtle)]';
                }
              } else {
                if (isOptionCorrect) {
                  keycapClasses =
                    'bg-emerald-600 border-emerald-600 text-white dark:bg-emerald-500 dark:border-emerald-500 dark:text-slate-950';
                } else if (isSelected && !isOptionCorrect) {
                  keycapClasses =
                    'bg-rose-600 border-rose-600 text-white dark:bg-rose-500 dark:border-rose-500 dark:text-slate-950';
                } else {
                  keycapClasses =
                    'bg-[var(--vz-surface-muted)] border-[var(--vz-border)] text-[var(--vz-ink-subtle)]';
                }
              }
            } else if (isHovered) {
              keycapClasses =
                'bg-[var(--vz-accent)] border-[var(--vz-accent)] text-white';
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleClickOption(idx)}
                onMouseEnter={() => !submitted && setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
                disabled={submitted}
                aria-pressed={isSelected}
                className={`group w-full text-left px-3.5 py-3 rounded-xl border text-[13.5px] leading-relaxed transition-all flex items-center justify-between gap-3 ${buttonStateClasses}`}
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <span
                    className={`inline-flex items-center justify-center w-6 h-6 rounded-md border font-mono text-[11px] font-semibold shrink-0 mt-0.5 transition-colors ${keycapClasses}`}
                  >
                    {letter}
                  </span>
                  <div className="flex-1 min-w-0">
                    <RichText content={opt.text} inline />
                  </div>
                </div>

                {!submitted && isMulti && (
                  <span
                    className={`w-5 h-5 rounded-md border inline-flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-[var(--vz-accent)] border-[var(--vz-accent)] text-white'
                        : 'border-[var(--vz-border-strong)] bg-[var(--vz-surface-subtle)]'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                  </span>
                )}

                {submitted && isOptionCorrect && (!isMulti || isSelected) && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                )}
                {submitted && isMulti && isOptionCorrect && !isSelected && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-amber-700 dark:text-amber-300 shrink-0">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>漏选</span>
                  </span>
                )}
                {submitted && isSelected && !isOptionCorrect && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-rose-600 dark:text-rose-400 shrink-0">
                    <XCircle className="w-4 h-4" />
                    {isMulti && <span>误选</span>}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Multi-choice Submit Bar */}
        {isMulti && !submitted && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--vz-border)]">
            <span className="text-xs font-mono text-[var(--vz-ink-muted)]">
              {selectedIndices.length > 0
                ? `已选择 ${selectedIndices.length} 项：${selectedIndices
                    .map((idx) => String.fromCharCode(65 + idx))
                    .join('、')}`
                : '请点击选项进行复选（至少选择 1 项）'}
            </span>
            <button
              type="button"
              onClick={handleSubmitMulti}
              disabled={selectedIndices.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--vz-btn-primary-bg)] text-[var(--vz-btn-primary-fg)] hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>提交判分</span>
            </button>
          </div>
        )}

        {/* Optional Related Knowledge Drawer */}
        {relatedKnowledge && relatedKnowledge.length > 0 && (
          <div className="mt-4 rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] overflow-hidden">
            <button
              type="button"
              onClick={() => setKnowledgeOpen((prev) => !prev)}
              aria-expanded={knowledgeOpen}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left text-xs font-medium text-[var(--vz-ink-muted)] hover:text-[var(--vz-ink)] transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>关联知识点提示（{relatedKnowledge.length} 条）</span>
              </span>
              {knowledgeOpen ? (
                <ChevronUp className="w-4 h-4 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 shrink-0" />
              )}
            </button>
            {knowledgeOpen && (
              <div className="px-3.5 pb-3.5 pt-1 space-y-2.5 border-t border-[var(--vz-border)]">
                {relatedKnowledge.map((rk, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface)] p-3 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--vz-ink)]">
                        {rk.title}
                      </span>
                      {rk.linkHref && (
                        <a
                          href={rk.linkHref}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--vz-accent)] hover:underline"
                        >
                          <span>{rk.linkLabel || '查看对应精讲'}</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <div className="text-xs text-[var(--vz-ink-muted)]">
                      <RichText content={rk.summary} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Explanation Callout */}
        {submitted && (
          <div
            className={`mt-4 p-4 rounded-xl border transition-all ${
              isCorrect
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950 dark:bg-emerald-950/30 dark:border-emerald-800/60 dark:text-emerald-100'
                : 'bg-rose-50/70 border-rose-200 text-rose-950 dark:bg-rose-950/30 dark:border-rose-800/60 dark:text-rose-100'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold flex items-center gap-1.5">
                {isCorrect ? (
                  <>
                    <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="text-emerald-800 dark:text-emerald-300">
                      {isMulti ? '全部命中 · 要点解析' : '回答正确 · 要点解析'}
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    <span className="text-rose-800 dark:text-rose-300">
                      {isMulti
                        ? `未完全命中（漏选 ${multiMissedCount} 项，误选 ${multiWrongCount} 项 · 正确答案：${multiAnswerLetters}）`
                        : '暂未命中 · 思路解析'}
                    </span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink-muted)] hover:text-[var(--vz-ink)] hover:border-[var(--vz-border-strong)] active:scale-95 transition-all text-[11px] font-medium cursor-pointer"
                title="清空选项并重新作答"
              >
                <RotateCcw className="w-3 h-3" />
                <span>重新作答</span>
              </button>
            </div>

            {currentExplanation && (
              <div className="mt-2.5 text-[13px] text-[var(--vz-ink-muted)] leading-relaxed">
                <RichText content={currentExplanation} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizCard;
