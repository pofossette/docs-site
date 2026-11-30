import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import type {
  CourseId,
  CourseProgressMap,
  OpenProgress,
} from '../../types/quiz';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import {
  deleteCloudProgress,
  fetchCloudProgress,
  getLocalEntriesToUpload,
  uploadCloudProgress,
} from './quizCloud';
import {
  clearCourseProgress,
  loadCourseProgress,
  mergeCourseProgress,
  migrateLegacyProgressToUser,
  saveCourseProgress,
  updateObjectiveProgressEntry,
  updateOpenProgressEntry,
} from './quizState';

export type QuizSyncStatus =
  | 'disabled'
  | 'anonymous'
  | 'loading'
  | 'syncing'
  | 'synced'
  | 'error';

export interface QuizProgressController {
  progress: CourseProgressMap;
  user: User | null;
  status: QuizSyncStatus;
  error: string | null;
  configured: boolean;
  updateObjective: (
    questionId: string,
    kind: 'single' | 'multi',
    result: { selected: number[]; submitted: boolean; isCorrect: boolean }
  ) => void;
  updateOpen: (questionId: string, next: OpenProgress) => void;
  resetProgress: () => Promise<boolean>;
  syncNow: (userId?: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGitHub: () => Promise<void>;
  signUp: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
}

export function useQuizProgress(course: CourseId): QuizProgressController {
  const [progress, setProgress] = useState<CourseProgressMap>({});
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<QuizSyncStatus>(
    isSupabaseConfigured ? 'loading' : 'disabled'
  );
  const [error, setError] = useState<string | null>(null);
  const userRef = useRef<User | null>(null);
  const progressRef = useRef<CourseProgressMap>({});
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  userRef.current = user;
  progressRef.current = progress;

  const syncNow = useCallback(
    async (requestedUserId?: string) => {
      const userId = requestedUserId ?? userRef.current?.id;
      if (!userId || !supabase) return;

      setStatus('syncing');
      setError(null);
      const migrated = migrateLegacyProgressToUser(course, userId);
      if (userRef.current?.id === userId) setProgress(migrated);

      try {
        const remote = await fetchCloudProgress(userId, course);
        if (userRef.current?.id !== userId) return;

        const latestLocal = loadCourseProgress(course, userId);
        const merged = mergeCourseProgress(remote, latestLocal);
        saveCourseProgress(course, merged, userId);
        setProgress(merged);

        const entriesToUpload = getLocalEntriesToUpload(latestLocal, remote);
        await uploadCloudProgress(userId, course, entriesToUpload);
        if (userRef.current?.id !== userId) return;
        setStatus('synced');
      } catch (cause) {
        if (userRef.current?.id !== userId) return;
        setStatus('error');
        setError(cause instanceof Error ? cause.message : '云端同步失败，请稍后重试');
      }
    },
    [course]
  );

  useEffect(() => {
    setProgress(loadCourseProgress(course));
    setUser(null);
    setError(null);
    if (!supabase) {
      setStatus('disabled');
      return;
    }

    let active = true;
    setStatus('loading');
    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (sessionError) {
        setStatus('error');
        setError(sessionError.message);
      }
      setUser(data.session?.user ?? null);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setUser(session?.user ?? null);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [course]);

  useEffect(() => {
    if (!user) {
      setProgress(loadCourseProgress(course));
      if (isSupabaseConfigured) setStatus('anonymous');
      return;
    }
    setProgress(loadCourseProgress(course, user.id));
    void syncNow(user.id);
  }, [course, user, syncNow]);

  useEffect(() => {
    const handleOnline = () => {
      if (userRef.current) void syncNow(userRef.current.id);
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [syncNow]);

  useEffect(() => {
    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, [course, user?.id]);

  const scheduleSync = useCallback(() => {
    if (!userRef.current) return;
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    const userId = userRef.current.id;
    syncTimerRef.current = setTimeout(() => {
      void syncNow(userId);
    }, 600);
  }, [syncNow]);

  const updateObjective = useCallback(
    (
      questionId: string,
      kind: 'single' | 'multi',
      result: { selected: number[]; submitted: boolean; isCorrect: boolean }
    ) => {
      const next = updateObjectiveProgressEntry(
        course,
        questionId,
        kind,
        result,
        progressRef.current,
        userRef.current?.id
      );
      progressRef.current = next;
      setProgress(next);
      scheduleSync();
    },
    [course, scheduleSync]
  );

  const updateOpen = useCallback(
    (questionId: string, nextOpen: OpenProgress) => {
      const next = updateOpenProgressEntry(
        course,
        questionId,
        nextOpen,
        progressRef.current,
        userRef.current?.id
      );
      progressRef.current = next;
      setProgress(next);
      scheduleSync();
    },
    [course, scheduleSync]
  );

  const resetProgress = useCallback(async () => {
    const userId = userRef.current?.id;
    try {
      if (userId) {
        setStatus('syncing');
        await deleteCloudProgress(userId, course);
      }
      clearCourseProgress(course, userId);
      setProgress({});
      setStatus(userId ? 'synced' : isSupabaseConfigured ? 'anonymous' : 'disabled');
      setError(null);
      return true;
    } catch (cause) {
      setStatus('error');
      setError(cause instanceof Error ? cause.message : '云端记录清空失败，请重试');
      return false;
    }
  }, [course]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error('云同步尚未配置');
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (signInError) throw new Error(signInError.message);
  }, []);

  const signInWithGitHub = useCallback(async () => {
    if (!supabase) throw new Error('云同步尚未配置');
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        redirectTo: `${window.location.origin}${window.location.pathname}`,
      },
    });
    if (oauthError) throw new Error(oauthError.message);
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error('云同步尚未配置');
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}${window.location.pathname}`,
      },
    });
    if (signUpError) throw new Error(signUpError.message);
    return !data.session;
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) throw new Error(signOutError.message);
  }, []);

  return {
    progress,
    user,
    status,
    error,
    configured: isSupabaseConfigured,
    updateObjective,
    updateOpen,
    resetProgress,
    syncNow,
    signIn,
    signInWithGitHub,
    signUp,
    signOut,
  };
}
