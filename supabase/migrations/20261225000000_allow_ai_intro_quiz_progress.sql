alter table public.quiz_progress
  drop constraint if exists quiz_progress_course_check;

alter table public.quiz_progress
  add constraint quiz_progress_course_check
  check (course in ('compiler', 'se-req', 'ai-intro'));
