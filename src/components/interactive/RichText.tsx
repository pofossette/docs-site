import React, { useMemo, useState, useCallback } from 'react';
import katex from 'katex';
import { Code2, Copy, Check } from 'lucide-react';
import {
  parseRichTextBlocks,
  tokenizeInlineRichText,
  type InlineRichToken,
  type RichTextBlock,
} from './quizState';

export interface CodeSnippetBlockProps {
  lang?: string;
  code: string;
  className?: string;
}

export const CodeSnippetBlock: React.FC<CodeSnippetBlockProps> = ({
  lang = '',
  code,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard access denied or unavailable
    }
  }, [code]);

  const displayLang = lang.trim() || 'text';

  return (
    <div
      className={`rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] overflow-hidden ${className}`}
    >
      <div className="flex items-center justify-between px-3.5 py-1.5 border-b border-[var(--vz-border)] bg-[var(--vz-surface-muted)]/60">
        <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--vz-ink-muted)]">
          <Code2 className="w-3.5 h-3.5 text-[var(--vz-accent)]" />
          <span>{displayLang}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono text-[var(--vz-ink-subtle)] hover:text-[var(--vz-ink)] hover:bg-[var(--vz-surface)] transition-colors cursor-pointer"
          title="复制代码"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span className="text-emerald-600 dark:text-emerald-400">已复制</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>复制</span>
            </>
          )}
        </button>
      </div>
      <pre className="m-0 bg-transparent p-3.5 overflow-x-auto font-mono text-[12.5px] leading-relaxed text-[var(--vz-ink)]">
        <code>{code}</code>
      </pre>
    </div>
  );
};

interface KatexNodeProps {
  tex: string;
  displayMode: boolean;
}

