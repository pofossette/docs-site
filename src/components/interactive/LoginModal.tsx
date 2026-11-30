import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  LoaderCircle,
  LockKeyhole,
  LogIn,
  Mail,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ open, onClose }) => {
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<'github' | 'email' | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus();
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const handleGitHub = async () => {
    if (!supabase) return;
    setBusy('github');
    setError(null);
    setNotice(null);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: `${window.location.origin}${window.location.pathname}`,
        },
      });
      if (oauthError) throw new Error(oauthError.message);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'GitHub 登录失败，请重试');
      setBusy(null);
    }
  };

  const handleEmailSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!supabase) return;
    setBusy('email');
    setError(null);
    setNotice(null);
    try {
      if (mode === 'sign-in') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw new Error(signInError.message);
        setPassword('');
        onClose();
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}${window.location.pathname}`,
          },
        });
        if (signUpError) throw new Error(signUpError.message);
        setPassword('');
        if (data.session) {
          onClose();
        } else {
          setNotice('验证邮件已发送。确认邮箱后，再回来登录即可同步现有记录。');
        }
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '认证失败，请重试');
    } finally {
      setBusy(null);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quiz-login-title"
        className="vz-shell not-content max-h-[calc(100vh-2rem)] w-full max-w-md overflow-y-auto rounded-3xl border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink)] shadow-2xl shadow-slate-950/20"
      >
        <div className="relative border-b border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] px-6 pb-5 pt-6">
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="关闭登录窗口"
            className="absolute right-4 top-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--vz-ink-muted)] transition-colors hover:bg-[var(--vz-surface-muted)] hover:text-[var(--vz-ink)]"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--vz-accent-border)] bg-[var(--vz-accent-bg)] text-[var(--vz-accent)] shadow-sm">
            <Cloud className="h-5 w-5" />
          </div>
          <h2 id="quiz-login-title" className="m-0 text-xl font-bold tracking-tight">
            登录并同步答题进度
          </h2>
          <p className="mb-0 mt-2 text-sm leading-relaxed text-[var(--vz-ink-muted)]">
            在任何设备继续练习。当前浏览器中的旧记录会在首次登录时自动合并。
          </p>
        </div>

        <div className="space-y-5 p-6">
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => void handleGitHub()}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#24292f] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#1f2328] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy === 'github' ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            使用 GitHub 继续
          </button>

          <div className="flex items-center gap-3 text-[11px] text-[var(--vz-ink-subtle)]">
            <span className="h-px flex-1 bg-[var(--vz-border)]" />
            <span>或使用邮箱</span>
            <span className="h-px flex-1 bg-[var(--vz-border)]" />
          </div>

          <div className="grid grid-cols-2 rounded-xl bg-[var(--vz-surface-subtle)] p-1" role="tablist" aria-label="邮箱登录或注册">
            {(['sign-in', 'sign-up'] as const).map((value) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={mode === value}
                onClick={() => {
                  setMode(value);
                  setError(null);
                  setNotice(null);
                }}
                className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                  mode === value
                    ? 'bg-[var(--vz-surface)] text-[var(--vz-ink)] shadow-sm'
                    : 'text-[var(--vz-ink-muted)] hover:text-[var(--vz-ink)]'
                }`}
              >
                {value === 'sign-in' ? '邮箱登录' : '注册账号'}
              </button>
            ))}
          </div>

          <form className="space-y-3.5" onSubmit={(event) => void handleEmailSubmit(event)}>
            <label className="block space-y-1.5 text-xs font-medium text-[var(--vz-ink-muted)]">
              <span>邮箱地址</span>
              <span className="relative block">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--vz-ink-subtle)]" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] py-2.5 pl-10 pr-3 text-sm text-[var(--vz-ink)] outline-none transition-colors placeholder:text-[var(--vz-ink-subtle)] focus:border-[var(--vz-accent)] focus:ring-2 focus:ring-[var(--vz-accent-bg)]"
                />
              </span>
            </label>
            <label className="block space-y-1.5 text-xs font-medium text-[var(--vz-ink-muted)]">
              <span>密码</span>
              <span className="relative block">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--vz-ink-subtle)]" />
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="至少 6 位"
                  className="w-full rounded-xl border border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] py-2.5 pl-10 pr-3 text-sm text-[var(--vz-ink)] outline-none transition-colors placeholder:text-[var(--vz-ink-subtle)] focus:border-[var(--vz-accent)] focus:ring-2 focus:ring-[var(--vz-accent-bg)]"
                />
              </span>
            </label>

            {(error || notice) && (
              <div
                className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs leading-relaxed ${
                  error
                    ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
                    : 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                }`}
                role={error ? 'alert' : 'status'}
              >
                {error ? (
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                )}
                <span>{error ?? notice}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={busy !== null}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--vz-btn-primary-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--vz-btn-primary-fg)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy === 'email' && <LoaderCircle className="h-4 w-4 animate-spin" />}
              {mode === 'sign-in' ? '登录并同步' : '创建账号'}
            </button>
          </form>

          <p className="m-0 text-center text-[11px] leading-relaxed text-[var(--vz-ink-subtle)]">
            未登录也可以正常答题，进度始终先保存在当前浏览器。
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default LoginModal;
