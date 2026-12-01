import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const siteRoot = resolve(__dirname, '..');
const require = createRequire(resolve(siteRoot, 'package.json'));
const katex = require('katex');
const quizStateUrl = pathToFileURL(
  resolve(siteRoot, 'src/components/interactive/quizState.ts')
).href;

const quizState = await import(quizStateUrl);

const SAMPLE_QUESTIONS = [
  {
    id: 'comp-ch01-001',
    course: 'compiler',
    chapterSlug: '01-intro',
    chapterTitle: '01. 引子与直觉建立',
    source: '课程精讲自测',
    category: '编译 vs 解释',
    kind: 'single',
    question: '编译器与解释器的本质区别在于？',
    options: ['是否生成独立目标程序', '是否使用语法树', '是否检查类型', '是否读入字符'],
    answer: 0,
    explanation: '编译器先翻译成目标程序再运行；解释器边分析边执行。',
  },
  {
    id: 'comp-ch03-002',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: '03. 词法分析',
    source: '课件随堂测试',
    category: '正规表达式基础',
    kind: 'multi',
    question: '关于 $\\varepsilon$ 的说法正确的有？',
    options: [
      '长度为 0 的字符串',
      '集合 $\\{\\varepsilon\\}$ 是空集',
      '与任何串连接不改变原串',
      '不能作为正规表达式',
    ],
    answers: [0, 2],
    explanation: '$\\varepsilon$ 是长度为 0 的空串，$\\{\\varepsilon\\} \\neq \\emptyset$。',
  },
  {
    id: 'comp-ch03-003',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: '03. 词法分析',
    source: '讲义思考题',
    category: 'DFA 最小化',
    kind: 'open',
    question: '如何证明状态 $s$ 与 $t$ 可区分？',
    codeBlock: {
      lang: 'text',
      code: 'delta(s, a) = q1 (accept), delta(t, a) = q2 (non-accept)',
    },
    relatedKnowledge: [
      {
        title: 'Hopcroft 等价划分',
        summary: '初始划分为终态集 $F$ 与非终态集 $S - F$。',
        linkLabel: '查看词法分析精讲',
        linkHref: '/compiler/03-lexical/',
      },
    ],
    thinkingGuide: ['第一步检查终态与非终态分类', '第二步寻找输入符号使后继落入不同等价类'],
    referenceAnswer: '存在字符串 $w$ 使得 $\\hat{\\delta}(s, w)$ 与 $\\hat{\\delta}(t, w)$ 一个为接受态一个为非接受态。',
    keyPoints: ['存在性构造串 $w$', '终态/非终态差异'],
  },
  {
    id: 'comp-ch05-004',
    course: 'compiler',
    chapterSlug: '05-top-down',
    chapterTitle: '05. 自顶向下分析',
    source: '经典综合大题',
    category: 'LL(1) 分析',
    kind: 'open',
    question: '判断文法是否为 LL(1) 文法。',
    relatedKnowledge: [
      {
        title: 'FIRST 与 FOLLOW 集',
        summary: '若 $A \\to \\alpha \\mid \\beta$，需满足 $FIRST(\\alpha) \\cap FIRST(\\beta) = \\emptyset$。',
      },
    ],
    thinkingGuide: ['消除左递归并提取左公因子', '计算 FIRST 与 FOLLOW'],
    referenceAnswer: '构造预测分析表，若每个单元格至多含一条产生式，则是 LL(1) 文法。',
  },
];

test('evaluateMultiChoice grades order-independently and catches missed/extra picks', () => {
  const { evaluateMultiChoice, normalizeSelection } = quizState;

  assert.equal(evaluateMultiChoice([2, 0], [0, 2]), true);
  assert.equal(evaluateMultiChoice([0, 2], [0, 2]), true);
  assert.equal(evaluateMultiChoice([0, 2, 0], [0, 2]), true);
  assert.equal(evaluateMultiChoice([0], [0, 2]), false);
  assert.equal(evaluateMultiChoice([0, 1, 2], [0, 2]), false);
  assert.equal(evaluateMultiChoice([], [0, 2]), false);
  assert.equal(evaluateMultiChoice([0, 0], [0, 2]), false);
  assert.equal(evaluateMultiChoice([0], []), false);
  assert.equal(evaluateMultiChoice([], []), false);
  assert.equal(evaluateMultiChoice([-1, 0], [0]), false);

  assert.deepEqual(normalizeSelection([3, 1, 3, 0, -2]), [0, 1, 3]);
});

