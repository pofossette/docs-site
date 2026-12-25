import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const siteRoot = resolve(__dirname, '..');
const require = createRequire(resolve(siteRoot, 'package.json'));
const katex = require('katex');

const FORBIDDEN_SENSITIVE_TERMS = [
  '重庆大学',
  '胡健',
  '何冬杰',
  '熊锋',
  '范嘉熠',
  '谢今',
  '谢 今',
  'xiejin',
  '信息技术科研楼',
  '20241296',
  '归档-2026',
  '虎书-RISCV',
  `/${'Users'}/`,
  `/${'home'}/`,
  `${'file'}:///`,
];

function stripCodeSpans(text) {
  return text.replace(/```[\s\S]*?```/g, '').replace(/`+[^`\n]*`+/g, '');
}

function extractMathExpressions(text) {
  const cleaned = stripCodeSpans(text);
  const exprs = [];
  let i = 0;
  while (i < cleaned.length) {
    if (cleaned[i] === '\\' && cleaned[i + 1] === '$') {
      i += 2;
      continue;
    }
    if (cleaned[i] === '$') {
      if (cleaned[i + 1] === '$') {
        const end = cleaned.indexOf('$$', i + 2);
        assert.notEqual(end, -1, `Unclosed display math $$ in: ${cleaned.slice(i, i + 80)}`);
        exprs.push({ displayMode: true, tex: cleaned.slice(i + 2, end).trim() });
        i = end + 2;
        continue;
      }
      // Single $ delimiter (skip currency like $50 where followed by digit without closing $)
      let j = i + 1;
      let foundClose = -1;
      while (j < cleaned.length) {
        if (cleaned[j] === '\\' && cleaned[j + 1] === '$') {
          j += 2;
          continue;
        }
        if (cleaned[j] === '\n') break;
        if (cleaned[j] === '$') {
          foundClose = j;
          break;
        }
        j++;
      }
      if (foundClose !== -1) {
        const inner = cleaned.slice(i + 1, foundClose);
        // Only treat as math if non-empty and not pure number currency pair
        if (inner.length > 0) {
          exprs.push({ displayMode: false, tex: inner });
        }
        i = foundClose + 1;
        continue;
      }
    }
    i++;
  }
  return exprs;
}

function assertValidKatex(text, contextLabel) {
  if (!text) return;
  const exprs = extractMathExpressions(text);
  for (const { displayMode, tex } of exprs) {
    // ThrowOnError: true catches malformed LaTeX syntax in tests
    katex.renderToString(tex, {
      displayMode,
      throwOnError: true,
      strict: false,
    });
  }
}

function routeExistsInDocs(course, linkHref) {
  if (!linkHref) return true;
  const prefix = `/${course}/`;
  assert.ok(
    linkHref.startsWith(prefix),
    `Expected linkHref "${linkHref}" to start with "${prefix}"`
  );
  let rel = linkHref.slice(prefix.length).replace(/#.*$/, '');
  if (rel.endsWith('/')) rel = rel.slice(0, -1);
  if (!rel) {
    return existsSync(resolve(siteRoot, 'src/content/docs', course, 'index.mdx'));
  }
  return (
    existsSync(resolve(siteRoot, 'src/content/docs', course, `${rel}.mdx`)) ||
    existsSync(resolve(siteRoot, 'src/content/docs', course, `${rel}.md`))
  );
}

async function loadCourseDatasets() {
  const { COURSES } = await import(resolve(siteRoot, 'courses.mjs'));
  const dataMod = await import(resolve(siteRoot, 'src/data/index.ts'));
  return { COURSES, dataMod };
}

test('quiz datasets pass structural, link, KaTeX, coverage, and sanitization checks', async () => {
  const compilerDataPath = resolve(siteRoot, 'src/data/compilerQuestions.ts');
  const seReqDataPath = resolve(siteRoot, 'src/data/seReqQuestions.ts');
  const aiIntroDataPath = resolve(siteRoot, 'src/data/aiIntroQuestions.ts');

  if (!existsSync(compilerDataPath) || !existsSync(seReqDataPath) || !existsSync(aiIntroDataPath)) {
    assert.fail(
      'Data files compilerQuestions.ts, seReqQuestions.ts and aiIntroQuestions.ts must exist.'
    );
  }

  const { COURSES, dataMod } = await loadCourseDatasets();
  const compilerQs = dataMod.getCourseQuestions('compiler');
  const seReqQs = dataMod.getCourseQuestions('se-req');
  const aiIntroQs = dataMod.getCourseQuestions('ai-intro');
  assert.ok(
    compilerQs.length > 0 && seReqQs.length > 0 && aiIntroQs.length > 0,
    'src/data/index.ts must wire compilerQuestions, seReqQuestions and aiIntroQuestions'
  );

  // Check raw files for forbidden terms
  const rawDataFiles = [
    compilerDataPath,
    resolve(siteRoot, 'src/data/compilerQuestionsPart1.ts'),
    resolve(siteRoot, 'src/data/compilerQuestionsPart2.ts'),
    resolve(siteRoot, 'src/data/compilerQuestionsPart3.ts'),
    resolve(siteRoot, 'src/data/compilerExamFocusQuestions.ts'),
    seReqDataPath,
    aiIntroDataPath,
  ];
  for (const filePath of rawDataFiles) {
    const raw = readFileSync(filePath, 'utf8');
    for (const term of FORBIDDEN_SENSITIVE_TERMS) {
      assert.equal(
        raw.includes(term),
        false,
        `Forbidden term "${term}" found in ${filePath}`
      );
    }
  }

  const validateBank = (course, questions, expectedSlugs) => {
    const ids = new Set();
    const byChapter = new Map(expectedSlugs.map((s) => [s, []]));

    for (const q of questions) {
      assert.ok(q.id && typeof q.id === 'string', 'Missing question id');
      assert.equal(ids.has(q.id), false, `Duplicate question id: ${q.id}`);
      ids.add(q.id);

      assert.equal(q.course, course, `Wrong course on ${q.id}`);
      assert.ok(
        expectedSlugs.includes(q.chapterSlug),
        `Invalid chapterSlug "${q.chapterSlug}" on ${q.id}`
      );
      byChapter.get(q.chapterSlug).push(q);

      assert.ok(q.source.trim().length > 0, `Empty source on ${q.id}`);
      assert.ok(q.category.trim().length > 0, `Empty category on ${q.id}`);
      assert.ok(q.question.trim().length > 0, `Empty question on ${q.id}`);
      assertValidKatex(q.question, `${q.id}.question`);

      if (q.relatedKnowledge) {
        for (const rk of q.relatedKnowledge) {
          assert.ok(rk.title.trim().length > 0, `Empty relatedKnowledge title on ${q.id}`);
          assert.ok(rk.summary.trim().length > 0, `Empty relatedKnowledge summary on ${q.id}`);
          assertValidKatex(rk.summary, `${q.id}.relatedKnowledge`);
          if (rk.linkHref) {
            assert.equal(
              routeExistsInDocs(course, rk.linkHref),
              true,
              `Broken linkHref "${rk.linkHref}" on ${q.id}`
            );
          }
        }
      }

      if (q.kind === 'single') {
        assert.ok(Array.isArray(q.options) && q.options.length >= 2, `Too few options on ${q.id}`);
        assert.ok(
          Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length,
          `Invalid answer index on ${q.id}`
        );
        assert.ok(q.explanation.trim().length > 0, `Empty explanation on ${q.id}`);
        for (const opt of q.options) assertValidKatex(opt, `${q.id}.option`);
        assertValidKatex(q.explanation, `${q.id}.explanation`);
      } else if (q.kind === 'multi') {
        assert.ok(Array.isArray(q.options) && q.options.length >= 3, `Too few options on ${q.id}`);
        assert.ok(
          Array.isArray(q.answers) && q.answers.length >= 2,
          `Multi-choice ${q.id} must have >= 2 answers`
        );
        const uniq = new Set(q.answers);
        assert.equal(uniq.size, q.answers.length, `Duplicate answer indices on ${q.id}`);
        for (const idx of q.answers) {
          assert.ok(
            Number.isInteger(idx) && idx >= 0 && idx < q.options.length,
            `Invalid multi answer index ${idx} on ${q.id}`
          );
        }
        assert.ok(q.explanation.trim().length > 0, `Empty explanation on ${q.id}`);
        for (const opt of q.options) assertValidKatex(opt, `${q.id}.option`);
        assertValidKatex(q.explanation, `${q.id}.explanation`);
      } else if (q.kind === 'open') {
        assert.ok(
          Array.isArray(q.relatedKnowledge) && q.relatedKnowledge.length >= 1,
          `Open question ${q.id} must include relatedKnowledge`
        );
        assert.ok(
          Array.isArray(q.thinkingGuide) && q.thinkingGuide.length >= 1,
          `Open question ${q.id} must include thinkingGuide`
        );
        assert.ok(
          q.referenceAnswer && q.referenceAnswer.trim().length > 0,
          `Open question ${q.id} must include referenceAnswer`
        );
        for (const step of q.thinkingGuide) assertValidKatex(step, `${q.id}.thinkingGuide`);
        assertValidKatex(q.referenceAnswer, `${q.id}.referenceAnswer`);
      } else {
        assert.fail(`Unknown question kind on ${q.id}`);
      }
    }

    for (const [slug, list] of byChapter.entries()) {
      assert.ok(list.length >= 1, `Chapter ${course}/${slug} has 0 questions`);
    }
    return byChapter;
  };

  const compilerChapterSlugs = COURSES.compiler.chapterSlugs.filter(
    (s) => s !== '13-quiz-master' && s !== 'algorithms-reference'
  );
  const seReqChapterSlugs = COURSES['se-req'].chapterSlugs.filter(
    (s) => s !== '16-quiz-master' && s !== '17-diagram-gallery'
  );

  const aiIntroChapterSlugs = COURSES['ai-intro'].chapterSlugs.filter(
    (s) => s !== '07-quiz-master'
  );

  validateBank('compiler', compilerQs, compilerChapterSlugs);
  validateBank('se-req', seReqQs, seReqChapterSlugs);
  validateBank('ai-intro', aiIntroQs, aiIntroChapterSlugs);

  // Coverage floors per spec
  const seReqTextbookCount = seReqQs.filter((q) => q.source === '课后题库').length;
  const seReqMultiCount = seReqQs.filter((q) => q.kind === 'multi').length;
  const seReqOpenCount = seReqQs.filter((q) => q.kind === 'open').length;
  assert.ok(seReqTextbookCount >= 140, `Expected >= 140 se-req textbook MCQs, got ${seReqTextbookCount}`);
  assert.ok(seReqMultiCount >= 2, `Expected >= 2 se-req multi-choice questions, got ${seReqMultiCount}`);
  assert.ok(seReqOpenCount >= 15, `Expected >= 15 se-req open questions, got ${seReqOpenCount}`);

  const compilerOpenCount = compilerQs.filter((q) => q.kind === 'open').length;
  const compilerThoughtCount = compilerQs.filter((q) => q.source === '讲义思考题').length;
  const compilerClassicCount = compilerQs.filter((q) => q.source === '经典综合大题').length;
  assert.ok(compilerThoughtCount >= 56, `Expected >= 56 compiler 思考题, got ${compilerThoughtCount}`);
  assert.ok(compilerClassicCount >= 7, `Expected >= 7 compiler classic problems, got ${compilerClassicCount}`);
  assert.ok(compilerOpenCount >= 63, `Expected >= 63 compiler open questions, got ${compilerOpenCount}`);
});
