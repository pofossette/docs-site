import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  LoaderCircle,
  LogIn,
  LogOut,
  Monitor,
  Moon,
  Sun,
  UserRound,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { LoginModal } from './LoginModal';

type ThemePreference = 'auto' | 'light' | 'dark';

const THEME_OPTIONS = [
  { value: 'auto', label: '跟随系统', icon: Monitor },
  { value: 'light', label: '浅色模式', icon: Sun },
  { value: 'dark', label: '深色模式', icon: Moon },
] as const;

export const AccountMenu: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<ThemePreference>('auto');
  const [avatarFailed, setAvatarFailed] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let active = true;
    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (sessionError) setError(sessionError.message);
      setUser(data.session?.user ?? null);
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      setLoading(false);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('starlight-theme');
      if (saved === 'light' || saved === 'dark') setTheme(saved);
    } catch {
      // Keep the system preference when storage is unavailable.
    }
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: light)');
    const applySystemTheme = () => {
      if (theme === 'auto') {
        document.documentElement.dataset.theme = media.matches ? 'light' : 'dark';
      }
    };
    applySystemTheme();
    media.addEventListener('change', applySystemTheme);
    return () => media.removeEventListener('change', applySystemTheme);
  }, [theme]);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const closeLogin = useCallback(() => setLoginOpen(false), []);

  const applyTheme = (next: ThemePreference) => {
    setTheme(next);
    const resolved = next === 'auto'
      ? window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark'
      : next;
    document.documentElement.dataset.theme = resolved;
    try {
      window.localStorage.setItem('starlight-theme', next === 'auto' ? '' : next);
    } catch {
      // The current page theme still updates when storage is unavailable.
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    setBusy(true);
    setError(null);
    try {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) throw new Error(signOutError.message);
      setMenuOpen(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '退出失败，请重试');
    } finally {
      setBusy(false);
    }
  };

  if (!supabase) return null;

  const avatarUrl = typeof user?.user_metadata.avatar_url === 'string'
    ? user.user_metadata.avatar_url
    : null;
  const displayName = user?.user_metadata.full_name
    ?? user?.user_metadata.user_name
    ?? user?.email
    ?? '未登录';
  const avatarKey = user?.id ?? 'anonymous';

  return (
    <>
      <div ref={rootRef} className="relative flex items-center">
        <button
          type="button"
          aria-label={user ? `打开 ${displayName} 的账号菜单` : '登录并同步答题进度'}
          aria-haspopup={user ? 'menu' : 'dialog'}
          aria-expanded={user ? menuOpen : loginOpen}
          onClick={() => {
            if (user) {
              setMenuOpen((value) => !value);
            } else {
              setMenuOpen(false);
              setLoginOpen(true);
            }
          }}
          className={`inline-flex cursor-pointer items-center gap-1 rounded-full border transition-all hover:border-[var(--vz-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--vz-accent-bg)] ${
            menuOpen
              ? 'border-[var(--vz-accent)] bg-[var(--vz-accent-bg)]'
              : 'border-[var(--vz-border)] bg-[var(--vz-surface)]'
          }`}
        >
          <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-[var(--vz-surface-muted)] text-[var(--vz-ink-muted)]">
            {loading ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : user && avatarUrl && !avatarFailed ? (
              <img
                key={avatarKey}
                src={avatarUrl}
                alt=""
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound className="h-4 w-4" />
            )}
          </span>
          <ChevronDown className={`mr-1 h-3 w-3 text-[var(--vz-ink-subtle)] transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
        </button>

        {menuOpen && (
          <div
            role="menu"
            aria-label="账号与外观设置"
            className="absolute right-0 top-[calc(100%+0.75rem)] z-[80] w-72 overflow-hidden rounded-2xl border border-[var(--vz-border)] bg-[var(--vz-surface)] text-[var(--vz-ink)] shadow-2xl shadow-slate-950/15"
          >
            <div className="border-b border-[var(--vz-border)] bg-[var(--vz-surface-subtle)] p-4">
              {user ? (
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--vz-surface-muted)]">
                    {avatarUrl && !avatarFailed ? (
                      <img src={avatarUrl} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                    ) : (
                      <UserRound className="h-5 w-5 text-[var(--vz-ink-muted)]" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{displayName}</div>
                    <div className="truncate text-[11px] text-[var(--vz-ink-muted)]">{user.email}</div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="text-sm font-semibold">保存每一次学习进度</div>
                  <p className="mb-3 mt-1 text-[11px] leading-relaxed text-[var(--vz-ink-muted)]">
                    登录后在不同设备间同步答题记录与草稿。
                  </p>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setLoginOpen(true);
                    }}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--vz-btn-primary-bg)] px-3 py-2 text-xs font-semibold text-[var(--vz-btn-primary-fg)]"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    登录并同步
                  </button>
                </>
              )}
            </div>

            {user && (
              <div className="flex items-center gap-2 border-b border-[var(--vz-border)] px-4 py-2.5 text-[11px] text-[var(--vz-ink-muted)]">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                <span>答题进度云同步已启用</span>
              </div>
            )}

            <div className="p-2">
              <div className="px-2 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--vz-ink-subtle)]">
                外观
              </div>
              {THEME_OPTIONS.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="menuitemradio"
                    aria-checked={theme === option.value}
                    onClick={() => applyTheme(option.value)}
                    className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                      theme === option.value
                        ? 'bg-[var(--vz-accent-bg)] font-semibold text-[var(--vz-accent)]'
                        : 'text-[var(--vz-ink-muted)] hover:bg-[var(--vz-surface-subtle)] hover:text-[var(--vz-ink)]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="flex-1">{option.label}</span>
                    {theme === option.value && <CheckCircle2 className="h-3.5 w-3.5" />}
                  </button>
                );
              })}
            </div>

            {user && (
              <div className="border-t border-[var(--vz-border)] p-2">
                <button
                  type="button"
                  role="menuitem"
                  disabled={busy}
                  onClick={() => void handleSignOut()}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs text-[var(--vz-ink-muted)] transition-colors hover:bg-[var(--vz-surface-subtle)] hover:text-rose-600 disabled:opacity-50"
                >
                  {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
                  退出登录
                </button>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2 border-t border-amber-200 bg-amber-50 px-4 py-2.5 text-[11px] text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>
        )}
      </div>
      <LoginModal open={loginOpen} onClose={closeLogin} />
    </>
  );
};

export default AccountMenu;