test('getQuestionStatus and filterQuestions support 5-dimensional filtering', () => {
  const { getQuestionStatus, filterQuestions } = quizState;

  const progress = {
    'comp-ch01-001': {
      kind: 'single',
      selected: [0],
      submitted: true,
      isCorrect: true,
      updatedAt: 1000,
    },
    'comp-ch03-002': {
      kind: 'multi',
      selected: [0],
      submitted: true,
      isCorrect: false,
      updatedAt: 2000,
    },
    'comp-ch03-003': {
      kind: 'open',
      draft: '我的草稿思路',
      status: 'unstarted',
      updatedAt: 3000,
    },
    'comp-ch05-004': {
      kind: 'open',
      draft: '已完成推导',
      status: 'needs-review',
      updatedAt: 4000,
    },
  };

  assert.equal(getQuestionStatus(SAMPLE_QUESTIONS[0], progress), 'mastered');
  assert.equal(getQuestionStatus(SAMPLE_QUESTIONS[1], progress), 'needs-review');
  assert.equal(getQuestionStatus(SAMPLE_QUESTIONS[2], progress), 'unstarted');
  assert.equal(getQuestionStatus(SAMPLE_QUESTIONS[3], progress), 'needs-review');

  // Filter by chapter
  const ch03 = filterQuestions(SAMPLE_QUESTIONS, progress, {
    chapterSlug: '03-lexical',
    kind: 'all',
    source: 'all',
    status: 'all',
    search: '',
  });
  assert.deepEqual(ch03.map((q) => q.id), ['comp-ch03-002', 'comp-ch03-003']);

  // Filter by kind + status
  const needsReviewOpen = filterQuestions(SAMPLE_QUESTIONS, progress, {
    chapterSlug: 'all',
    kind: 'open',
    source: 'all',
    status: 'needs-review',
    search: '',
  });
  assert.deepEqual(needsReviewOpen.map((q) => q.id), ['comp-ch05-004']);

  // Filter by source
  const bySource = filterQuestions(SAMPLE_QUESTIONS, progress, {
    chapterSlug: 'all',
    kind: 'all',
    source: '课件随堂测试',
    status: 'all',
    search: '',
  });
  assert.deepEqual(bySource.map((q) => q.id), ['comp-ch03-002']);

  // Filter by keyword across explanation, referenceAnswer, codeBlock, relatedKnowledge
  const bySearchCode = filterQuestions(SAMPLE_QUESTIONS, progress, {
    chapterSlug: 'all',
    kind: 'all',
    source: 'all',
    status: 'all',
    search: 'Hopcroft',
  });
  assert.deepEqual(bySearchCode.map((q) => q.id), ['comp-ch03-003']);

  const bySearchExpl = filterQuestions(SAMPLE_QUESTIONS, progress, {
    chapterSlug: 'all',
    kind: 'all',
    source: 'all',
    status: 'all',
    search: '解释器边分析边执行',
  });
  assert.deepEqual(bySearchExpl.map((q) => q.id), ['comp-ch01-001']);
});

test('computeCourseStats computes objective accuracy, mastered, and needs-review counts', () => {
  const { computeCourseStats } = quizState;

  const emptyStats = computeCourseStats([], {});
  assert.equal(emptyStats.total, 0);
  assert.equal(emptyStats.objectiveAccuracy, 0);

  const progress = {
    'comp-ch01-001': {
      kind: 'single',
      selected: [0],
      submitted: true,
      isCorrect: true,
      updatedAt: 1000,
    },
    'comp-ch03-002': {
      kind: 'multi',
      selected: [0, 1],
      submitted: true,
      isCorrect: false,
      updatedAt: 2000,
    },
    'comp-ch05-004': {
      kind: 'open',
      draft: 'done',
      status: 'mastered',
      updatedAt: 3000,
    },
  };

  const stats = computeCourseStats(SAMPLE_QUESTIONS, progress);
  assert.equal(stats.total, 4);
  assert.equal(stats.objectiveTotal, 2);
  assert.equal(stats.objectiveSubmitted, 2);
  assert.equal(stats.objectiveCorrect, 1);
  assert.equal(stats.objectiveAccuracy, 50);
  assert.equal(stats.openTotal, 2);
  assert.equal(stats.openMastered, 1);
  assert.equal(stats.openNeedsReview, 0);
  assert.equal(stats.masteredCount, 2);
  assert.equal(stats.needsReviewCount, 1);
  assert.equal(stats.unstartedCount, 1);
  assert.equal(stats.answeredCount, 3);
});

