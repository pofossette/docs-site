begin;
select plan(10);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'owner@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'other@example.com');

set local role anon;
select throws_ok(
  $$select * from public.quiz_progress$$,
  '42501'
);
select throws_ok(
  $$insert into public.quiz_progress (user_id, course, question_id, progress)
    values ('11111111-1111-1111-1111-111111111111', 'compiler', 'a', '{}')$$,
  '42501'
);

set local role authenticated;
set local request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
select lives_ok(
  $$insert into public.quiz_progress (user_id, course, question_id, progress)
    values ('11111111-1111-1111-1111-111111111111', 'compiler', 'a',
      '{"kind":"single","selected":[0],"submitted":true,"isCorrect":true,"updatedAt":1}')$$
);
select results_eq(
  $$select question_id from public.quiz_progress$$,
  array['a']
);
select throws_ok(
  $$insert into public.quiz_progress (user_id, course, question_id, progress)
    values ('22222222-2222-2222-2222-222222222222', 'compiler', 'stolen',
      '{"kind":"single","selected":[0],"submitted":true,"isCorrect":true,"updatedAt":1}')$$,
  '42501'
);
select is_empty(
  $$update public.quiz_progress set course = 'se-req'
    where user_id = '22222222-2222-2222-2222-222222222222' returning question_id$$
);

set local request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
select is_empty($$select * from public.quiz_progress$$);
select is_empty(
  $$update public.quiz_progress set course = 'se-req'
    where user_id = '11111111-1111-1111-1111-111111111111' returning question_id$$
);
select is_empty(
  $$delete from public.quiz_progress
    where user_id = '11111111-1111-1111-1111-111111111111' returning question_id$$
);

set local request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
select results_eq(
  $$delete from public.quiz_progress returning question_id$$,
  array['a']
);

select * from finish();
rollback;