const KatexNode: React.FC<KatexNodeProps> = ({ tex, displayMode }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return tex;
    }
  }, [tex, displayMode]);

  if (displayMode) {
    return (
      <div
        className="my-2 overflow-x-auto py-1 text-center [&_.katex-display]:m-0"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className="inline-block align-baseline [&_.katex]:text-[0.96em]"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

function renderInlineTokens(
  tokens: InlineRichToken[],
  keyPrefix = 'tok'
): React.ReactNode {
  return tokens.map((tok, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (tok.type) {
      case 'text':
        return <React.Fragment key={key}>{tok.value}</React.Fragment>;
      case 'linebreak':
        return <br key={key} />;
      case 'code':
        return (
          <code
            key={key}
            className="mx-0.5 rounded-md border border-[var(--vz-border)] bg-[var(--vz-surface-muted)] px-1.5 py-0.5 font-mono text-[0.86em] font-medium text-[var(--vz-ink)]"
          >
            {tok.value}
          </code>
        );
      case 'math':
        return <KatexNode key={key} tex={tok.value} displayMode={tok.displayMode} />;
      case 'bold':
        return (
          <strong key={key} className="font-semibold text-[var(--vz-ink)]">
            {renderInlineTokens(tok.children, `${key}-b`)}
          </strong>
        );
      default:
        return null;
    }
  });
}

function renderBlock(block: RichTextBlock, idx: number): React.ReactNode {
  const key = `blk-${idx}`;
  switch (block.type) {
    case 'code':
      return <CodeSnippetBlock key={key} lang={block.lang} code={block.code} />;
    case 'math':
      return <KatexNode key={key} tex={block.tex} displayMode />;
    case 'hr':
      return (
        <hr
          key={key}
          className="my-2.5 border-0 border-t border-[var(--vz-border)]"
        />
      );
    case 'heading': {
      const sizeClass =
        block.level <= 2
          ? 'text-[15px] font-semibold'
          : 'text-[14px] font-semibold';
      return (
        <div
          key={key}
          className={`${sizeClass} tracking-tight text-[var(--vz-ink)] mt-1`}
        >
          {renderInlineTokens(tokenizeInlineRichText(block.text), key)}
        </div>
      );
    }
    case 'blockquote':
      return (
        <blockquote
          key={key}
          className="m-0 border-l-2 border-[var(--vz-border-strong)] pl-3.5 py-0.5 text-[var(--vz-ink-muted)] space-y-1"
        >
          {block.lines.map((line, lineIdx) => (
            <div key={`${key}-q-${lineIdx}`}>
              {renderInlineTokens(tokenizeInlineRichText(line), `${key}-q-${lineIdx}`)}
            </div>
          ))}
        </blockquote>
      );
    case 'table':
      return (
        <div
          key={key}
          className="overflow-x-auto rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)]"
        >
          <table className="w-full border-collapse text-left text-[12.5px]">
            <thead>
              <tr className="bg-[var(--vz-surface-subtle)] border-b border-[var(--vz-border)]">
                {block.headers.map((header, colIdx) => {
                  const align = block.alignments[colIdx];
                  const alignClass =
                    align === 'center'
                      ? 'text-center'
                      : align === 'right'
                      ? 'text-right'
                      : 'text-left';
                  return (
                    <th
                      key={`${key}-h-${colIdx}`}
                      className={`px-3 py-2 font-semibold text-[var(--vz-ink)] whitespace-nowrap ${alignClass}`}
                    >
                      {renderInlineTokens(
                        tokenizeInlineRichText(header),
                        `${key}-h-${colIdx}`
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIdx) => (
                <tr
                  key={`${key}-r-${rowIdx}`}
                  className="border-b border-[var(--vz-border)] last:border-b-0"
                >
                  {row.map((cell, colIdx) => {
                    const align = block.alignments[colIdx];
                    const alignClass =
                      align === 'center'
                        ? 'text-center'
                        : align === 'right'
                        ? 'text-right'
                        : 'text-left';
                    return (
                      <td
                        key={`${key}-r-${rowIdx}-c-${colIdx}`}
                        className={`px-3 py-2 text-[var(--vz-ink-muted)] align-top ${alignClass}`}
                      >
                        {renderInlineTokens(
                          tokenizeInlineRichText(cell),
                          `${key}-r-${rowIdx}-c-${colIdx}`
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'list': {
      const ListTag = block.ordered ? 'ol' : 'ul';
      const listStyle = block.ordered ? 'list-decimal' : 'list-disc';
      return (
        <ListTag
          key={key}
          className={`m-0 pl-5 space-y-1 ${listStyle} text-[var(--vz-ink)]`}
        >
          {block.items.map((item, itemIdx) => (
            <li key={`${key}-li-${itemIdx}`} className="leading-relaxed">
              {renderInlineTokens(
                tokenizeInlineRichText(item),
                `${key}-li-${itemIdx}`
              )}
            </li>
          ))}
        </ListTag>
      );
    }
    case 'paragraph':
      return (
        <p key={key} className="m-0 leading-relaxed">
          {renderInlineTokens(tokenizeInlineRichText(block.text), key)}
        </p>
      );
    default:
      return null;
  }
}

export interface RichTextProps {
  content: string;
  className?: string;
  inline?: boolean;
}

export const RichText: React.FC<RichTextProps> = ({
  content = '',
  className = '',
  inline = false,
}) => {
  const inlineTokens = useMemo(
    () => (inline ? tokenizeInlineRichText(content) : null),
    [content, inline]
  );

  const blocks = useMemo(
    () => (!inline ? parseRichTextBlocks(content) : null),
    [content, inline]
  );

  if (!content) return null;

  if (inline && inlineTokens) {
    return (
      <span className={`break-words ${className}`}>
        {renderInlineTokens(inlineTokens, 'inl')}
      </span>
    );
  }

  return (
    <div className={`space-y-2.5 break-words ${className}`}>
      {blocks?.map((block, idx) => renderBlock(block, idx))}
    </div>
  );
};

export default RichText;