test('loadCourseProgress & saveCourseProgress are SSR-safe and resilient to corrupted storage', () => {
  const { loadCourseProgress, saveCourseProgress, clearCourseProgress, getStorageKey } =
    quizState;

  const originalWindow = globalThis.window;
  try {
    // 1. SSR: window undefined
    delete globalThis.window;
    assert.deepEqual(loadCourseProgress('compiler'), {});
    assert.equal(saveCourseProgress('compiler', {}), false);

    // 2. Corrupted JSON in localStorage
    const store = new Map();
    globalThis.window = {
      localStorage: {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: (k) => store.delete(k),
      },
    };

    const key = getStorageKey('compiler');
    assert.equal(key, 'cqu-course-quiz-v1:compiler');

    store.set(key, '{bad json');
    assert.deepEqual(loadCourseProgress('compiler'), {});

    store.set(key, '[1, 2, 3]');
    assert.deepEqual(loadCourseProgress('compiler'), {});

    // 3. Valid round-trip
    const payload = {
      'comp-ch01-001': {
        kind: 'single',
        selected: [0],
        submitted: true,
        isCorrect: true,
        updatedAt: 12345,
      },
    };
    assert.equal(saveCourseProgress('compiler', payload), true);
    assert.deepEqual(loadCourseProgress('compiler'), payload);

    // 4. Clear
    assert.equal(clearCourseProgress('compiler'), true);
    assert.deepEqual(loadCourseProgress('compiler'), {});
  } finally {
    if (originalWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = originalWindow;
    }
  }
});

test('shuffleQuestions preserves elements without mutating input', () => {
  const { shuffleQuestions } = quizState;
  const input = [1, 2, 3, 4, 5];
  const shuffled = shuffleQuestions(input, () => 0.25);
  assert.deepEqual(input, [1, 2, 3, 4, 5]);
  assert.equal(shuffled.length, input.length);
  assert.deepEqual([...shuffled].sort((a, b) => a - b), input);
});

