import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  CloudOff,
  LoaderCircle,
  LogIn,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import type { QuizProgressController } from './useQuizProgress';

interface QuizSyncPanelProps {
  controller: QuizProgressController;
}

export const QuizSyncPanel: React.FC<QuizSyncPanelProps> = ({ controller }) => {
  const [expanded, setExpanded] = useState(false);
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  if (!controller.configured) {
    return (
      <div className="inline-flex items-center gap-1.5 text-[11px] text-[var(--vz-ink-subtle)]">
        <CloudOff className="h-3.5 w-3.5" />
        <span>当前保存于此浏览器</span>
      </div>
    );
  }

  if (controller.user) {
    return (
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        <span className="inline-flex max-w-56 items-center gap-1.5 truncate text-[var(--vz-ink-muted)]">
          {controller.status === 'syncing' || controller.status === 'loading' ? (
            <LoaderCircle className="h-3.5 w-3.5 shrink-0 animate-spin text-[var(--vz-accent)]" />
          ) : controller.status === 'error' ? (
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-500" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
          )}
          <span className="truncate">{controller.user.email ?? '已登录'}</span>
        </span>
        <span className="text-[var(--vz-ink-subtle)]">
          {controller.status === 'synced'
            ? '云端已同步'
            : controller.status === 'error'
              ? '同步失败，数据仍保存在本地'
              : '正在同步'}
        </span>
        {controller.status === 'error' && (
          <button
            type="button"
            onClick={() => void controller.syncNow()}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--vz-border)] px-2 py-1 font-medium text-[var(--vz-ink-muted)] hover:text-[var(--vz-ink)]"
          >
            <RefreshCw className="h-3 w-3" />
            重试
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setAuthError(null);
            try {
              await controller.signOut();
            } catch (cause) {
              setAuthError(cause instanceof Error ? cause.message : '退出失败');
            } finally {
              setBusy(false);
            }
          }}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--vz-border)] px-2 py-1 font-medium text-[var(--vz-ink-muted)] hover:text-[var(--vz-ink)] disabled:opacity-50"
        >
          <LogOut className="h-3 w-3" />
          退出
        </button>
        {(controller.error || authError) && (
          <span className="w-full text-[10px] text-amber-600 dark:text-amber-400">
            {authError ?? controller.error}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="w-full space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--vz-ink-muted)]">
          <Cloud className="h-3.5 w-3.5 text-[var(--vz-accent)]" />
          {controller.status === 'loading' ? '正在检查登录状态' : '进度已保存在本地，登录后可跨设备同步'}
        </span>
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--vz-accent-border)] bg-[var(--vz-accent-bg)] px-2.5 py-1 text-[11px] font-semibold text-[var(--vz-accent)]"
        >
          <LogIn className="h-3 w-3" />
          {expanded ? '收起登录' : '登录并同步'}
        </button>
      </div>

      {expanded && (
        <form
          className="grid grid-cols-1 gap-2 rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface)] p-3 sm:grid-cols-[1fr_1fr_auto]"
          onSubmit={async (event) => {
            event.preventDefault();
            setBusy(true);
            setNotice(null);
            setAuthError(null);
            try {
              if (mode === 'sign-in') {
                await controller.signIn(email, password);
                setPassword('');
              } else {
                const needsConfirmation = await controller.signUp(email, password);
                setNotice(
                  needsConfirmation
                    ? '验证邮件已发送。完成邮件确认后，回到本页登录即可同步现有记录。'
                    : '注册成功，正在同步现有记录。'
                );
                setPassword('');
              }
            } catch (cause) {
              setAuthError(cause instanceof Error ? cause.message : '认证失败，请重试');
            } finally {
              setBusy(false);
            }
          }}
        >
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setNotice(null);
              setAuthError(null);
              try {
                await controller.signInWithGitHub();
              } catch (cause) {
                setAuthError(cause instanceof Error ? cause.message : 'GitHub 登录失败');
                setBusy(false);
              }
            }}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface)] px-3 py-2 text-xs font-semibold text-[var(--vz-ink)] hover:border-[var(--vz-border-strong)] disabled:opacity-50 sm:col-span-3"
          >
            {busy ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <LogIn className="h-4 w-4" />}
            使用 GitHub 登录
          </button>
          <div className="flex items-center gap-2 text-[10px] text-[var(--vz-ink-subtle)] sm:col-span-3">
            <span className="h-px flex-1 bg-[var(--vz-border)]" />
            <span>或使用邮箱</span>
            <span className="h-px flex-1 bg-[var(--vz-border)]" />
          </div>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="邮箱"
            aria-label="登录邮箱"
            className="min-w-0 rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] px-2.5 py-2 text-xs text-[var(--vz-ink)] outline-none focus:border-[var(--vz-accent)]"
          />
          <input
            type="password"
            required
            minLength={6}
            autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="密码（至少 6 位）"
            aria-label="登录密码"
            className="min-w-0 rounded-lg border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] px-2.5 py-2 text-xs text-[var(--vz-ink)] outline-none focus:border-[var(--vz-accent)]"
          />
          <button
            type="submit"
            disabled={busy}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[var(--vz-btn-primary-bg)] px-3 py-2 text-xs font-semibold text-[var(--vz-btn-primary-fg)] disabled:opacity-50"
          >
            {busy && <LoaderCircle className="h-3.5 w-3.5 animate-spin" />}
            {mode === 'sign-in' ? '登录' : '注册'}
          </button>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] sm:col-span-3">
            <button
              type="button"
              onClick={() => {
                setMode((value) => (value === 'sign-in' ? 'sign-up' : 'sign-in'));
                setNotice(null);
                setAuthError(null);
              }}
              className="cursor-pointer text-[var(--vz-accent)] hover:underline"
            >
              {mode === 'sign-in' ? '首次使用？注册账号' : '已有账号？返回登录'}
            </button>
            <span className="text-[var(--vz-ink-subtle)]">原有匿名记录会在首次登录时自动合并</span>
          </div>
          {(notice || authError || controller.error) && (
            <p
              className={`m-0 text-[11px] sm:col-span-3 ${
                authError || controller.error
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {authError ?? controller.error ?? notice}
            </p>
          )}
        </form>
      )}
    </div>
  );
};

export default QuizSyncPanel;
