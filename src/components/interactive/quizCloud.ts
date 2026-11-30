import type { CourseId, CourseProgressMap } from '../../types/quiz';
import { supabase } from '../../lib/supabase';
import { isValidProgressEntry } from './quizState';

interface QuizProgressRow {
  question_id: string;
  progress: unknown;
}

export function getLocalEntriesToUpload(
  local: CourseProgressMap,
  remote: CourseProgressMap
): CourseProgressMap {
  const entries: CourseProgressMap = {};
  for (const [questionId, entry] of Object.entries(local)) {
    const remoteEntry = remote[questionId];
    if (!remoteEntry || entry.updatedAt > remoteEntry.updatedAt) {
      entries[questionId] = entry;
    }
  }
  return entries;
}

export async function fetchCloudProgress(
  userId: string,
  course: CourseId
): Promise<CourseProgressMap> {
  if (!supabase) return {};
  const { data, error } = await supabase
    .from('quiz_progress')
    .select('question_id, progress')
    .eq('user_id', userId)
    .eq('course', course);
  if (error) throw new Error(error.message);

  const progress: CourseProgressMap = {};
  for (const row of (data ?? []) as QuizProgressRow[]) {
    if (isValidProgressEntry(row.progress)) {
      progress[row.question_id] = row.progress;
    }
  }
  return progress;
}

export async function uploadCloudProgress(
  userId: string,
  course: CourseId,
  progress: CourseProgressMap
): Promise<void> {
  if (!supabase) return;
  const rows = Object.entries(progress).map(([questionId, entry]) => ({
    user_id: userId,
    course,
    question_id: questionId,
    progress: entry,
    updated_at: new Date(entry.updatedAt).toISOString(),
  }));
  if (rows.length === 0) return;

  const { error } = await supabase
    .from('quiz_progress')
    .upsert(rows, { onConflict: 'user_id,course,question_id' });
  if (error) throw new Error(error.message);
}

export async function deleteCloudProgress(
  userId: string,
  course: CourseId
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('quiz_progress')
    .delete()
    .eq('user_id', userId)
    .eq('course', course);
  if (error) throw new Error(error.message);
}