test('RichText block and inline parser protects code blocks, handles tables/lists, and avoids currency false positives', () => {
  const { parseRichTextBlocks, tokenizeInlineRichText } = quizState;

  // 1. Code blocks must NOT parse $ as math
  const codeAndText = [
    '说明文字包含 $a + b$ 公式。',
    '',
    '```bash',
    'echo $PATH',
    'COST=$50',
    '```',
    '',
    '$$E \\to E + T$$',
  ].join('\n');

  const blocks = parseRichTextBlocks(codeAndText);
  assert.equal(blocks.length, 3);
  assert.equal(blocks[0].type, 'paragraph');
  assert.equal(blocks[1].type, 'code');
  assert.equal(blocks[1].lang, 'bash');
  assert.ok(blocks[1].code.includes('$PATH'));
  assert.equal(blocks[2].type, 'math');
  assert.equal(blocks[2].tex, 'E \\to E + T');

  // 2. Inline tokenizer: currency vs math vs inline code vs bold
  const unclosedCurrency = tokenizeInlineRichText('这本书售价 $50 人民币');
  assert.equal(
    unclosedCurrency.some((t) => t.type === 'math'),
    false,
    'Unclosed $50 must not be parsed as math'
  );

  const pairedCurrency = tokenizeInlineRichText('方案 A 花费 $50 而方案 B 花费 $100 预算');
  assert.equal(
    pairedCurrency.some((t) => t.type === 'math'),
    false,
    'Currency pair "$50 ... $100" must not be parsed as math'
  );

  const escapedDollar = tokenizeInlineRichText('转义美元 \\$50 与公式 $x^2$');
  const mathTokens = escapedDollar.filter((t) => t.type === 'math');
  assert.equal(mathTokens.length, 1);
  assert.equal(mathTokens[0].value, 'x^2');

  const inlineCodeProtected = tokenizeInlineRichText('行内代码 `$not_math$` 和 **粗体 $x$**');
  assert.equal(inlineCodeProtected[1].type, 'code');
  assert.equal(inlineCodeProtected[1].value, '$not_math$');
  assert.equal(inlineCodeProtected[3].type, 'bold');
  assert.equal(inlineCodeProtected[3].children[1].type, 'math');
  assert.equal(inlineCodeProtected[3].children[1].value, 'x');

  // 3. Markdown table containing | inside $...$ and `...` must preserve cell integrity
  const tableMd = [
    '| 规则 | 含义 |',
    '| :--- | :--- |',
    '| $E \\to E + T \\mid T$ | 产生式 `a|b` |',
  ].join('\n');
  const tableBlocks = parseRichTextBlocks(tableMd);
  assert.equal(tableBlocks.length, 1);
  assert.equal(tableBlocks[0].type, 'table');
  assert.deepEqual(tableBlocks[0].headers, ['规则', '含义']);
  assert.equal(tableBlocks[0].rows.length, 1);
  assert.deepEqual(tableBlocks[0].rows[0], ['$E \\to E + T \\mid T$', '产生式 `a|b`']);

  // 4. Ordered and unordered lists
  const listMd = [
    '- 第一项',
    '- 第二项',
    '',
    '1. 步骤一',
    '2. 步骤二',
  ].join('\n');
  const listBlocks = parseRichTextBlocks(listMd);
  assert.equal(listBlocks.length, 2);
  assert.equal(listBlocks[0].type, 'list');
  assert.equal(listBlocks[0].ordered, false);
  assert.deepEqual(listBlocks[0].items, ['第一项', '第二项']);
  assert.equal(listBlocks[1].type, 'list');
  assert.equal(listBlocks[1].ordered, true);
  assert.deepEqual(listBlocks[1].items, ['步骤一', '步骤二']);

  // 5. Unclosed fenced code block, headings, blockquotes, and KaTeX rendering check
  const mixedMd = [
    '### 解题步骤',
    '',
    '> 注意边界条件 $\\varepsilon$。',
    '',
    '```text',
    'unclosed fence with $VAR',
  ].join('\n');
  const mixedBlocks = parseRichTextBlocks(mixedMd);
  assert.equal(mixedBlocks[0].type, 'heading');
  assert.equal(mixedBlocks[1].type, 'blockquote');
  assert.equal(mixedBlocks[2].type, 'code');
  assert.ok(mixedBlocks[2].code.includes('$VAR'));

  // Verify parsed math tokens render cleanly via katex.renderToString
  const quoteInline = tokenizeInlineRichText(mixedBlocks[1].lines[0]);
  const mathTok = quoteInline.find((t) => t.type === 'math');
  assert.ok(mathTok);
  const rendered = katex.renderToString(mathTok.value, {
    displayMode: mathTok.displayMode,
    throwOnError: true,
    strict: false,
  });
  assert.ok(rendered.includes('katex'));
});

test('updateObjectiveProgressEntry, updateOpenProgressEntry, getKindLabel, and summarizeQuestionStem work accurately', () => {
  const {
    updateObjectiveProgressEntry,
    updateOpenProgressEntry,
    loadCourseProgress,
    getKindLabel,
    summarizeQuestionStem,
  } = quizState;

  assert.equal(getKindLabel('single'), '单选');
  assert.equal(getKindLabel('multi'), '多选');
  assert.equal(getKindLabel('open'), '开放题');

  assert.equal(
    summarizeQuestionStem('计算 $$x+y$$ 并检查 ```c\nint a;\n``` 结果'),
    '计算 [公式] 并检查 [代码] 结果'
  );

  const originalWindow = globalThis.window;
  try {
    const store = new Map();
    globalThis.window = {
      localStorage: {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: (k) => store.delete(k),
      },
    };

    const m1 = updateObjectiveProgressEntry('se-req', 'sereq-ch01-001', 'single', {
      selected: [2],
      submitted: true,
      isCorrect: true,
    });
    assert.equal(m1['sereq-ch01-001'].isCorrect, true);

    const m2 = updateOpenProgressEntry('se-req', 'sereq-ch01-open-01', {
      kind: 'open',
      draft: '三层次需求拆分',
      status: 'mastered',
      updatedAt: 100,
    });
    assert.equal(m2['sereq-ch01-001'].isCorrect, true);
    assert.equal(m2['sereq-ch01-open-01'].status, 'mastered');

    const reloaded = loadCourseProgress('se-req');
    assert.equal(reloaded['sereq-ch01-001'].selected[0], 2);
    assert.equal(reloaded['sereq-ch01-open-01'].draft, '三层次需求拆分');
  } finally {
    if (originalWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = originalWindow;
    }
  }
});


test('legacy v1 progress is recovered, claimed once, and preserved after login migration', () => {
  const {
    getStorageKey,
    getScopedStorageKey,
    loadCourseProgress,
    migrateLegacyProgressToUser,
    clearCourseProgress,
  } = quizState;
  const originalWindow = globalThis.window;
  try {
    const store = new Map();
    globalThis.window = {
      localStorage: {
        getItem: (key) => (store.has(key) ? store.get(key) : null),
        setItem: (key, value) => store.set(key, String(value)),
        removeItem: (key) => store.delete(key),
      },
    };

    const legacy = {
      'comp-ch01-001': {
        kind: 'single',
        selected: [0],
        submitted: true,
        isCorrect: true,
        updatedAt: 100,
      },
      'comp-ch03-003': {
        kind: 'open',
        draft: '认证前的旧草稿',
        status: 'needs-review',
        updatedAt: 150,
      },
    };
    const newerAnonymous = {
      'comp-ch01-001': {
        kind: 'single',
        selected: [1],
        submitted: true,
        isCorrect: false,
        updatedAt: 200,
      },
    };
    store.set(getStorageKey('compiler'), JSON.stringify(legacy));
    store.set(getScopedStorageKey('compiler'), JSON.stringify(newerAnonymous));

    const recovered = loadCourseProgress('compiler');
    assert.equal(recovered['comp-ch01-001'].selected[0], 1);
    assert.equal(recovered['comp-ch03-003'].draft, '认证前的旧草稿');

    const migrated = migrateLegacyProgressToUser('compiler', 'user-a');
    assert.equal(migrated['comp-ch01-001'].updatedAt, 200);
    assert.equal(migrated['comp-ch03-003'].draft, '认证前的旧草稿');
    assert.deepEqual(loadCourseProgress('compiler', 'user-a'), migrated);
    assert.deepEqual(loadCourseProgress('compiler', 'user-b'), {});
    assert.equal(store.has(getScopedStorageKey('compiler')), false);

    assert.equal(clearCourseProgress('compiler', 'user-a'), true);
    assert.deepEqual(loadCourseProgress('compiler', 'user-a'), {});
    assert.deepEqual(JSON.parse(store.get(getStorageKey('compiler'))), legacy);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});

test('mergeCourseProgress resolves each question independently by updatedAt', () => {
  const { mergeCourseProgress } = quizState;
  const older = {
    a: { kind: 'single', selected: [0], submitted: true, isCorrect: true, updatedAt: 100 },
    b: { kind: 'open', draft: 'old', status: 'unstarted', updatedAt: 100 },
  };
  const newer = {
    a: { kind: 'single', selected: [1], submitted: true, isCorrect: false, updatedAt: 50 },
    b: { kind: 'open', draft: 'new', status: 'mastered', updatedAt: 200 },
    c: { kind: 'multi', selected: [0, 2], submitted: true, isCorrect: true, updatedAt: 300 },
  };
  const merged = mergeCourseProgress(older, newer);
  assert.equal(merged.a.selected[0], 0);
  assert.equal(merged.b.draft, 'new');
  assert.equal(merged.c.kind, 'multi');
});


test('groupQuestionsByChapter groups non-adjacent chapters without losing global question indices', () => {
  const { groupQuestionsByChapter } = quizState;
  const reordered = [
    SAMPLE_QUESTIONS[2],
    SAMPLE_QUESTIONS[0],
    SAMPLE_QUESTIONS[1],
    SAMPLE_QUESTIONS[3],
  ];
  const groups = groupQuestionsByChapter(reordered);
  assert.deepEqual(groups.map((group) => group.chapterSlug), [
    '03-lexical',
    '01-intro',
    '05-top-down',
  ]);
  assert.deepEqual(groups[0].items.map((item) => item.index), [0, 2]);
  assert.deepEqual(groups[1].items.map((item) => item.index), [1]);
  assert.deepEqual(groups[2].items.map((item) => item.index), [3]);
  assert.equal(groups[0].items[1].question.id, 'comp-ch03-002');
});
