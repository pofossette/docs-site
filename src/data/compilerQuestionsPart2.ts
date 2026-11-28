import type { QuizQuestion } from '../types/quiz';

const CHAPTER_TITLE_MAP = {
  '05-top-down': '05. 自顶向下分析与 LL(1)',
  '06-bottom-up': '06. 自底向上分析与 LR',
  '07-semantics': '07. 语法制导翻译与属性文法',
  '08-control-flow': '08. 中间代码与控制流回填',
} as const;

export const compilerQuestionsPart2: QuizQuestion[] = [
  // ============================================================================
  // 05-top-down：自顶向下分析与 LL(1)（6 单选 + 10 开放 = 16 题）
  // ============================================================================
  {
    id: 'comp-05-q01',
    course: 'compiler',
    chapterSlug: '05-top-down',
    chapterTitle: CHAPTER_TITLE_MAP['05-top-down'],
    source: '课程精讲自测',
    category: 'LL(1) 填表算法核心法则',
    kind: 'single',
    question:
      '在构造 LL(1) 预测分析表时，如果非终结符 $A$ 存在产生式 $A \\to \\varepsilon$，该产生式应该被填入分析表 $M[A, a]$ 的哪些列中？',
    options: [
      '填入所有 $a \\in \\text{FOLLOW}(A)$ 的列中（包括输入界符 $\\$$）。',
      '填入所有 $a \\in \\text{FIRST}(A)$ 的列中。',
      '填入所有终结符的列中（整行全填）。',
      '不填入任何列，遇到空产生式直接忽略。',
    ],
    answer: 0,
    explanation:
      '选项 A 正确：当 $A$ 推导为空串 $\\varepsilon$ 时，$A$ 会从当前句型中消失，紧随 $A$ 之后出现的终结符（即 $\\text{FOLLOW}(A)$ 中的符号）将直接暴露出来与输入匹配。选项 B 错误：$\\text{FIRST}(A)$ 描述的是 $A$ 能推导出的非空首终结符，不能指导何时消去 $A$。选项 C 整行全填会制造大量多重入口冲突。选项 D 不填会导致合法后继输入误报语法错误。',
    relatedKnowledge: [
      {
        title: 'LL(1) 预测分析表填表规则',
        summary:
          '对产生式 $A \\to \\alpha$：先将之填入所有 $a \\in \\text{FIRST}(\\alpha)$ 的 $M[A, a]$；若 $\\varepsilon \\in \\text{FIRST}(\\alpha)$，再填入所有 $b \\in \\text{FOLLOW}(A)$ 的 $M[A, b]$。',
        linkLabel: '查看第 05 讲',
        linkHref: '/compiler/05-top-down/',
      },
    ],
  },
  {
    id: 'comp-05-q02',
    course: 'compiler',
    chapterSlug: '05-top-down',
    chapterTitle: CHAPTER_TITLE_MAP['05-top-down'],
    source: '课程精讲自测',
    category: '左递归本质与树形变换',
    kind: 'single',
    question:
      '在消除文法直接左递归 $A \\to A\\alpha \\mid \\beta$ 时，引入新符号改写为 $A \\to \\beta A\'$、$A\' \\to \\alpha A\' \\mid \\varepsilon$。这在本质上将什么语法结构转换为了什么？',
    options: [
      '将原本的左结合树结构改写为右结合循环结构，确保在递归展开前必须先匹配消费一个非左递归前缀 $\\beta$。',
      '将上下文无关文法降级为了正则文法（3 型文法）。',
      '将终结符转换为了非终结符，增加了文法的二义性。',
    ],
    answer: 0,
    explanation:
      '选项 A 正确：直接左递归 $A \\to A\\alpha$ 使语法树向左下无限延伸，自顶向下递归函数会不消耗输入而无限自我调用直到爆栈。改写后先由 $A \\to \\beta A\'$ 强制匹配前缀 $\\beta$ 并推进输入指针，再通过 $A\' \\to \\alpha A\' \\mid \\varepsilon$ 以右递归/循环方式拼接后续 $\\alpha$。选项 B、C 均错误：文法仍保持等价的上下文无关语言集合，并未降级为正则文法或引入二义性。',
    relatedKnowledge: [
      {
        title: '消除直接左递归公式',
        summary:
          '规则 $A \\to A\\alpha_1 \\mid \\dots \\mid A\\alpha_m \\mid \\beta_1 \\mid \\dots \\mid \\beta_n$ 等价改写为 $A \\to \\beta_1 A\' \\mid \\dots \\mid \\beta_n A\'$ 与 $A\' \\to \\alpha_1 A\' \\mid \\dots \\mid \\alpha_m A\' \\mid \\varepsilon$。',
        linkLabel: '查看第 05 讲',
        linkHref: '/compiler/05-top-down/',
      },
    ],
  },
  {
    id: 'comp-05-q03',
    course: 'compiler',
    chapterSlug: '05-top-down',
    chapterTitle: CHAPTER_TITLE_MAP['05-top-down'],
    source: '课程精讲自测',
    category: 'LL(1) 冲突判定',
    kind: 'single',
    question:
      '若构造出的 LL(1) 预测分析表中某个单元格 $M[A, a]$ 同时存在两条产生式 $A \\to \\alpha$ 和 $A \\to \\beta$，这说明了什么？',
    options: [
      '该文法不是 LL(1) 文法，说明面对前瞻符号 $a$ 时分析器产生分支歧义，无法仅凭 1 个向前看符号确定展开动作。',
      '说明该文法必定包含二义性，无法用任何 LR 算法解析。',
      '说明词法分析器输出的 Token 格式有误。',
    ],
    answer: 0,
    explanation:
      '选项 A 正确：LL(1) 文法要求预测分析表的每个单元格至多包含一条产生式。多重定义意味着对非终结符 $A$ 和当前前瞻符号 $a$ 存在多条可选推导，确定性预测分析器无法唯一决策。选项 B 错误：非 LL(1) 文法（如左递归文法或需要多步前瞻的文法）完全可以是无二义性的，且往往能被 LR(1) 或 LALR(1) 分析器识别。选项 C 错误：分析表构造只依赖文法本身。',
  },
  {
    id: 'comp-05-q04',
    course: 'compiler',
    chapterSlug: '05-top-down',
    chapterTitle: CHAPTER_TITLE_MAP['05-top-down'],
    source: '复习精要自测',
    category: 'LL(1) 充要条件',
    kind: 'single',
    question:
      '文法 $G$ 为 LL(1) 文法的充要条件是：对于每个非终结符 $A$ 的任意两个不同产生式 $A \\to \\alpha \\mid \\beta$：',
    options: [
      '$\\text{FIRST}(\\alpha) \\cap \\text{FIRST}(\\beta) = \\varnothing$；且若 $\\beta \\Rightarrow^* \\varepsilon$，则 $\\text{FIRST}(\\alpha) \\cap \\text{FOLLOW}(A) = \\varnothing$（若 $\\alpha \\Rightarrow^* \\varepsilon$ 亦对称要求 $\\text{FIRST}(\\beta) \\cap \\text{FOLLOW}(A) = \\varnothing$）。',
      '$\\text{FIRST}(\\alpha)$ 与 $\\text{FIRST}(\\beta)$ 必须完全相等。',
      '$\\text{FOLLOW}(A) \\cap \\text{FIRST}(A)$ 必须为空集。',
      '文法中不得包含任何左递归与右递归产生式。',
    ],
    answer: 0,
    explanation:
      '选项 A 正确：这等价于任意两个同左部产生式的 $\\text{SELECT}$ 集合互不相交，即 $\\text{SELECT}(A \\to \\alpha) \\cap \\text{SELECT}(A \\to \\beta) = \\varnothing$。若其中一个候选式可空，则另一候选式的首符集不得与 $\\text{FOLLOW}(A)$ 重叠，否则分析表 $M[A, a]$ 会出现冲突。选项 B 恰好说反；选项 C 对类似 $E \\to (E)$ 这样的合法 LL(1) 文法也不成立；选项 D 错误，LL(1) 允许右递归。',
    relatedKnowledge: [
      {
        title: 'SELECT 集与 LL(1) 判定准则',
        summary:
          '当 $\\alpha \\not\\Rightarrow^* \\varepsilon$ 时 $\\text{SELECT}(A \\to \\alpha) = \\text{FIRST}(\\alpha)$；当 $\\alpha \\Rightarrow^* \\varepsilon$ 时 $\\text{SELECT}(A \\to \\alpha) = (\\text{FIRST}(\\alpha) \\setminus \\{\\varepsilon\\}) \\cup \\text{FOLLOW}(A)$。',
        linkLabel: '查看算法速查',
        linkHref: '/compiler/algorithms-reference/',
      },
    ],
  },
  {
    id: 'comp-05-q05',
    course: 'compiler',
    chapterSlug: '05-top-down',
    chapterTitle: CHAPTER_TITLE_MAP['05-top-down'],
    source: '课件随堂测试',
    category: '递归下降与 ε 产生式实现',
    kind: 'single',
    question:
      '已知表达式文法 $G(E)$ 中非终结符 $E\'$ 的产生式为 $E\' \\to + T E\' \\mid \\varepsilon$。下面给出其递归下降分析子程序（`SYM` 为当前输入符号，`ADVANCE` 读入下一符号）。请问该子程序是否实现了产生式 $E\' \\to \\varepsilon$？',
    codeBlock: {
      lang: 'pascal',
      code: "PROCEDURE E';\nIF SYM = '+' THEN\n  BEGIN\n    ADVANCE;\n    T;\n    E'\n  END",
    },
    options: ['实现了', '没实现'],
    answer: 0,
    explanation:
      '选项 A 正确（实现了）：当 `SYM = \'+\'` 时，子程序消费 `+` 并依次调用 `T` 与 `E\'`，对应产生式 $E\' \\to +TE\'$；而当 `SYM <> \'+\'` 时，`IF` 分支条件不成立，子程序不执行任何 `ADVANCE` 直接隐式返回，这正是在输入端不消耗任何符号、按空产生式 $E\' \\to \\varepsilon$ 展开归结的语义体现。',
    relatedKnowledge: [
      {
        title: '递归下降分析子程序映射规律',
        summary:
          '对空产生式 $A \\to \\varepsilon$，其执行动作为“不前进输入指针、直接返回”；但为了及时捕获语法错误，工程上应在非合法后继分支检查 $\\text{FOLLOW}(A)$。',
        linkLabel: '查看第 05 讲',
        linkHref: '/compiler/05-top-down/',
      },
    ],
  },
  {
    id: 'comp-05-q06',
    course: 'compiler',
    chapterSlug: '05-top-down',
    chapterTitle: CHAPTER_TITLE_MAP['05-top-down'],
    source: '课件随堂测试',
    category: '递归下降与 FOLLOW 集错误检测',
    kind: 'single',
    question:
      "承接文法 $G(E)$ 中 $E' \\to + T E' \\mid \\varepsilon$，已知 $\\text{FOLLOW}(E') = \\{ \\text{')'}, \\text{'\\#'} \\}$。如果在如下 `PROCEDURE E'` 中不检查 $\\text{FOLLOW}(E')$ 而在 `SYM <> '+'` 时直接返回，是否有问题？",
    codeBlock: {
      lang: 'pascal',
      code: "(* 已知 FOLLOW(E') = { ')', '#' } *)\nPROCEDURE E';\nIF SYM = '+' THEN\n  BEGIN\n    ADVANCE;\n    T;\n    E'\n  END",
    },
    options: [
      "有问题（对非法后续字符未立即报错，应补充 ELSE IF SYM<>'#' AND SYM<>')' THEN ERROR）",
      "没有问题，任何非 '+' 符号都应等价于 ε 分支",
    ],
    answer: 0,
    explanation:
      "选项 A 正确（有问题）：仅当当前前瞻符 `SYM` 属于 $\\text{FOLLOW}(E') = \\{ \\text{')'}, \\text{'\\#'} \\}$ 时，选用 $E' \\to \\varepsilon$ 才是合法的。若面对非法符号（如 `*` 或多余的 `i`）仍不报错而静默返回，分析器就会延迟报错甚至掩盖真实出错位置。因此必须补充 `ELSE IF SYM <> '#' AND SYM <> ')' THEN ERROR`。",
    relatedKnowledge: [
      {
        title: 'LL(1) 早发现报错原则',
        summary:
          '自顶向下预测分析器具有“合法前缀特性”，应在进入 $A \\to \\varepsilon$ 分支前验证当前输入符号确属 $\\text{FOLLOW}(A)$，确保第一时间定位错误。',
        linkLabel: '查看常见易错点',
        linkHref: '/compiler/review/04-pitfalls/',
      },
    ],
  },
  {
    id: 'comp-05-q07',
    course: 'compiler',
    chapterSlug: '05-top-down',
    chapterTitle: CHAPTER_TITLE_MAP['05-top-down'],
    source: '课件随堂测试',
    category: '消除直接左递归',
    kind: 'open',
    question:
      '给定算术表达式文法 $G(E)$（如下所示），请消除该文法中的所有直接左递归，写出等价改写后的文法 $G\'(E)$。',
    codeBlock: {
      lang: 'text',
      code: 'E -> E + T | T\nT -> T * F | F\nF -> ( E ) | i',
    },
    relatedKnowledge: [
      {
        title: '直接左递归消除通式',
        summary:
          '对于 $P \\to P\\alpha_1 \\mid \\dots \\mid P\\alpha_m \\mid \\beta_1 \\mid \\dots \\mid \\beta_n$（$\\beta_i$ 不以 $P$ 开头），改写为 $P \\to \\beta_1 P\' \\mid \\dots \\mid \\beta_n P\'$，$P\' \\to \\alpha_1 P\' \\mid \\dots \\mid \\alpha_m P\' \\mid \\varepsilon$。',
        linkLabel: '查看第 05 讲',
        linkHref: '/compiler/05-top-down/',
      },
    ],
    thinkingGuide: [
      '逐一检查每个非终结符 $E$、$T$、$F$ 的产生式右部最左符号是否出现自身。',
      '对 $E \\to E + T \\mid T$，识别出 $\\alpha = +T$、$\\beta = T$，引入辅助非终结符 $E\'$。',
      '对 $T \\to T * F \\mid F$，识别出 $\\alpha = *F$、$\\beta = F$，引入辅助非终结符 $T\'$；$F$ 无左递归保持不变。',
    ],
    referenceAnswer:
      '### 1. 识别直接左递归产生式\n' +
      '- **$E \\to E + T \\mid T$**：存在直接左递归，其中 $\\alpha = +T$，$\\beta = T$；\n' +
      '- **$T \\to T * F \\mid F$**：存在直接左递归，其中 $\\alpha = *F$，$\\beta = F$；\n' +
      '- **$F \\to (E) \\mid i$**：右部均不以 $F$ 开头，无左递归，直接保留。\n\n' +
      '### 2. 应用消除公式改写为 $G\'(E)$\n' +
      '引入新非终结符 $E\'$ 与 $T\'$，等价文法 $G\'(E)$ 为：\n' +
      '$$E \\to T E\'$$\n' +
      '$$E\' \\to + T E\' \\mid \\varepsilon$$\n' +
      '$$T \\to F T\'$$\n' +
      '$$T\' \\to * F T\' \\mid \\varepsilon$$\n' +
      '$$F \\to (E) \\mid i$$\n\n' +
      '> 验证：原文法生成 $(F(*F)^*)(+F(*F)^*)^*$；改写后 $E$ 先派生出首项 $T$，再由 $E\'$ 迭代拼接 `+ T`，语言集合完全等价且消除了自顶向下死循环隐患。',
    keyPoints: [
      '准确识别 E 和 T 的直接左递归项（+T 与 *F）及非左递归前缀（T 与 F）',
      '正确引入 E\' 与 T\' 并写出完整 5 组产生式（含 ε 产生式）',
      'F -> (E) | i 保持不变',
    ],
  },
  {
    id: 'comp-05-q08',
    course: 'compiler',
    chapterSlug: '05-top-down',
    chapterTitle: CHAPTER_TITLE_MAP['05-top-down'],
    source: '课件随堂测试',
    category: '消除间接左递归',
    kind: 'open',
    question:
      '给定文法 $G(S)$（如下所示），其中存在跨非终结符的间接左递归循环。请按非终结符顺序 $(R, Q, S)$ 系统化消除 $G(S)$ 的全部左递归，给出每一步代入与改写过程及最终等价文法。',
    codeBlock: {
      lang: 'text',
      code: 'S -> Q c | c\nQ -> R b | b\nR -> S a | a',
    },
    relatedKnowledge: [
      {
        title: '间接左递归消除算法',
        summary:
          '将非终结符排序为 $A_1, A_2, \\dots, A_n$；依次对 $i = 1..n$，将所有形如 $A_i \\to A_j \\gamma$（$j < i$）用 $A_j$ 的当前候选式代入展开，随后消除 $A_i$ 的直接左递归，最后删去不可达产生式。',
        linkLabel: '查看算法速查',
        linkHref: '/compiler/algorithms-reference/',
      },
    ],
    thinkingGuide: [
      '设全序 $A_1 = R$，$A_2 = Q$，$A_3 = S$，严格按 $i = 1 \\to 2 \\to 3$ 顺序处理。',
      '处理 $R$ 时无前序非终结符可代入；处理 $Q$ 时把 $R$ 代入 $Q \\to Rb$；处理 $S$ 时把新 $Q$ 代入 $S \\to Qc$。',
      '此时 $S$ 暴露出直接左递归 $S \\to Sabc$，套用直接左递归消除公式，并清理不再可达的 $Q, R$。',
    ],
    referenceAnswer:
      '### 1. 设定非终结符全序\n' +
      '令 $A_1 = R,\\ A_2 = Q,\\ A_3 = S$。\n\n' +
      '### 2. 按序逐步代入与消去\n' +
      '1. **处理 $i = 1$（$R$）**：\n' +
      '   不存在 $j < 1$ 的非终结符，且 $R \\to S a \\mid a$ 无直接左递归，保持不变。\n' +
      '2. **处理 $i = 2$（$Q$）**：\n' +
      '   $Q \\to R b \\mid b$ 的右部首符号 $R = A_1$ 满足 $1 < 2$，将 $R \\to S a \\mid a$ 代入替换 $R$：\n' +
      '   $$Q \\to S a b \\mid a b \\mid b$$\n' +
      '   此时 $Q$ 仍无直接左递归（$S$ 排在 $Q$ 之后，暂不展开）。\n' +
      '3. **处理 $i = 3$（$S$）**：\n' +
      '   $S \\to Q c \\mid c$ 的右部首符号 $Q = A_2$ 满足 $2 < 3$，将新的 $Q$ 产生式代入替换 $Q$：\n' +
      '   $$S \\to S a b c \\mid a b c \\mid b c \\mid c$$\n' +
      '   此时 $S$ 暴露出直接左递归！令 $\\alpha = abc$，$\\beta_1 = abc,\\ \\beta_2 = bc,\\ \\beta_3 = c$，应用直接左递归消除公式，引入 $S\'$：\n' +
      '   $$S \\to a b c S\' \\mid b c S\' \\mid c S\'$$\n' +
      '   $$S\' \\to a b c S\' \\mid \\varepsilon$$\n\n' +
      '### 3. 清理不可达产生式得到最终文法 $G\'(S)$\n' +
      '由于 $S$ 与 $S\'$ 的右部均不再引用 $Q$ 和 $R$，从开始符号 $S$ 出发 $Q$ 与 $R$ 已成为不可达非终结符，可删去。最终等价的无左递归文法为：\n' +
      '$$S \\to a b c S\' \\mid b c S\' \\mid c S\'$$\n' +
      '$$S\' \\to a b c S\' \\mid \\varepsilon$$',
    keyPoints: [
      '按顺序 (R, Q, S) 将 R 代入 Q 得 Q -> Sab | ab | b',
      '再将新 Q 代入 S 得 S -> Sabc | abc | bc | c，成功暴露直接左递归',
      '正确消去直接左递归并得出 S -> abcS\' | bcS\' | cS\'、S\' -> abcS\' | ε',
      '说明清理不可达符号 Q、R 后的等价最终文法',
    ],
  },
  {
    id: 'comp-05-q09',
    course: 'compiler',
    chapterSlug: '05-top-down',
    chapterTitle: CHAPTER_TITLE_MAP['05-top-down'],
    source: '课件随堂测试',
    category: 'FIRST/FOLLOW 与 LL(1) 分析表构造',
    kind: 'open',
    question:
      '对于已消除左递归的算术表达式文法 $G(E)$（输入结束界符为 `#`），请构造每个非终结符的 $\\text{FIRST}$ 与 $\\text{FOLLOW}$ 集合，并据此填写完整的 LL(1) 预测分析表 $M$。',
    codeBlock: {
      lang: 'text',
      code: "E  -> T E'\nE' -> + T E' | ε\nT  -> F T'\nT' -> * F T' | ε\nF  -> ( E ) | i",
    },
    relatedKnowledge: [
      {
        title: 'LL(1) 分析表构造步骤',
        summary:
          '先求各非终结符的 $\\text{FIRST}$ 与 $\\text{FOLLOW}$；再对每条产生式 $A \\to \\alpha$，向 $\\text{FIRST}(\\alpha)$ 对应列填入 $A \\to \\alpha$；若 $\\alpha \\Rightarrow^* \\varepsilon$，再向 $\\text{FOLLOW}(A)$ 所有列填入 $A \\to \\alpha$。',
        linkLabel: '查看第 05 讲',
        linkHref: '/compiler/05-top-down/',
      },
    ],
    thinkingGuide: [
      '先自底向上计算 $\\text{FIRST}(F) \\to \\text{FIRST}(T) \\to \\text{FIRST}(E)$，以及 $\\text{FIRST}(E\')$、$\\text{FIRST}(T\')$。',
      '再从开始符号 $E$（初始化加入 `#`）出发，利用“紧随非空首符”与“末尾透传”两法则求齐 5 个非终结符的 $\\text{FOLLOW}$ 集。',
      '逐条将 8 个候选产生式填入 5 行 $\\times$ 6 列（`i`, `+`, `*`, `(`, `)`, `#`）的预测分析表 $M$ 中。',
    ],
    referenceAnswer:
      '### 1. 计算 $\\text{FIRST}$ 与 $\\text{FOLLOW}$ 集合\n' +
      '- $\\text{FIRST}(F) = \\{ (, \\ i \\}$，$\\text{FOLLOW}(F) = \\{ *, \\ +, \\ ), \\ \\# \\}$\n' +
      '- $\\text{FIRST}(T\') = \\{ *, \\ \\varepsilon \\}$，$\\text{FOLLOW}(T\') = \\{ +, \\ ), \\ \\# \\}$\n' +
      '- $\\text{FIRST}(T) = \\{ (, \\ i \\}$，$\\text{FOLLOW}(T) = \\{ +, \\ ), \\ \\# \\}$\n' +
      '- $\\text{FIRST}(E\') = \\{ +, \\ \\varepsilon \\}$，$\\text{FOLLOW}(E\') = \\{ ), \\ \\# \\}$\n' +
      '- $\\text{FIRST}(E) = \\{ (, \\ i \\}$，$\\text{FOLLOW}(E) = \\{ ), \\ \\# \\}$\n\n' +
      '### 2. 构造 LL(1) 预测分析表 $M[A, a]$\n\n' +
      '| 非终结符 | `i` | `+` | `*` | `(` | `)` | `#` |\n' +
      '| :---: | :---: | :---: | :---: | :---: | :---: | :---: |\n' +
      '| **$E$** | $E \\to TE\'$ | | | $E \\to TE\'$ | | |\n' +
      '| **$E\'$** | | $E\' \\to +TE\'$ | | | $E\' \\to \\varepsilon$ | $E\' \\to \\varepsilon$ |\n' +
      '| **$T$** | $T \\to FT\'$ | | | $T \\to FT\'$ | | |\n' +
      '| **$T\'$** | | $T\' \\to \\varepsilon$ | $T\' \\to *FT\'$ | | $T\' \\to \\varepsilon$ | $T\' \\to \\varepsilon$ |\n' +
      '| **$F$** | $F \\to i$ | | | $F \\to (E)$ | | |\n\n' +
      '表中所有非空单元格均至多只有一条产生式，无任何多重入口冲突。',
    keyPoints: [
      '准确求出 E、E\'、T、T\'、F 的 FIRST 集与 FOLLOW 集',
      '正确将 E\' -> ε 填入 FOLLOW(E\') = { ), # } 列',
      '正确将 T\' -> ε 填入 FOLLOW(T\') = { +, ), # } 列',
      '完整填写 5 行 × 6 列预测分析表且无冲突',
    ],
  },
  {
    id: 'comp-05-q10',
    course: 'compiler',
    chapterSlug: '05-top-down',
    chapterTitle: CHAPTER_TITLE_MAP['05-top-down'],
    source: '经典综合大题',
    category: 'LL(1) 全流程与符号栈推导演算',
    kind: 'open',
    question:
      '给定算术表达式文法 $G[E]$（以 `id` 为标识符终结符、以 `$` 为输入结束界符）：\n1. 消除该文法的所有直接左递归，写出改写后的文法 $G\'[E]$；\n2. 列出各非终结符的 $\\text{First}$ / $\\text{Follow}$ 集，并计算全部产生式的 $\\text{Select}$ 集合以证明 $G\'[E]$ 为 LL(1) 文法；\n3. 给出输入串 `id + id * id` 在 LL(1) 预测分析表驱动下的完整单步符号栈推导演算序列。',
    codeBlock: {
      lang: 'text',
      code: 'E -> E + T | T\nT -> T * F | F\nF -> ( E ) | id',
    },
    relatedKnowledge: [
      {
        title: 'LL(1) 预测分析全流程专题',
        summary:
          '完整 LL(1) 流水线包含：消除左递归 / 提取左公因子 $\\to$ 求 $\\text{First}/\\text{Follow}/\\text{Select}$ $\\to$ 判定无冲突并填表 $\\to$ 栈驱动分析（栈顶非终结符查表展开逆序压栈，栈顶终结符匹配弹出）。',
        linkLabel: '查看经典综合大题',
        linkHref: '/compiler/review/05-classic-problems/',
      },
    ],
    thinkingGuide: [
      '先改写 $E$ 和 $T$ 的左递归得到 $E, E\', T, T\', F$ 共 8 条产生式。',
      '逐一写出每条产生式的 $\\text{Select}$ 集并验证同左部 $\\text{Select}$ 两两不相交。',
      '驱动栈初始化为 `$ E`，输入缓冲区为 `id + id * id $`；每次查表将产生式右部**逆序**压栈，遇到终结符与当前输入匹配后同步推进，直至栈与输入均只剩 `$` 接受。',
    ],
    referenceAnswer:
      '### 第一步：消除直接左递归\n' +
      '- $E \\to T E\'$\n' +
      '- $E\' \\to + T E\' \\mid \\varepsilon$\n' +
      '- $T \\to F T\'$\n' +
      '- $T\' \\to * F T\' \\mid \\varepsilon$\n' +
      '- $F \\to ( E ) \\mid id$\n\n' +
      '### 第二步：$\\text{First}$、$\\text{Follow}$ 与 $\\text{Select}$ 集合判定\n' +
      '1. **$\\text{First}$ 与 $\\text{Follow}$ 集合**：\n' +
      '   - $\\text{First}(E) = \\text{First}(T) = \\text{First}(F) = \\{ (, \\ id \\}$；$\\text{First}(E\') = \\{ +, \\ \\varepsilon \\}$；$\\text{First}(T\') = \\{ *, \\ \\varepsilon \\}$。\n' +
      '   - $\\text{Follow}(E) = \\text{Follow}(E\') = \\{ ), \\ \\$ \\}$；$\\text{Follow}(T) = \\text{Follow}(T\') = \\{ +, \\ ), \\ \\$ \\}$；$\\text{Follow}(F) = \\{ *, \\ +, \\ ), \\ \\$ \\}$。\n' +
      '2. **$\\text{Select}$ 集合与冲突检查**：\n' +
      '   - $\\text{Select}(E \\to T E\') = \\{ (, \\ id \\}$\n' +
      '   - $\\text{Select}(E\' \\to + T E\') = \\{ + \\}$，$\\text{Select}(E\' \\to \\varepsilon) = \\text{Follow}(E\') = \\{ ), \\ \\$ \\}$ $\\implies$ 交集为 $\\varnothing$\n' +
      '   - $\\text{Select}(T \\to F T\') = \\{ (, \\ id \\}$\n' +
      '   - $\\text{Select}(T\' \\to * F T\') = \\{ * \\}$，$\\text{Select}(T\' \\to \\varepsilon) = \\text{Follow}(T\') = \\{ +, \\ ), \\ \\$ \\}$ $\\implies$ 交集为 $\\varnothing$\n' +
      '   - $\\text{Select}(F \\to (E)) = \\{ ( \\}$，$\\text{Select}(F \\to id) = \\{ id \\}$ $\\implies$ 交集为 $\\varnothing$\n' +
      '   各同左部产生式 $\\text{Select}$ 集均互不相交，故 $G\'[E]$ **是 LL(1) 文法**。\n\n' +
      '### 第三步：输入串 `id + id * id` 的单步符号栈推导演算（共 17 步）\n\n' +
      '| 步骤 | 分析栈内容（栈底在左） | 剩余输入串 | 所用产生式 / 动作 |\n' +
      '| :---: | :--- | :--- | :--- |\n' +
      '| 1 | `$ E` | `id + id * id $` | $E \\to T E\'$ |\n' +
      '| 2 | `$ E\' T` | `id + id * id $` | $T \\to F T\'$ |\n' +
      '| 3 | `$ E\' T\' F` | `id + id * id $` | $F \\to id$ |\n' +
      '| 4 | `$ E\' T\' id` | `id + id * id $` | 匹配 `id`（弹出并前移） |\n' +
      '| 5 | `$ E\' T\'` | `+ id * id $` | $T\' \\to \\varepsilon$ |\n' +
      '| 6 | `$ E\'` | `+ id * id $` | $E\' \\to + T E\'$ |\n' +
      '| 7 | `$ E\' T +` | `+ id * id $` | 匹配 `+`（弹出并前移） |\n' +
      '| 8 | `$ E\' T` | `id * id $` | $T \\to F T\'$ |\n' +
      '| 9 | `$ E\' T\' F` | `id * id $` | $F \\to id$ |\n' +
      '| 10 | `$ E\' T\' id` | `id * id $` | 匹配 `id`（弹出并前移） |\n' +
      '| 11 | `$ E\' T\'` | `* id $` | $T\' \\to * F T\'$ |\n' +
      '| 12 | `$ E\' T\' F *` | `* id $` | 匹配 `*`（弹出并前移） |\n' +
      '| 13 | `$ E\' T\' F` | `id $` | $F \\to id$ |\n' +
      '| 14 | `$ E\' T\' id` | `id $` | 匹配 `id`（弹出并前移） |\n' +
      '| 15 | `$ E\' T\'` | `$` | $T\' \\to \\varepsilon$ |\n' +
      '| 16 | `$ E\'` | `$` | $E\' \\to \\varepsilon$ |\n' +
      '| 17 | `$` | `$` | **接受（Accept）** |',
    keyPoints: [
      '正确消除左递归并求得 5 个非终结符的 First 与 Follow 集',
      '计算全部 8 条产生式的 Select 集并严格证明两两不相交',
      '正确写出逆序压栈过程及关键 ε 归结步骤（第 5、15、16 步）',
      '完整跟踪 17 步符号栈变化直到 Accept',
    ],
  },
  {
    id: 'comp-05-q11',
    course: 'compiler',
    chapterSlug: '05-top-down',
    chapterTitle: CHAPTER_TITLE_MAP['05-top-down'],
    source: '讲义思考题',
    category: '自顶向下分析与直接左递归',
    kind: 'open',
    question:
      '自顶向下语法分析的核心思想是从开始符号出发寻找最左推导以匹配输入串。试分析：为什么带有回溯的试探法与直接左递归会在工程上引发严重隐患？并给出消除直接左递归的一般变换公式与原理解释。',
    relatedKnowledge: [
      {
        title: '自顶向下核心障碍：回溯与左递归',
        summary:
          '选错分支引发回溯会造成指数级时间开销并破坏语义动作单遍执行；左递归则会使最左推导在不消耗输入的前提下无限循环。',
        linkLabel: '查看第 05 讲',
        linkHref: '/compiler/05-top-down/',
      },
    ],
    thinkingGuide: [
      '分别说明“分支回溯”的代价（指数爆炸、回退已执行词法/语义状态）与“左递归”的代价（无限推导/栈溢出）。',
      '写出一般形式 $P \\to P\\alpha_1 \\mid \\dots \\mid P\\alpha_m \\mid \\beta_1 \\mid \\dots \\mid \\beta_n$ 改写公式。',
      '说明为什么改写后的右递归能打破死循环。',
    ],
    referenceAnswer:
      '### 1. 回溯与左递归的两大隐患\n' +
      '- **盲目试探回溯**：当同一非终结符存在多条候选产生式时，若不借助前瞻集合预先判别而盲目试探，失败后必须回退输入指针、撤销语法树节点乃至语义动作，最坏时间复杂度退化为指数级 $O(2^n)$。\n' +
      '- **左递归死循环**：形如 $A \\Rightarrow^+ A\\alpha$ 的推导会使最左非终结符始终是 $A$ 本身，自顶向下分析器在未消耗任何输入 Token 的情况下无限递归展开 $A$，迅速耗尽调用栈（Stack Overflow）。\n\n' +
      '### 2. 直接左递归的一般消除公式\n' +
      '设产生式集为（各 $\\beta_j$ 均不以 $A$ 开头）：\n' +
      '$$A \\to A\\alpha_1 \\mid A\\alpha_2 \\mid \\dots \\mid A\\alpha_m \\mid \\beta_1 \\mid \\beta_2 \\mid \\dots \\mid \\beta_n$$\n' +
      '引入新非终结符 $A\'$，改写为等价的右递归形式：\n' +
      '$$A \\to \\beta_1 A\' \\mid \\beta_2 A\' \\mid \\dots \\mid \\beta_n A\'$$\n' +
      '$$A\' \\to \\alpha_1 A\' \\mid \\alpha_2 A\' \\mid \\dots \\mid \\alpha_m A\' \\mid \\varepsilon$$\n\n' +
      '### 3. 变换本质\n' +
      '改写强制要求先匹配某个非左递归前缀 $\\beta_j$（推进输入位置），随后再通过 $A\'$ 向右循环展开零次或多次 $\\alpha_i$，从而既维持等价语言集合，又彻底根除了原地死循环。',
    keyPoints: [
      '指出回溯导致指数时间复杂度与语义撤销困难',
      '指出左递归导致不消耗输入的无限推导死循环',
      '准确写出一般化多候选直接左递归消除公式',
    ],
  },
  {
    id: 'comp-05-q12',
    course: 'compiler',
    chapterSlug: '05-top-down',
    chapterTitle: CHAPTER_TITLE_MAP['05-top-down'],
    source: '讲义思考题',
    category: '间接左递归消除算法',
    kind: 'open',
    question:
      '当文法中不存在 $A \\to A\\alpha$ 形式的直接左递归，却存在形如 $S \\to A a \\mid b$、$A \\to S c \\mid d$ 的跨符号间接左递归时，为什么仅套用直接左递归公式无法消除？请完整陈述通用间接左递归消除算法的步骤与注意事项。',
    relatedKnowledge: [
      {
        title: '消除全部左递归的标准算法',
        summary:
          '通过为非终结符规定全序 $A_1, \\dots, A_n$ 并严格按序向前代入，可把一切环状间接左递归必然化归为某个 $A_i$ 上的直接左递归予以消去。',
        linkLabel: '查看算法速查',
        linkHref: '/compiler/algorithms-reference/',
      },
    ],
    thinkingGuide: [
      '说明直接公式只看单一非终结符自身右部首符号，看不见多步间接回路 $S \\Rightarrow Aa \\Rightarrow Sca$。',
      '完整写出外层循环 $i = 1..n$、内层循环 $j = 1..i-1$ 代入展开与直接消去步骤。',
      '说明前置要求（无 $\\varepsilon$-环、无单一生成环 $A \\Rightarrow^+ A$）及后置步骤（清除不可达非终结符）。',
    ],
    referenceAnswer:
      '### 1. 直接公式失效的原因\n' +
      '直接左递归消除公式只能识别单步形式 $P \\to P\\alpha$；而间接左递归跨越多个非终结符形成环路（如 $S \\Rightarrow A a \\Rightarrow S c a$），单看每条产生式都看不到自身位于首部，直接公式无从下手。\n\n' +
      '### 2. 通用左递归消除算法\n' +
      '假设文法不含环推导 $A \\Rightarrow^+ A$ 且不含 $\\varepsilon$ 产生式（若含 $\\varepsilon$ 需先预处理或谨慎保证不产生新环）：\n' +
      '1. **全序编号**：将所有非终结符按任意选定次序排成序列 $A_1, A_2, \\dots, A_n$。\n' +
      '2. **逐个消解（外层 $i = 1$ 到 $n$）**：\n' +
      '   - **向前代入（内层 $j = 1$ 到 $i - 1$）**：把 $A_i$ 中每条形如 $A_i \\to A_j \\gamma$ 的产生式替换为所有 $A_i \\to \\delta_1\\gamma \\mid \\delta_2\\gamma \\mid \\dots \\mid \\delta_k\\gamma$，其中 $A_j \\to \\delta_1 \\mid \\dots \\mid \\delta_k$ 是 $A_j$ 当前的全部产生式。\n' +
      '   - **消除直接左递归**：此时回路必然在 $A_i$ 上暴露为直接左递归，套用直接公式消除 $A_i$ 的所有直接左递归。\n' +
      '3. **不可达符号清理**：由于高位非终结符可能已被完全替换消解，删除从开始符号出发不再可达的冗余非终结符与产生式。\n\n' +
      '> **注意**：不同排序 $A_1, \\dots, A_n$ 会产生形式繁简不同的等价文法，但均无左递归且生成的语言完全一致。',
    keyPoints: [
      '阐明间接回路跨多条产生式导致单步公式无法直接适用',
      '准确写出全序编号 + 内层 j < i 替换 + 消除 A_i 直接左递归的算法结构',
      '指出前置无环前提与后置删除不可达产生式步骤',
    ],
  },
  {
    id: 'comp-05-q13',
    course: 'compiler',
    chapterSlug: '05-top-down',
    chapterTitle: CHAPTER_TITLE_MAP['05-top-down'],
    source: '讲义思考题',
    category: '递归下降子程序构造',
    kind: 'open',
    question:
      '递归下降分析法（Recursive-Descent Parsing）是手写前端编译器最常用的技术。请阐述其整体程序架构，并总结从上下文无关文法产生式到程序代码的系统化机械映射规则。',
    relatedKnowledge: [
      {
        title: '手写递归下降分析器模板',
        summary:
          '每个非终结符对应一个递归过程/函数，依托词法分析器的 `lookahead`（`SYM`）与 `match(t)` 原语完成预测分支与终结符消费。',
        linkLabel: '查看第 05 讲',
        linkHref: '/compiler/05-top-down/',
      },
    ],
    thinkingGuide: [
      '描述整体架构：全局变量 `lookahead`（当前 Token）、辅助函数 `match(expected)`，以及“一非终结符一函数”。',
      '逐一列出右部元素的映射：终结符 `a`、非终结符 `B`、顺序拼接、多候选 `switch/if-else`（按 $\\text{SELECT}$ 集派发）、可空 $\\varepsilon$ 分支（结合 $\\text{FOLLOW}$ 检查）。',
      '可简述扩充 BNF（`{α}` 映射为 `while` 循环）的工程优化效果。',
    ],
    referenceAnswer:
      '### 1. 递归下降的核心架构\n' +
      '- 为文法中的**每一个非终结符 $A$** 编写一个独立的分析函数 `parse_A()`，函数之间按产生式引用关系相互递归调用，运行期隐式利用系统调用栈模拟分析栈。\n' +
      '- 维护当前前瞻词法单元 `lookahead` 及匹配原语 `match(t)`：若 `lookahead == t` 则消费并读取下一 Token，否则触发 `syntax_error()`。\n\n' +
      '### 2. 产生式到代码的机械映射规则\n' +
      '1. **顺序拼接 $A \\to X_1 X_2 \\dots X_k$**：按从左到右顺序生成语句序列。\n' +
      '2. **遇到终结符 $a$**：生成 `match(a)`。\n' +
      '3. **遇到非终结符 $B$**：生成函数调用 `parse_B()`。\n' +
      '4. **遇到多分支 $A \\to \\alpha_1 \\mid \\alpha_2 \\mid \\dots \\mid \\alpha_m$**：计算各分支的 $\\text{SELECT}(A \\to \\alpha_i)$，使用 `if-else` 或 `switch(lookahead)` 分派到对应候选体代码；若均不匹配则报语法错。\n' +
      '5. **遇到空产生式 $A \\to \\varepsilon$**：当 `lookahead` 属于 $\\text{FOLLOW}(A)$ 时不消耗输入直接 `return`；若不属于任何合法前瞻或后继符则报错。\n' +
      '6. **EBNF 闭包的循环优化**：形如 $A\' \\to (+ T)^*$ 的右递归结构可直接改写为 `while (lookahead == \'+\') { match(\'+\'); parse_T(); }`，消除深层尾递归调用开销。',
    keyPoints: [
      '说明“每个非终结符对应一个递归函数”及 match/lookahead 核心原语',
      '覆盖终结符、非终结符、顺序序列、多分支 SELECT 分派 4 种基础映射',
      '说明 ε 产生式结合 FOLLOW 集的判断及 EBNF while 循环优化',
    ],
  },
  {
    id: 'comp-05-q14',
    course: 'compiler',
    chapterSlug: '05-top-down',
    chapterTitle: CHAPTER_TITLE_MAP['05-top-down'],
    source: '讲义思考题',
    category: '递归下降文法前置条件',
    kind: 'open',
    question:
      '在构造无回溯的确定性递归下降分析器之前，必须确保输入文法满足哪两项关键前置条件？若文法违背了这两项条件，分析器会出现什么故障，又应通过什么文法变换加以消除？',
    relatedKnowledge: [
      {
        title: '提取左公因子（Left Factoring）',
        summary:
          '将 $A \\to \\alpha\\beta_1 \\mid \\alpha\\beta_2 \\mid \\gamma$ 改写为 $A \\to \\alpha A\' \\mid \\gamma$ 与 $A\' \\to \\beta_1 \\mid \\beta_2$，推迟分支决策直到匹配完公共前缀 $\\alpha$。',
        linkLabel: '查看第 05 讲',
        linkHref: '/compiler/05-top-down/',
      },
    ],
    thinkingGuide: [
      '第一条件：无任何左递归（直接或间接），否则运行期无限递归爆栈。',
      '第二条件：消除公共左因子（各候选式 $\\text{SELECT}$ 集合两两不相交），否则仅凭 1 个前瞻符无法决定分支。',
      '给出消除方法：左递归消除算法 + 提取左公因子变换。',
    ],
    referenceAnswer:
      '### 1. 两项核心前置条件\n' +
      '无回溯的递归下降分析器本质上是代码化的 LL(1) 分析器，因此文法必须满足：\n' +
      '1. **无左递归**（既不能有直接左递归，也不能有间接左递归）；\n' +
      '2. **无公共左前缀（满足 LL(1) 条件）**：同一非终结符的所有候选式对应的 $\\text{SELECT}$ 集合必须两两不相交。\n\n' +
      '### 2. 违背条件的故障表现\n' +
      '- **违背条件 1（含左递归）**：`parse_A()` 在未读入新 Token 前再次调用 `parse_A()`，导致运行时**无限递归与栈溢出**。\n' +
      '- **违背条件 2（存在左公因子或 $\\text{SELECT}$ 冲突）**：例如 $S \\to \\text{if } E \\text{ then } S \\mid \\text{if } E \\text{ then } S \\text{ else } S$，面对单个前瞻符 `if` 无法判断选哪条分支，从而引发**误判拒识或被迫引入指数代价的回溯**。\n\n' +
      '### 3. 对应消除策略\n' +
      '- 针对左递归：执行**直接与间接左递归消除算法**；\n' +
      '- 针对公共左前缀：执行**提取左公因子（Left Factoring）**，如将 $A \\to \\alpha\\beta_1 \\mid \\alpha\\beta_2$ 改写为 $A \\to \\alpha A\'$ 与 $A\' \\to \\beta_1 \\mid \\beta_2$，将分支选择延迟到公共前缀 $\\alpha$ 消费完毕之后。（注：如悬空 `else` 等本质歧义或非 LL(1) 构造即使提取公因子仍可能有冲突，需借助约定如就近匹配或改用 LR 分析。）',
    keyPoints: [
      '明确列举“无直接/间接左递归”和“候选式 SELECT 集两两不相交（提取左公因子）”',
      '指出对应故障：无限递归爆栈 vs 分支二义性误判/回溯',
      '给出消除方案：左递归消除 + 提取左公因子变换',
    ],
  },
  {
    id: 'comp-05-q15',
    course: 'compiler',
    chapterSlug: '05-top-down',
    chapterTitle: CHAPTER_TITLE_MAP['05-top-down'],
    source: '讲义思考题',
    category: 'FIRST 与 FOLLOW 集合计算',
    kind: 'open',
    question:
      '请系统阐述上下文无关文法中 $\\text{FIRST}(X)$ 与 $\\text{FOLLOW}(A)$ 集合的固定点递推计算法则，并从语义上解释：为什么 $\\varepsilon$ 可以出现在 $\\text{FIRST}$ 集合中，却绝对不会出现在 $\\text{FOLLOW}$ 集合中？',
    relatedKnowledge: [
      {
        title: 'FIRST / FOLLOW 计算四准则',
        summary:
          '计算 $\\text{FIRST}(Y_1 Y_2 \\dots Y_k)$ 时逐项传递非 $\\varepsilon$ 元素，仅当全部符号均可空时才加入 $\\varepsilon$；计算 $\\text{FOLLOW}$ 时注意始符入 $\\$$、紧随非空首符、以及右部末尾（或后缀可空时）父左部透传。',
        linkLabel: '查看算法速查',
        linkHref: '/compiler/algorithms-reference/',
      },
    ],
    thinkingGuide: [
      '准确分条写出 $\\text{FIRST}(X)$ 和句型串 $\\text{FIRST}(\\alpha)$ 的计算法则（特别强调 Nullable 符号截断与穿透逻辑）。',
      '准确分条写出 $\\text{FOLLOW}(A)$ 的 3 条法则（始符 `$`、$B \\to \\alpha A \\beta$ 注入 $\\text{FIRST}(\\beta) \\setminus \\{\\varepsilon\\}$、$\\beta$ 为空或 $\\beta \\Rightarrow^* \\varepsilon$ 时注入 $\\text{FOLLOW}(B)$）。',
      '从两者的集合元素定义域对比解释 $\\varepsilon$ 的去留原因。',
    ],
    referenceAnswer:
      '### 1. $\\text{FIRST}$ 集合计算法则（反复迭代直至不再增大）\n' +
      '- 若 $X$ 为终结符，则 $\\text{FIRST}(X) = \\{X\\}$。\n' +
      '- 若有产生式 $X \\to \\varepsilon$，将 $\\varepsilon$ 加入 $\\text{FIRST}(X)$。\n' +
      '- 若有产生式 $X \\to Y_1 Y_2 \\dots Y_k$：将 $\\text{FIRST}(Y_1) \\setminus \\{\\varepsilon\\}$ 加入 $\\text{FIRST}(X)$；若对前 $i-1$ 个符号均满足 $\\varepsilon \\in \\text{FIRST}(Y_1), \\dots, \\text{FIRST}(Y_{i-1})$，则继续把 $\\text{FIRST}(Y_i) \\setminus \\{\\varepsilon\\}$ 加入 $\\text{FIRST}(X)$；若全部 $Y_1 \\dots Y_k$ 均可空，才把 $\\varepsilon$ 加入 $\\text{FIRST}(X)$。\n\n' +
      '### 2. $\\text{FOLLOW}$ 集合计算法则（反复迭代直至不再增大）\n' +
      '- 对开始符号 $S$，初始化将输入结束符 $\\$$ 加入 $\\text{FOLLOW}(S)$。\n' +
      '- 若存在产生式 $B \\to \\alpha A \\beta$，将 $\\text{FIRST}(\\beta) \\setminus \\{\\varepsilon\\}$ 加入 $\\text{FOLLOW}(A)$。\n' +
      '- 若存在产生式 $B \\to \\alpha A$，或存在 $B \\to \\alpha A \\beta$ 且 $\\beta \\Rightarrow^* \\varepsilon$（即 $\\varepsilon \\in \\text{FIRST}(\\beta)$），则将 $\\text{FOLLOW}(B)$ 全部加入 $\\text{FOLLOW}(A)$。\n\n' +
      '### 3. 为什么 $\\varepsilon$ 只在 $\\text{FIRST}$ 中而不在 $\\text{FOLLOW}$ 中\n' +
      '$\\text{FIRST}(X)$ 刻画的是“$X$ 能推导出的串的首符号（含自身完全消空即 $\\varepsilon$ 这一事实）”，用于判断是否可能发生空推导；而 $\\text{FOLLOW}(A)$ 刻画的是“所有合法句型中能**紧跟在 $A$ 右侧出现的终结符（或界符 $\\$$）**”。空串 $\\varepsilon$ 并非真实输入终结符，句型中即使跳过空串也必然由后继的真实终结符或 $\\$$ 来顶替，因此 $\\text{FOLLOW}$ 集中永远只包含终结符和 $\\$$，绝不含 $\\varepsilon$。',
    keyPoints: [
      '完整列出 FIRST 的 Nullable 逐位穿透规则',
      '完整列出 FOLLOW 的始符界符、紧随 FIRST 去 ε、右端可空透传三条法则',
      '准确解释 ε 代表“推导为空”而非“紧跟的真实终结符”',
    ],
  },
  {
    id: 'comp-05-q16',
    course: 'compiler',
    chapterSlug: '05-top-down',
    chapterTitle: CHAPTER_TITLE_MAP['05-top-down'],
    source: '讲义思考题',
    category: 'SELECT 集与 LL(1) 判定准则',
    kind: 'open',
    question:
      '请定义产生式 $A \\to \\alpha$ 的 $\\text{SELECT}$ 集合（分右部是否可空两种情况），并证明“同一非终结符所有产生式的 $\\text{SELECT}$ 集两两不相交”与“LL(1) 预测分析表 $M[A, a]$ 无多重定义冲突”之间的等价性。',
    relatedKnowledge: [
      {
        title: 'LL(1) 判定与冲突排查',
        summary:
          '$\\text{SELECT}$ 集本质上就是产生式 $A \\to \\alpha$ 在预测分析表第 $A$ 行中将被填入的所有列集合。',
        linkLabel: '查看第 05 讲',
        linkHref: '/compiler/05-top-down/',
      },
    ],
    thinkingGuide: [
      '给出 $\\text{SELECT}(A \\to \\alpha)$ 的分段定义（$\\alpha \\not\\Rightarrow^* \\varepsilon$ vs $\\alpha \\Rightarrow^* \\varepsilon$）。',
      '将分析表填表规则与 $\\text{SELECT}$ 集建立一一对应：产生式 $A \\to \\alpha$ 填入单元格 $M[A, a]$ 当且仅当 $a \\in \\text{SELECT}(A \\to \\alpha)$。',
      '由此立即推出：两产生式同时落入同一单元格 $M[A, a]$ 当且仅当 $a \\in \\text{SELECT}(A \\to \\alpha) \\cap \\text{SELECT}(A \\to \\beta)$。',
    ],
    referenceAnswer:
      '### 1. $\\text{SELECT}$ 集合的形式定义\n' +
      '对于产生式 $A \\to \\alpha$：\n' +
      '- **若 $\\alpha \\not\\Rightarrow^* \\varepsilon$**（即 $\\varepsilon \\notin \\text{FIRST}(\\alpha)$）：\n' +
      '  $$\\text{SELECT}(A \\to \\alpha) = \\text{FIRST}(\\alpha)$$\n' +
      '- **若 $\\alpha \\Rightarrow^* \\varepsilon$**（即 $\\varepsilon \\in \\text{FIRST}(\\alpha)$）：\n' +
      '  $$\\text{SELECT}(A \\to \\alpha) = (\\text{FIRST}(\\alpha) \\setminus \\{\\varepsilon\\}) \\cup \\text{FOLLOW}(A)$$\n\n' +
      '### 2. 两条 LL(1) 判定准则的等价性证明\n' +
      '根据 LL(1) 预测分析表构造算法，一条产生式 $A \\to \\alpha$ 被填入 $M[A, a]$ 单元格中，**当且仅当**：\n' +
      '1. $a \\in \\text{FIRST}(\\alpha) \\setminus \\{\\varepsilon\\}$；或\n' +
      '2. $\\varepsilon \\in \\text{FIRST}(\\alpha)$ 且 $a \\in \\text{FOLLOW}(A)$。\n\n' +
      '这恰恰就是 $a \\in \\text{SELECT}(A \\to \\alpha)$ 的定义！因此，产生式 $A \\to \\alpha$ 在表中占据的列集合恰好就是 $\\text{SELECT}(A \\to \\alpha)$。\n\n' +
      '由此可得：某个单元格 $M[A, a]$ 出现两条不同产生式 $A \\to \\alpha$ 与 $A \\to \\beta$ 的多重定义冲突，**当且仅当**终结符 $a$ 同时属于 $\\text{SELECT}(A \\to \\alpha)$ 和 $\\text{SELECT}(A \\to \\beta)$，即两集合交集非空。\n' +
      '因此：**预测分析表无任何多重定义 $\\iff$ 任意同左部产生式的 $\\text{SELECT}$ 集合两两不相交 $\\iff$ 文法是 LL(1) 文法**。',
    keyPoints: [
      '准确写出 α 不可空与 α 可空两种情况的 SELECT 集公式',
      '点明 M[A, a] 填入 A -> α 当且仅当 a ∈ SELECT(A -> α)',
      '严谨推导单元格无冲突与 SELECT 集合两两交集为空的充要等价性',
    ],
  },

  // ============================================================================
  // 06-bottom-up：自底向上分析与 LR（5 单选 + 7 开放 = 12 题）
  // ============================================================================
  {
    id: 'comp-06-q01',
    course: 'compiler',
    chapterSlug: '06-bottom-up',
    chapterTitle: CHAPTER_TITLE_MAP['06-bottom-up'],
    source: '课程精讲自测',
    category: 'SLR(1) 冲突消解机制',
    kind: 'single',
    question:
      'SLR(1) 分析器在某个项目集状态中面临归约项目 $A \\to \\alpha\\cdot$ 时，根据什么条件决定是否执行归约？',
    options: [
      '仅当当前下一个输入符号 $a$ 属于 $\\text{FOLLOW}(A)$ 时，才执行归约动作。',
      '仅当当前下一个输入符号 $a$ 属于 $\\text{FIRST}(\\alpha)$ 时，才执行归约动作。',
      '无需任何条件，只要圆点在末尾就强制执行归约。',
    ],
    answer: 0,
    explanation:
      '选项 A 正确：SLR(1) 在 LR(0) 基础上借用归约产生式左部非终结符 $A$ 的全局 $\\text{FOLLOW}(A)$ 集合作为 1 位前瞻过滤条件，只有当当前输入符 $a \\in \\text{FOLLOW}(A)$ 时才按 $A \\to \\alpha$ 归约，从而避免对非法后继符盲目归约。选项 B 错误：$\\alpha$ 已经完全位于栈顶，应考察栈内即将归约出的 $A$ 之后允许出现什么符号（即 $\\text{FOLLOW}(A)$）。选项 C 是 LR(0) 的无条件归约方式。',
    relatedKnowledge: [
      {
        title: 'SLR(1) 分析表构造法则',
        summary:
          '对于归约项目 $A \\to \\alpha\\cdot$（$A \\ne S\'$），仅在所有 $a \\in \\text{FOLLOW}(A)$ 的列填 `reduce A -> α`，而不是整行全填。',
        linkLabel: '查看第 06 讲',
        linkHref: '/compiler/06-bottom-up/',
      },
    ],
  },
  {
    id: 'comp-06-q02',
    course: 'compiler',
    chapterSlug: '06-bottom-up',
    chapterTitle: CHAPTER_TITLE_MAP['06-bottom-up'],
    source: '课程精讲自测',
    category: 'LALR(1) 合并同心项定理',
    kind: 'single',
    question:
      '把一个原本无冲突的规范 LR(1) 分析表合并同心项目集得到 LALR(1) 分析表时，关于可能新引入的冲突，下列陈述完全正确的是：',
    options: [
      '绝不会引入新的“移进-归约”冲突，但可能因展望符取并集而产生新的“归约-归约”冲突。',
      '既可能引入新的“移进-归约”冲突，也可能引入新的“归约-归约”冲突。',
      '绝不会产生任何新冲突，LALR(1) 的识别能力与规范 LR(1) 完全等价。',
    ],
    answer: 0,
    explanation:
      '选项 A 正确（合并同心项经典定理）：同心项目集的核心产生式与圆点位置完全相同，仅展望符不同。移进动作完全由圆点后的终结符决定，合并后移进边不变；若某移进符 $a$ 与归约项冲突，必然要求合并前已有某状态的该归约项带展望符 $a$，从而在规范 LR(1) 中就已冲突，因此**绝不会凭空产生移进-归约冲突**。相反，两个不同产生式的归约项在不同上下文原本展望符互不相交，合并后展望符集合取并集可能产生交集重叠，进而**诱发新的归约-归约冲突**。因此 LALR(1) 状态数缩减回 LR(0) 规模，能力严格介于 SLR(1) 与 LR(1) 之间。',
    relatedKnowledge: [
      {
        title: 'LR(0) / SLR(1) / LALR(1) / LR(1) 谱系对比',
        summary:
          '表达能力：$\\text{LR(0)} \\subset \\text{SLR(1)} \\subset \\text{LALR(1)} \\subset \\text{LR(1)}$；状态数量：$\\text{LR(0)} = \\text{SLR(1)} = \\text{LALR(1)} \\ll \\text{LR(1)}$。',
        linkLabel: '查看概念对比',
        linkHref: '/compiler/review/02-concepts/',
      },
    ],
  },
  {
    id: 'comp-06-q03',
    course: 'compiler',
    chapterSlug: '06-bottom-up',
    chapterTitle: CHAPTER_TITLE_MAP['06-bottom-up'],
    source: '课程精讲自测',
    category: '悬空 Else 冲突化解',
    kind: 'single',
    question:
      '在语法分析生成器（如 Bison/Yacc）中，当遇到著名的悬空 `else`（Dangling Else）导致的移进-归约冲突时，默认采用什么策略，对应什么语义？',
    options: [
      '采用“移进优先”策略，将 `else` 绑定到最近的内层未配对 `if` 上。',
      '采用“归约优先”策略，将 `else` 强制绑定到最外层 `if` 上。',
      '直接报错停止生成分析器，要求源语言必须加花括号。',
    ],
    answer: 0,
    explanation:
      '选项 A 正确：面对 `if (c1) if (c2) s1 • else s2` 的冲突状态，选择“移进 `else`”会让分析器继续完善内层的 `if-else` 完整语句，待内层归约后再归约外层 `if`，实现“就近匹配”。选项 B 归约优先则会过早闭合内层 `if`，导致 `else` 错误绑定到外层 `if`。选项 C 错误：Bison/Yacc 会报一条 warning，但默认以移进优先消解并成功生成可用分析表。',
  },
  {
    id: 'comp-06-q04',
    course: 'compiler',
    chapterSlug: '06-bottom-up',
    chapterTitle: CHAPTER_TITLE_MAP['06-bottom-up'],
    source: '复习精要自测',
    category: 'SLR(1) 移进-归约冲突消解',
    kind: 'single',
    question:
      '在 LR 分析中，当某项目集中同时包含移进项目 $A \\to \\alpha \\cdot a \\beta$ 和归约项目 $B \\to \\gamma \\cdot$ 时，SLR(1) 分析法是如何消解“移进-归约冲突”的？',
    options: [
      '检查移进终结符 $a$ 与 $\\text{FOLLOW}(B)$ 集：若 $\\{a\\} \\cap \\text{FOLLOW}(B) = \\varnothing$，则面对 $a$ 时移进，面对 $\\text{FOLLOW}(B)$ 中的符号时归约。',
      '强制默认移进优先，抛弃所有归约项。',
      '让分析栈弹出符号，回溯到前一个项目集重新决定。',
      '直接将该项目集分裂为两个独立的 DFA 状态。',
    ],
    answer: 0,
    explanation:
      '选项 A 正确：SLR(1) 用 $\\text{FOLLOW}(B)$ 精确限定了允许按 $B \\to \\gamma$ 归约的输入符号集合。只要所有移进项前导终结符集合与各归约项左部的 $\\text{FOLLOW}$ 集合互不相交（且不同归约项的 $\\text{FOLLOW}$ 集也互不相交），分析动作便唯一确定。选项 B 属于二义文法工程约定而非一般 SLR(1) 判定；选项 C、D 均非 SLR(1) 机制（状态分裂属于 LR(1) 引入局部展望符的结果）。',
  },
  {
    id: 'comp-06-q05',
    course: 'compiler',
    chapterSlug: '06-bottom-up',
    chapterTitle: CHAPTER_TITLE_MAP['06-bottom-up'],
    source: '课件随堂测试',
    category: '规范归约与栈内格局',
    kind: 'single',
    question:
      '对于句子，在规范归约过程中，栈内的符号串和扫描剩下的输入符号串构成了一个规范句型。下面哪种格局**不会**出现？',
    codeBlock: {
      lang: 'text',
      code: 'A: 栈内 [... X]       | 剩余输入 [a · 句柄 ·]   （句柄尚未移进栈顶）\nB: 栈内 [... 句]      | 剩余输入 [柄 · · ·]     （句柄部分已进栈顶，另一部分仍在输入中）\nC: 栈内 [... 句 柄]   | 剩余输入 [a · · ·]     （句柄完整位于栈顶，即将归约）\nD: 栈内 [... 句 柄 ·] | 剩余输入 [a · · ·]     （栈顶出现了句柄之后的符号 ·）',
    },
    options: [
      '栈内 `[... X]` | 剩余输入 `[a · 句柄 ·]`（句柄尚未移进栈顶）',
      '栈内 `[... 句]` | 剩余输入 `[柄 · · ·]`（句柄部分已进栈顶，另一部分仍在输入中）',
      '栈内 `[... 句 柄]` | 剩余输入 `[a · · ·]`（句柄完整位于栈顶，即将归约）',
      '栈内 `[... 句 柄 ·]` | 剩余输入 `[a · · ·]`（栈顶出现了句柄之后的符号 `·`）',
    ],
    answer: 3,
    explanation:
      '选项 D 正确（该格局绝不会出现）：规范归约是最右推导的逆过程，每一步都必须归约当前右句型的**句柄**（最左直接短语）。在从左向右移进扫描时，当句柄的最后一个符号刚被压入栈顶（即格局 C），句柄已经完整出现在栈顶且分析器必须**立即执行归约**，绝不允许越过句柄继续把其右边的符号 `·` 移进栈内！格局 A（句柄尚在前方输入串）、格局 B（正在把句柄逐步移入栈顶）、格局 C（句柄恰好位于栈顶待归约）均是活前缀移动过程中的合法中间格局。',
    relatedKnowledge: [
      {
        title: '活前缀（Viable Prefix）定理',
        summary:
          '规范句型的前缀只要不包含位于句柄右端的任何符号，就称为活前缀；栈内符号串始终构成当前规范句型的某个活前缀，绝不会越过句柄右边界。',
        linkLabel: '查看第 06 讲',
        linkHref: '/compiler/06-bottom-up/',
      },
    ],
  },
  {
    id: 'comp-06-q06',
    course: 'compiler',
    chapterSlug: '06-bottom-up',
    chapterTitle: CHAPTER_TITLE_MAP['06-bottom-up'],
    source: '经典综合大题',
    category: 'LR(0) / SLR(1) / LR(1) 冲突阶梯剖析',
    kind: 'open',
    question:
      '给定经典左值/右值赋值文法 $G[S]$（如下所示）：\n1. 写出拓广文法，构造完整的 LR(0) 项目集规范族；\n2. 指出存在冲突的状态，说明为什么该文法不是 LR(0) 文法；\n3. 计算相关非终结符的 $\\text{FOLLOW}$ 集，证明为什么 SLR(1) 仍无法解决该冲突；\n4. 说明 LR(1) 如何利用局部展望符在对应状态中彻底消除冲突。',
    codeBlock: {
      lang: 'text',
      code: '(1) S -> L = R\n(2) S -> R\n(3) L -> * R\n(4) L -> id\n(5) R -> L',
    },
    relatedKnowledge: [
      {
        title: '经典赋值文法 LR 分析体系剖解',
        summary:
          '该文法是证明 $\\text{SLR(1)} \\subsetneq \\text{LR(1)}$ 的教科书级反例：由于产生式 $S \\to L = R$ 与 $R \\to L$ 间的左部依赖关系，使得 `=` 进入了全局 $\\text{FOLLOW}(R)$，诱发 SLR(1) 伪冲突。',
        linkLabel: '查看经典综合大题',
        linkHref: '/compiler/review/05-classic-problems/',
      },
    ],
    thinkingGuide: [
      '先增广 $(0)\\ S\' \\to S$，从 $I_0 = \\text{CLOSURE}(\\{S\' \\to \\cdot S\\})$ 出发求全所有 10 个状态 $I_0 \\dots I_9$。',
      '重点观察状态 $I_2 = \\{ S \\to L \\cdot = R,\\ R \\to L \\cdot \\}$，分析 LR(0) 下的移进-归约冲突。',
      '求 $\\text{FOLLOW}(R)$ 时注意从 $S \\Rightarrow L = R \\Rightarrow * R = R$ 推导出的 `= ∈ FOLLOW(R)`！',
      '最后构造 LR(1) 初态与转移至 $I_2$ 的精确展望符集，比较 `[R -> L·, $]` 与移进符 `=`。',
    ],
    referenceAnswer:
      '### 第一步：拓广文法\n' +
      '引入唯一增广产生式 $(0)\\ S\' \\to S$。\n\n' +
      '### 第二步：构造 LR(0) 项目集规范族（共 10 个状态）\n' +
      '- **$I_0$**：$\\{ S\' \\to \\cdot S,\\ S \\to \\cdot L = R,\\ S \\to \\cdot R,\\ L \\to \\cdot * R,\\ L \\to \\cdot id,\\ R \\to \\cdot L \\}$\n' +
      '- **$I_1 = \\text{GO}(I_0, S)$**：$\\{ S\' \\to S \\cdot \\}$（接受状态）\n' +
      '- **$I_2 = \\text{GO}(I_0, L)$**：$\\{ S \\to L \\cdot = R,\\ R \\to L \\cdot \\}$\n' +
      '- **$I_3 = \\text{GO}(I_0, R)$**：$\\{ S \\to R \\cdot \\}$\n' +
      '- **$I_4 = \\text{GO}(I_0, *)$**：$\\{ L \\to * \\cdot R,\\ R \\to \\cdot L,\\ L \\to \\cdot * R,\\ L \\to \\cdot id \\}$\n' +
      '- **$I_5 = \\text{GO}(I_0, id)$**：$\\{ L \\to id \\cdot \\}$\n' +
      '- **$I_6 = \\text{GO}(I_2, =)$**：$\\{ S \\to L = \\cdot R,\\ R \\to \\cdot L,\\ L \\to \\cdot * R,\\ L \\to \\cdot id \\}$\n' +
      '- **$I_7 = \\text{GO}(I_4, R)$**：$\\{ L \\to * R \\cdot \\}$；$\\text{GO}(I_4, L) = I_8 = \\{ R \\to L \\cdot \\}$；$\\text{GO}(I_4, *) = I_4$；$\\text{GO}(I_4, id) = I_5$\n' +
      '- **$I_9 = \\text{GO}(I_6, R)$**：$\\{ S \\to L = R \\cdot \\}$；$\\text{GO}(I_6, L) = I_8$；$\\text{GO}(I_6, *) = I_4$；$\\text{GO}(I_6, id) = I_5$\n\n' +
      '### 第三步：LR(0) 与 SLR(1) 冲突分析\n' +
      '1. **非 LR(0) 文法**：状态 $I_2$ 同时包含移进项 $S \\to L \\cdot = R$ 与归约项 $R \\to L \\cdot$，存在**移进-归约冲突**，因此不是 LR(0) 文法。\n' +
      '2. **非 SLR(1) 文法**：计算 $\\text{FOLLOW}(R)$：\n' +
      '   - 由 $S\' \\to S$ 得 $\\$ \\in \\text{FOLLOW}(S)$；由 $S \\to R$ 得 $\\text{FOLLOW}(S) \\subseteq \\text{FOLLOW}(R)$，故 $\\$ \\in \\text{FOLLOW}(R)$；\n' +
      '   - 由 $S \\to L = R$ 与 $L \\to * R$（或句型 $* R = R$），可知终结符 `=` 可以紧跟在 $R$ 后面，即 $= \\in \\text{FOLLOW}(R)$！\n' +
      '   - 因此 $\\text{FOLLOW}(R) = \\{ =, \\ \\$ \\}$。\n' +
      '   - 在状态 $I_2$ 面临输入 `=` 时：移进项要求**移进（`s6`）**，而因 $= \\in \\text{FOLLOW}(R)$，SLR(1) 归约项同样要求按 $R \\to L$ **归约（`r5`）**！单元格 $(I_2, =)$ 依然冲突，故该文法**不是 SLR(1) 文法**。\n\n' +
      '### 第四步：LR(1) 局部展望符化解冲突\n' +
      '在 LR(1) 规范族构造中，初态 $I_0$ 里 $[R \\to \\cdot L, \\$]$ 仅由 $[S \\to \\cdot R, \\$]$ 闭包派生而来，其展望符严格限定为 `[$]`（因为此时栈底并没有 `*`）。\n' +
      '转移到对应状态 $I_2$ 后，其中项目为：\n' +
      '$$I_2^{\\text{LR(1)}} = \\{ [S \\to L \\cdot = R, \\ \\$], \\quad [R \\to L \\cdot, \\ \\$] \\}$$\n' +
      '- 当面临输入 `=` 时，只有 $[S \\to L \\cdot = R, \\$]$ 触发移进动作 `s6`；\n' +
      '- 归约项 $[R \\to L \\cdot, \\$]$ 仅在输入为 `$` 时才触发归约 `r5`，对 `=` 绝不归约。\n' +
      '移进-归约冲突彻底消除，因此该文法是合法的 **LR(1) 文法**。',
    keyPoints: [
      '完整列出 10 个 LR(0) 状态 $I_0 \\sim I_9$ 及其转移边',
      '定位冲突状态 $I_2$ 并阐明 LR(0) 移进-归约冲突原因',
      '正确算出 $\\text{FOLLOW}(R) = \\{ =, \\$ \\}$，证明 $(I_2, =)$ 在 SLR(1) 中仍冲突',
      '给出 LR(1) 下 $I_2$ 项目的精确展望符 $[R \\to L\\cdot, \\$]$ 并解释为何冲突消解',
    ],
  },
  {
    id: 'comp-06-q07',
    course: 'compiler',
    chapterSlug: '06-bottom-up',
    chapterTitle: CHAPTER_TITLE_MAP['06-bottom-up'],
    source: '讲义思考题',
    category: '规范归约与句柄定义',
    kind: 'open',
    question:
      '自底向上分析采用“移进-归约”框架并追求规范归约。请给出“规范归约”和“句柄（Handle）”的形式化定义与直观含义，并举例说明如果在归约时误选了一个非句柄的可归约短语，将会导致什么后果？',
    relatedKnowledge: [
      {
        title: '规范推导与句柄直观定位',
        summary:
          '在语法树中，句柄就是“最左边的那棵只有一层父子关系、所有叶节点尚留在当前句型中的简单子树”。',
        linkLabel: '查看第 06 讲',
        linkHref: '/compiler/06-bottom-up/',
      },
    ],
    thinkingGuide: [
      '明确规范归约是最右推导（规范推导）的严格逆过程。',
      '给出句柄定义：若 $S \\Rightarrow^*_{\\text{rm}} \\alpha A w \\Rightarrow_{\\text{rm}} \\alpha \\beta w$（$w$ 全为终结符），则产生式 $A \\to \\beta$ 及其在句型 $\\alpha\\beta w$ 中的位置称为句柄。',
      '用具体表达式或括号文法举例说明选错可归约短语会陷入无法继续归约至 $S$ 的死胡同。',
    ],
    referenceAnswer:
      '### 1. 规范归约与句柄的定义\n' +
      '- **规范归约（Canonical Reduction）**：自输入串出发，反复寻找当前句型的句柄并把它归约为对应产生式左部，直至归约到文法开始符号 $S$ 的过程。其每一步恰好是**最右推导（规范推导）的逆操作**。\n' +
      '- **句柄（Handle）的形式化定义**：设 $S \\Rightarrow^*_{\\text{rm}} \\alpha A w \\Rightarrow_{\\text{rm}} \\alpha \\beta w$（其中 $w \\in V_T^*$ 为全终结符串），则紧跟在 $\\alpha$ 之后的子串 $\\beta$（连同对应产生式 $A \\to \\beta$ 及其在句型中的位置）称为右句型 $\\alpha \\beta w$ 的一个句柄。\n' +
      '- **直观含义**：当前右句型中**最左边的直接短语**（在语法树上对应最左那棵深度为 1、树叶已全部就位的简单子树）。\n\n' +
      '### 2. 误选非句柄短语的后果\n' +
      '若句型存在多个匹配某产生式右部的子串，却未选句柄而提前/误选了其他子串归约，可能导致后续上下文无法匹配。\n' +
      '**示例**：对于文法 $E \\to E + E \\mid E * E \\mid id$ 遇句型 `id + E * id`（或有优先级约束的 $E \\to E + T \\mid T,\ T \\to T * F \\mid F$ 遇句型 `T + F * id`）：在句型 `T + F * id` 中虽然 `T` 可以先归约为 `E` 得 `E + F * id`，但真正的句柄在右侧乘法的 `F`（先归约 `E + T` 就会拆散更高优先级的 `F * id`），如果误把局部 `T + F` 当作句柄合并成 `E * id`，往往会与右部或文法规则矛盾，最终使栈内残留符号**卡死在非开始符号的死胡同而无法完成规约**。',
    keyPoints: [
      '指出规范归约是最右推导的逆过程',
      '给出句柄的形式化推导定义与“最左直接短语”直观含义',
      '用具体例子说明误选可归约子串会导致后续归约失败（陷入死胡同）',
    ],
  },
  {
    id: 'comp-06-q08',
    course: 'compiler',
    chapterSlug: '06-bottom-up',
    chapterTitle: CHAPTER_TITLE_MAP['06-bottom-up'],
    source: '讲义思考题',
    category: 'LR 双栈驱动机制',
    kind: 'open',
    question:
      'LR 分析器通过自动机状态栈、文法符号栈与两张表（`ACTION` 表与 `GOTO` 表）协同驱动。请说明双栈各自保存的信息，并详细描述分析器在执行 `Shift`、`Reduce`、`Accept`、`Error` 四种动作时双栈的精确操作过程。',
    relatedKnowledge: [
      {
        title: 'LR 分析器总控程序工作流程',
        summary:
          'LR 总控算法只看栈顶状态 $s_m$ 和当前输入符 $a$，查表 $\\text{ACTION}[s_m, a]$ 即可完成确定性决策，所有文法差异完全封装在分析表中。',
        linkLabel: '查看流程图解',
        linkHref: '/compiler/review/03-flowcharts/',
      },
    ],
    thinkingGuide: [
      '说明状态栈记录活前缀对应的自动机历史状态序列（初始压入 $s_0$），符号栈同步记录已移进或归约出的文法符号（初始压入 `#` 或 `$`）。',
      '逐项写出 4 种动作，重点写清 `Reduce k (A -> β)` 时弹出 $|\\beta|$ 个状态与符号、露出新栈顶 $s\'$ 后查 `GOTO[s\', A]` 压入新状态的过程。',
    ],
    referenceAnswer:
      '### 1. 双栈分工（始终保持等高同步）\n' +
      '- **状态栈**：保存从初态 $s_0$ 出发沿着当前活前缀走过的 DFA 状态历史序列，栈顶状态 $s_m$ 高度浓缩了当前左上下文信息。\n' +
      '- **符号栈**：保存已经移进的终结符和已经归约出的非终结符序列（栈底为界符 `$`）。\n\n' +
      '### 2. 四种驱动动作的精确执行流程\n' +
      '设当前栈顶状态为 $s_m$，当前输入符号为 $a$，查表 $\\text{ACTION}[s_m, a]$：\n' +
      '1. **移进 `Shift s`（`s_j`）**：\n' +
      '   将输入符 $a$ 压入符号栈，将新状态 $s$ 压入状态栈，并把输入指针前移一位读取下一个 Token。\n' +
      '2. **归约 `Reduce k`（对应第 $k$ 条产生式 $A \\to \\beta$，设 $|\\beta| = r$）**：\n' +
      '   - 从符号栈和状态栈**同时弹出 $r$ 个元素**（剥离句柄 $\\beta$）；\n' +
      '   - 读取弹栈后暴露出的新栈顶状态 $s\'$；\n' +
      '   - 查非终结符转移表得到 $s_{\\text{new}} = \\text{GOTO}[s\', A]$；\n' +
      '   - 将 $A$ 压入符号栈，将 $s_{\\text{new}}$ 压入状态栈（**输入指针保持不变**，并触发第 $k$ 条产生式的语义动作）。\n' +
      '3. **接受 `Accept`**：\n' +
      '   仅当归约出 $S\' \\to S$ 且输入剩余 `$` 时触发，分析成功终止。\n' +
      '4. **报错 `Error`**：\n' +
      '   查表为空白单元格，说明当前输入无法接续任何合法活前缀，立即调用语法错误诊断与恢复例程。',
    keyPoints: [
      '说清状态栈保存历史自动机状态、符号栈保存已识别符号且两者保持同步',
      '准确描述 Shift 压栈与输入指针前移',
      '准确描述 Reduce 弹出 |β| 个状态/符号后查 GOTO[s\', A] 再压栈，且输入指针不动',
    ],
  },
  {
    id: 'comp-06-q09',
    course: 'compiler',
    chapterSlug: '06-bottom-up',
    chapterTitle: CHAPTER_TITLE_MAP['06-bottom-up'],
    source: '讲义思考题',
    category: '拓广文法与 LR(0) 四类项目',
    kind: 'open',
    question:
      '构造 LR 分析表前为何要引入“拓广文法（Augmented Grammar）”$S\' \\to S$？此外，请写出 LR(0) 项目的四种基本类型及其圆点位置所代表的句法分析含义。',
    relatedKnowledge: [
      {
        title: '拓广文法与项目分类',
        summary:
          '圆点 `·` 将产生式右部分割为“已识别在栈内（左侧）”与“期望后续输入匹配（右侧）”两部分。',
        linkLabel: '查看第 06 讲',
        linkHref: '/compiler/06-bottom-up/',
      },
    ],
    thinkingGuide: [
      '思考如果原开始符号 $S$ 本身有多条产生式或出现在右部，$S \\to \\dots$ 归约时可能只是中间过程而非全局结束。',
      '列出移进项目、待约项目、归约项目、接受项目的形式与含义。',
    ],
    referenceAnswer:
      '### 1. 引入拓广文法 $S\' \\to S$ 的原因\n' +
      '原开始符号 $S$ 可能拥有多条产生式，且可能出现在其他产生式的右部中；如果以归约到 $S$ 作为分析结束标志，分析器将无法区分“局部子树刚好归约出 $S$”与“整条输入串已完全匹配完毕”。引入唯一新开始符号 $S\'$ 并增加唯一产生式 $S\' \\to S$ 后，$S\'$ 绝不会出现在任何右部，从而**保证自动机有且仅有一个唯一的接受项目 $S\' \\to S\\cdot$**。\n\n' +
      '### 2. LR(0) 项目的四种基本类型\n' +
      '设圆点 `·` 表示当前扫描进度（左侧已进入分析栈，右侧尚待匹配）：\n' +
      '1. **移进项目（Shift Item）**：$A \\to \\alpha \\cdot a \\beta$（圆点后紧跟终结符 $a$）。表示期待下一个输入符为 $a$ 并将其移进栈中。\n' +
      '2. **待约项目（Pending / Closure Item）**：$A \\to \\alpha \\cdot B \\beta$（圆点后紧跟非终结符 $B$）。表示下一步期待在输入中展开并归约出一个 $B$，因此求解项目集闭包时必须把 $B \\to \\cdot \\gamma$ 全部展开纳入。\n' +
      '3. **归约项目（Reduce Item）**：$A \\to \\alpha \\cdot$（圆点位于右部最末尾，$A \\ne S\'$）。表示句柄 $\\alpha$ 已完整出现在栈顶，可按 $A \\to \\alpha$ 执行归约。\n' +
      '4. **接受项目（Accept Item）**：$S\' \\to S \\cdot$（拓广产生式的圆点移至末尾）。表示整个输入串已完整归约为开始符号，分析成功。',
    keyPoints: [
      '说明拓广文法旨在消除 S 多候选或自引用歧义，确保唯一接受态',
      '完整写出移进、待约、归约、接受四类项目的格式与含义',
      '点明待约项目触发 CLOSURE 展开 B 的所有初始项目',
    ],
  },
  {
    id: 'comp-06-q10',
    course: 'compiler',
    chapterSlug: '06-bottom-up',
    chapterTitle: CHAPTER_TITLE_MAP['06-bottom-up'],
    source: '讲义思考题',
    category: 'CLOSURE 与 GO 构造活前缀 DFA',
    kind: 'open',
    question:
      '请写出 LR(0) 项目集闭包函数 $\\text{CLOSURE}(I)$ 与状态转移函数 $\\text{GO}(I, X)$ 的精确构造算法，并说明为什么由此生成的项目集规范族恰好构成一个识别所有“活前缀”的 DFA。',
    relatedKnowledge: [
      {
        title: 'CLOSURE 与 GO 标准算法',
        summary:
          '从初始核项目 $\\{S\' \\to \\cdot S\\}$ 的闭包出发，反复对每个状态的每个文法符号 $X$ 计算 $\\text{GO}(I, X)$ 直至无新状态产生，即可得到全集。',
        linkLabel: '查看算法速查',
        linkHref: '/compiler/algorithms-reference/',
      },
    ],
    thinkingGuide: [
      '分别给出 $\\text{CLOSURE}(I)$ 的固定点不动点定义和 $\\text{GO}(I, X)$ 的圆点右移+求闭包两步操作。',
      '说明为什么把圆点看作 NFA 的 $\\varepsilon$-跳转与符号转移后，项目集恰好对应 NFA 子集构造法合并出的 DFA 状态。',
    ],
    referenceAnswer:
      '### 1. $\\text{CLOSURE}(I)$ 闭包计算算法\n' +
      '1. 将项目集 $I$ 中的所有项目直接加入 $\\text{CLOSURE}(I)$；\n' +
      '2. 若 $A \\to \\alpha \\cdot B \\beta$ 在 $\\text{CLOSURE}(I)$ 中且 $B$ 为非终结符，则对于文法中 $B$ 的每一条产生式 $B \\to \\gamma$，将初始项目 $B \\to \\cdot \\gamma$ 加入 $\\text{CLOSURE}(I)$；\n' +
      '3. 重复第 2 步，直至没有新的项目可以加入为止。\n\n' +
      '### 2. $\\text{GO}(I, X)$ 转移函数算法\n' +
      '对任一文法符号 $X \\in V_N \\cup V_T$：\n' +
      '1. 收集 $I$ 中所有圆点紧邻 $X$ 之前的项目并将圆点跨过 $X$ 右移一位，构成核集合 $J = \\{ A \\to \\alpha X \\cdot \\beta \\mid (A \\to \\alpha \\cdot X \\beta) \\in I \\}$；\n' +
      '2. 若 $J$ 非空，则返回 $\\text{GO}(I, X) = \\text{CLOSURE}(J)$。\n\n' +
      '### 3. 识别所有活前缀的 DFA 本质\n' +
      '若将单个 LR(0) 项目视作识别句柄的 NFA 状态——读入 $X$ 时从 $A \\to \\alpha \\cdot X\\beta$ 跳转到 $A \\to \\alpha X \\cdot \\beta$，遇到待约非终结符 $B$ 时通过 $\\varepsilon$-边跳转到所有 $B \\to \\cdot \\gamma$——那么 $\\text{CLOSURE}$ 正好对应求 $\\varepsilon$-闭包，而 $\\text{GO}$ 正好对应 NFA 的子集构造转移。因此，由 $I_0 = \\text{CLOSURE}(\\{S\' \\to \\cdot S\\})$ 出发构造出的项目集规范族就是**识别文法全部右句型活前缀的确定有限自动机（DFA）**。',
    keyPoints: [
      '准确写出 CLOSURE 的不动点递推规则',
      '准确写出 GO(I, X) 的圆点右移加求闭包两步定义',
      '用 NFA 转 DFA（ε-闭包与子集构造）揭示活前缀识别器的本质',
    ],
  },
  {
    id: 'comp-06-q11',
    course: 'compiler',
    chapterSlug: '06-bottom-up',
    chapterTitle: CHAPTER_TITLE_MAP['06-bottom-up'],
    source: '讲义思考题',
    category: 'SLR(1) 局限与 LR(1) 精确搜索符',
    kind: 'open',
    question:
      'SLR(1) 相比 LR(0) 虽能消解部分冲突，但仍存在明显的“伪冲突”局限。请阐明 SLR(1) 产生伪冲突的根源，并给出 LR(1) 项目 $[A \\to \\alpha\\cdot\\beta, a]$ 中精确搜索符在求 $\\text{CLOSURE}$ 时的传递计算公式。',
    relatedKnowledge: [
      {
        title: 'SLR(1) 伪冲突 vs LR(1) 局部展望',
        summary:
          'SLR(1) 查看左部非终结符的全局 $\\text{FOLLOW}(A)$，忽略了当前栈底已经确立的活前缀语境；LR(1) 通过在闭包展开时求 $\\text{FIRST}(\\beta a)$ 实现了精准语境绑定。',
        linkLabel: '查看第 06 讲',
        linkHref: '/compiler/06-bottom-up/',
      },
    ],
    thinkingGuide: [
      '指出 SLR(1) 的核心短板：$\\text{FOLLOW}(A)$ 混合了 $A$ 在文法任意语境中的合法后继，与当前栈内特定活前缀无关。',
      '写清 LR(1) 项目定义 $[A \\to \\alpha\\cdot\\beta, a]$ 及闭包公式：从 $[A \\to \\alpha\\cdot B\\beta, a]$ 推导出 $[B \\to \\cdot \\gamma, b]$ 时，$b \\in \\text{FIRST}(\\beta a)$。',
    ],
    referenceAnswer:
      '### 1. SLR(1) 伪冲突的根源\n' +
      'SLR(1) 在面临归约项目 $B \\to \\gamma\\cdot$ 时，无差别地把归约动作填到全局 $\\text{FOLLOW}(B)$ 的所有列上。然而，$\\text{FOLLOW}(B)$ 汇总了 $B$ 在文法**任何位置**可能出现的后续终结符。当分析器沿着当前特定活前缀到达该状态时，某些属于全局 $\\text{FOLLOW}(B)$ 的符号在当前语境下根本不可能合法跟在 $B$ 后面，从而导致与移进项发生本不应出现的**伪移进-归约冲突**（例如经典赋值文法 $S \\to L=R,\\ R \\to L$ 中的等号 `=`）。\n\n' +
      '### 2. LR(1) 精确搜索符与 $\\text{CLOSURE}$ 传递公式\n' +
      'LR(1) 项目将 1 位局部展望符绑定在具体项目上，写作 $[A \\to \\alpha\\cdot\\beta, a]$，语义是：未来一旦将 $\\alpha\\beta$ 归约为 $A$，紧随 $A$ 之后**在当前活前缀语境下合法的**前瞻符只能是 $a$。\n\n' +
      '在计算 LR(1) 项目集 $\\text{CLOSURE}(I)$ 时：\n' +
      '- 若项目 $[A \\to \\alpha \\cdot B \\beta, a] \\in \\text{CLOSURE}(I)$，则对 $B$ 的每条产生式 $B \\to \\gamma$ 以及**每一个终结符 $b \\in \\text{FIRST}(\\beta a)$**，将 $[B \\to \\cdot \\gamma, b]$ 加入 $\\text{CLOSURE}(I)$。\n' +
      '  - 若 $\\beta$ 非空且不可空，$b$ 仅取自 $\\text{FIRST}(\\beta)$，把原本属于 $A$ 的远端上下文 $a$ 隔离；\n' +
      '  - 仅当 $\\beta \\Rightarrow^* \\varepsilon$ 时，母项目的前瞻符 $a$ 才透传继承给子项目 $B$。\n\n' +
      '仅在遇到输入 $a$ 时对 $[A \\to \\alpha\\cdot, a]$ 执行归约，彻底消除了全局 $\\text{FOLLOW}$ 带来的伪冲突。',
    keyPoints: [
      '说明 SLR(1) 使用全局 FOLLOW(A) 丢失了当前活前缀上下文信息',
      '写出 LR(1) 项目形式 [A -> α·β, a] 的精准语义',
      '准确写出 LR(1) CLOSURE 中传播前瞻符的公式 b ∈ FIRST(βa)',
    ],
  },
  {
    id: 'comp-06-q12',
    course: 'compiler',
    chapterSlug: '06-bottom-up',
    chapterTitle: CHAPTER_TITLE_MAP['06-bottom-up'],
    source: '讲义思考题',
    category: 'LALR(1) 同心状态合并算法',
    kind: 'open',
    question:
      '规范 LR(1) 状态数通常较 LR(0) 膨胀数倍至数十倍。工业级工具（如 Yacc/Bison）转而采用 LALR(1)。请解释“同心项（同心状态）”概念，阐述 LALR(1) 合并同心状态的方法，并分析合并后的状态规模与冲突性质变化。',
    relatedKnowledge: [
      {
        title: 'LALR(1) 同心合并与工业实践',
        summary:
          '将忽略搜索符后项目核心完全相同的 LR(1) 状态合并并取搜索符并集，既享有与 LR(0) 相同的紧凑表体积，又保持接近 LR(1) 的消冲突能力。',
        linkLabel: '查看第 06 讲',
        linkHref: '/compiler/06-bottom-up/',
      },
    ],
    thinkingGuide: [
      '定义什么是 LR(1) 项目的“核心（Core）”以及什么是“同心项目集”。',
      '说明合并做法：状态合并 + 展望符并集 + 重定向状态转移边。',
      '总结两点关键定理：状态数降回 LR(0) 大小；绝不引入新移进-归约冲突，但可能引入归约-归约冲突。',
    ],
    referenceAnswer:
      '### 1. 核心（Core）与同心项目集\n' +
      '将 LR(1) 项目 $[A \\to \\alpha\\cdot\\beta, a]$ 去掉搜索符部分 $a$ 后得到的 LR(0) 项目 $A \\to \\alpha\\cdot\\beta$ 称为该项目的**核心**。若两个不同的 LR(1) 状态 $I_p$ 与 $I_q$ 去除所有项目的展望符后，剩下的核心 LR(0) 项目集合完全相同，则称 $I_p$ 与 $I_q$ 互为**同心项目集（同心状态）**。\n\n' +
      '### 2. LALR(1) 同心状态合并算法\n' +
      '1. 在规范 LR(1) 项目集规范族中找出所有同心状态分组；\n' +
      '2. 将同一组同心状态合并为一个状态：保留相同的核心项目，将各对应项目原有的展望符集合**取并集**；\n' +
      '3. 由于同心状态的后继转移 $\\text{GO}$ 目标也必然同心，直接更新转移边的目标为合并后的代表状态即可。\n\n' +
      '### 3. 状态规模与冲突性质变化\n' +
      '- **状态规模**：合并后每个核心集唯一对应一个状态，LALR(1) 的状态数与 **LR(0)/SLR(1) 完全相同**，彻底解决了 LR(1) 的状态爆炸问题。\n' +
      '- **绝不会产生新的移进-归约冲突**：移进动作只由圆点后的终结符决定，合并前后移进项集合不变；若合并后某个输入符 $a$ 同时触发移进与归约，必然意味着合并前某一原状态中该归约项就已经拥有 $a$，故在规范 LR(1) 中就已冲突。\n' +
      '- **可能产生新的归约-归约冲突**：两个原本处于不同上下文且搜索符互不相交的归约项，在合并取并集后展望符集可能发生交集重叠，使同一输入下不知按哪个产生式归约。',
    keyPoints: [
      '给出“核心”与“同心状态”的准确定义',
      '说明合并算法：核心相同状态合一 + 展望符集合取并集',
      '指出状态数缩减回 LR(0) 规模',
      '证明绝不会引入移进-归约冲突，但可能引入归约-归约冲突',
    ],
  },

  // ============================================================================
  // 07-semantics：语法制导翻译与属性文法（5 单选 + 4 开放 = 9 题）
  // ============================================================================
  {
    id: 'comp-07-q01',
    course: 'compiler',
    chapterSlug: '07-semantics',
    chapterTitle: CHAPTER_TITLE_MAP['07-semantics'],
    source: '课程精讲自测',
    category: 'S-属性 vs L-属性分类',
    kind: 'single',
    question:
      '关于 S-属性文法与 L-属性文法的关系、属性类型及适用分析器，下列哪一项陈述是完全正确的？',
    options: [
      'S-属性文法仅包含综合属性，必定是 L-属性文法的真子集；前者天然契合自底向上 LR 归约同步求值，后者允许受限继承属性且契合自顶向下深度优先遍历。',
      'L-属性文法必定是 S-属性文法，两者只是命名不同的等价文法类别。',
      'S-属性文法只允许继承属性，完全不能与自底向上 LR 分析器协同工作。',
    ],
    answer: 0,
    explanation:
      '选项 A 正确：S 代表 Synthesized（综合），S-属性文法的所有属性均由子节点向上计算，天然适合在 LR 分析器弹出栈顶子节点归约时顺便求值（$S \\subsetneq L$）。L-属性文法除了支持综合属性外，还允许继承属性依赖父节点或左侧兄弟节点的属性，依赖图拓扑无环，既可直接由自顶向下深度优先遍历单遍求值，也可通过改写方案间接在底向上中求解。选项 B 把子集关系说反；选项 C 对 S-属性文法的属性类型与适用架构全部理解错误。',
    relatedKnowledge: [
      {
        title: 'S-属性文法与 L-属性文法对比',
        summary:
          'S-属性文法是 L-属性文法的真子集：只有综合属性 $\\implies$ 天然满足“绝不依赖右侧兄弟”；因此所有 S-属性文法都是 L-属性文法。',
        linkLabel: '查看第 07 讲',
        linkHref: '/compiler/07-semantics/',
      },
    ],
  },
  {
    id: 'comp-07-q02',
    course: 'compiler',
    chapterSlug: '07-semantics',
    chapterTitle: CHAPTER_TITLE_MAP['07-semantics'],
    source: '课程精讲自测',
    category: 'L-属性文法依赖限制法则',
    kind: 'single',
    question:
      '在产生式 $A \\to X_1 X_2 \\dots X_n$ 中，为什么符号 $X_j$ 的继承属性绝对不能依赖其右侧兄弟符号 $X_k\\ (k > j)$ 的属性？',
    options: [
      '因为在标准的自左向右深度优先扫描中，右侧符号 $X_k$ 尚未被访问求值，逆向依赖将破坏单趟（Single-Pass）边扫描边翻译的能力。',
      '因为依赖右侧符号会导致词法分析器发生回溯爆栈。',
      '因为上下文无关文法在数学上禁止右侧兄弟节点拥有任何属性。',
    ],
    answer: 0,
    explanation:
      '选项 A 正确：单遍深度优先遍历按从左至右次序访问语法树节点；在访问 $X_j$ 并向其子树传递继承属性时，位于其右侧的 $X_k$ 尚未遍历到，属性值无从获知。若存在向右逆向依赖，编译器就必须显式建树并进行多趟扫描求值。选项 B 混淆了词法阶段与语义阶段；选项 C 错误，右侧符号可以有属性，但不允许反向传给左侧兄弟的继承属性。',
  },
  {
    id: 'comp-07-q03',
    course: 'compiler',
    chapterSlug: '07-semantics',
    chapterTitle: CHAPTER_TITLE_MAP['07-semantics'],
    source: '课程精讲自测',
    category: '属性依赖图与无环性',
    kind: 'single',
    question:
      '在为带有属性的语法树构建属性依赖图时，如果在依赖图中检测到了有向环路（Directed Cycle），这代表什么？',
    options: [
      '说明该语义定义中存在循环依赖，无法通过拓扑排序找到合法的属性求值次序，文法存在求值死锁缺陷。',
      '说明被编译源程序中必定包含 `while` 或 `for` 死循环。',
      '说明只需将遍历算法从 DFS 替换为 BFS 即可求解所有属性。',
    ],
    answer: 0,
    explanation:
      '选项 A 正确：属性求值的合法前提是存在拓扑序，而只有有向无环图（DAG）才存在拓扑排序。一旦依赖图出现环路（例如 $A.x$ 依赖 $B.y$ 且 $B.y$ 依赖 $A.x$），无论采用何种遍历方式都无法求得一致的语义值。选项 B 混淆了“编译期语义属性依赖”与“运行期程序控制流”；选项 C 错误，有向环不存在任何拓扑序列。',
  },
  {
    id: 'comp-07-q04',
    course: 'compiler',
    chapterSlug: '07-semantics',
    chapterTitle: CHAPTER_TITLE_MAP['07-semantics'],
    source: '课件随堂测试',
    category: '综合与继承属性规则合法性',
    kind: 'single',
    question:
      '考虑非终结符 $A$、$B$ 和 $C$，其中 $A$ 有一个继承属性 $a$ 和一个综合属性 $b$，$B$ 有综合属性 $c$，$C$ 有继承属性 $d$。那么产生式 $A \\to B C$ 中**不可能**出现下列哪条语义规则？',
    options: [
      '$C.d := B.c + 1$',
      '$A.b := B.c + C.d$',
      '$B.c := A.a$',
    ],
    answer: 2,
    explanation:
      '选项 C 正确（不可能出现 `B.c := A.a`）：在语法制导定义（SDD）中，某个非终结符 $B$ 的**综合属性** $B.c$ 只能由以 $B$ 为**左部**的产生式（$B \\to \\dots$）上的语义规则来定义，根据 $B$ 的子节点属性自底向上计算得出。在产生式 $A \\to B C$ 中，$B$ 处于右部，此处只能读取 $B.c$，而不能为 $B.c$ 赋值！相反，`C.d` 是右部符号 $C$ 的继承属性，在父产生式 $A \\to BC$ 中定义合法；`A.b` 是左部 $A$ 的综合属性，在 $A \\to BC$ 中计算也完全合法。',
    relatedKnowledge: [
      {
        title: '综合属性与继承属性的赋值归属铁律',
        summary:
          '对于产生式 $A \\to \\alpha$：左部 $A$ 的**综合属性**由该产生式规则定义；右部符号 $X$ 的**继承属性**由该产生式规则定义。不允许在父产生式里为右部符号的综合属性赋值。',
        linkLabel: '查看第 07 讲',
        linkHref: '/compiler/07-semantics/',
      },
    ],
  },
  {
    id: 'comp-07-q05',
    course: 'compiler',
    chapterSlug: '07-semantics',
    chapterTitle: CHAPTER_TITLE_MAP['07-semantics'],
    source: '课件随堂测试',
    category: 'L-属性文法判定',
    kind: 'single',
    question:
      '某属性文法包含如下两组产生式与语义规则定义（下标 `.i` 表示继承属性，`.s` 表示综合属性），请问该文法是否为 L-属性文法？',
    codeBlock: {
      lang: 'text',
      code: '产生式          语义规则\nA -> L M        L.i := g(A.i)\n                M.i := m(L.s)\nA -> Q R        R.i := r(A.i)\n                Q.i := q(R.s)\n                A.s := f(Q.s)',
    },
    options: ['是', '否'],
    answer: 1,
    explanation:
      '选项 B 正确（否）：虽然第一条产生式 `A -> L M` 完全满足 L-属性要求（`L.i` 仅依赖父属性 `A.i`，`M.i` 仅依赖左兄弟 `L.s`），但第二条产生式 `A -> Q R` 中的规则 `Q.i := q(R.s)` 违背了 L-属性限制！在产生式右部 `Q R` 中，左侧符号 `Q` 的继承属性 `Q.i` 反向依赖了其**右侧兄弟符号 `R`** 的综合属性 `R.s`，破坏了自左向右单趟求值条件，因此该文法不是 L-属性文法。',
    relatedKnowledge: [
      {
        title: 'L-属性文法核心判定规则',
        summary:
          '在 $A \\to X_1 X_2 \\dots X_n$ 中，每个右部符号 $X_j$ 的继承属性只能依赖：（1）父节点 $A$ 的继承属性；（2）$X_j$ 左侧兄弟 $X_1 \\dots X_{j-1}$ 的任意属性；（3）$X_j$ 自身其它非环属性。严禁依赖右侧符号 $X_k\\ (k > j)$！',
        linkLabel: '查看第 07 讲',
        linkHref: '/compiler/07-semantics/',
      },
    ],
  },
  {
    id: 'comp-07-q06',
    course: 'compiler',
    chapterSlug: '07-semantics',
    chapterTitle: CHAPTER_TITLE_MAP['07-semantics'],
    source: '讲义思考题',
    category: 'SDD 与综合属性机制',
    kind: 'open',
    question:
      '语法制导定义（SDD）是怎样在上下文无关文法基础上表达语义计算的？请给出“综合属性（Synthesized Attribute）”的形式化描述、信息流动方向，并用一个桌面计算器表达式示例展示综合属性的求值规则。',
    relatedKnowledge: [
      {
        title: '语法制导定义（SDD）基础',
        summary:
          'SDD = 上下文无关文法 + 文法符号属性 + 附着于产生式的语义规则，是描述语言静态语义检查与中间代码翻译的声明式规范。',
        linkLabel: '查看第 07 讲',
        linkHref: '/compiler/07-semantics/',
      },
    ],
    thinkingGuide: [
      '界定 SDD 的三要素：CFG 产生式、绑定在文法符号上的属性集、绑定在产生式上的语义规则。',
      '说明综合属性定义：在产生式 $A \\to \\alpha$ 中计算左部 $A$ 的属性，仅能引用右部子节点与 $A$ 自身属性，信息自底向上汇聚。',
      '给出包含 `+`、`-`、`*` 或括号的计算器产生式语义规则。',
    ],
    referenceAnswer:
      '### 1. 语法制导定义（SDD）体系\n' +
      'SDD 为文法中的每个文法符号关联一组语义属性（如 `val`、`type`、`code`），并为每条产生式绑定一组计算这些属性的语义规则（以及副作用动作），从而把单纯的语法识别升华为语义计算与中间表示生成。\n\n' +
      '### 2. 综合属性的形式化特征与信息流\n' +
      '- **定义**：若分析树节点 $N$ 的属性值完全由其**子节点**（以及 $N$ 自身的其他属性）通过产生式 $A \\to X_1 X_2 \\dots X_n$ 上的语义规则计算得出，则称该属性为**综合属性**。\n' +
      '- **信息流方向**：严格**自底向上**（从叶节点词法属性逐层汇总至树根）。终结符只拥有由词法分析器提供的综合属性（如 `digit.lexval`），不能拥有继承属性。\n\n' +
      '### 3. 表达式求值 SDD 示例\n' +
      '- $L \\to E \\text{ print}(E.val)$\n' +
      '- $E \\to E_1 + T \\quad \\{ E.val = E_1.val + T.val \\}$\n' +
      '- $E \\to T \\quad \\{ E.val = T.val \\}$\n' +
      '- $T \\to T_1 * F \\quad \\{ T.val = T_1.val * F.val \\}$\n' +
      '- $T \\to F \\quad \\{ T.val = F.val \\}$\n' +
      '- $F \\to (E) \\quad \\{ F.val = E.val \\}$\n' +
      '- $F \\to \\text{num} \\quad \\{ F.val = \\text{num.lexval} \\}$',
    keyPoints: [
      '说明 SDD 为“CFG + 符号属性 + 产生式语义规则”的声明式框架',
      '指明综合属性由子节点及自身属性在父节点产生式上自底向上算出',
      '给出清晰的表达式 SDD 求值规则示例（包含词法属性 num.lexval）',
    ],
  },
  {
    id: 'comp-07-q07',
    course: 'compiler',
    chapterSlug: '07-semantics',
    chapterTitle: CHAPTER_TITLE_MAP['07-semantics'],
    source: '讲义思考题',
    category: '继承属性与信息传递',
    kind: 'open',
    question:
      '为什么仅有综合属性在某些常见语法结构中显得不够自然？请定义“继承属性（Inherited Attribute）”并说明其信息传递路径，结合变量声明语句 `int a, b, c` 的类型分发场景说明继承属性的典型应用。',
    relatedKnowledge: [
      {
        title: '继承属性与声明类型分发',
        summary:
          '在变量声明 `T L` 中，类型节点 `T` 位于左分支而变量列表 `L` 位于右分支，借助继承属性 `L.in` 可轻松把类型横向并向下分发给每个标识符。',
        linkLabel: '查看第 07 讲',
        linkHref: '/compiler/07-semantics/',
      },
    ],
    thinkingGuide: [
      '定义继承属性：在产生式 $A \\to X_1 \\dots X_n$ 中，右部节点 $X_j$ 的属性由父节点 $A$ 或兄弟节点的属性计算而来（自顶向下或横向传递）。',
      '剖析 `int a, b, c` 场景：类型名 `int` 与各个标识符在不同子树上，若不用继承属性只能暂存全局列表再回溯填表。',
      '写出 `D -> T L`、`T -> int | float`、`L -> L1, id | id` 的 `in` 继承属性规则。',
    ],
    referenceAnswer:
      '### 1. 继承属性的定义与信息流\n' +
      '- **定义**：语法树中某节点 $X_j$ 的继承属性，是由包含 $X_j$ 在产生式右部的这条产生式 $A \\to X_1 \\dots X_n$ 上的语义规则定义的，它依赖于父节点 $A$ 的属性和/或兄弟节点 $X_k$ 的属性。\n' +
      '- **信息流方向**：**自顶向下**（父传子）或**横向跨子树**（兄弟传兄弟），用于将上下文语境从外层或左侧分枝分发到目标子树。\n\n' +
      '### 2. 变量声明场景 `int a, b, c` 的翻译难题与继承属性方案\n' +
      '在文法 $D \\to T L$、$L \\to L_1, \\text{id} \\mid \\text{id}$ 中，类型关键词 `int` 在左子树 $T$ 下归约完毕，而变量列表 `a, b, c` 都在右子树 $L$ 下。如果只用综合属性，$L$ 在归约到最深层 `id` 时根本不知道前缀是 `int` 还是 `float`。\n\n' +
      '引入**综合属性 `T.type`** 和**继承属性 `L.in`** 即可优雅解决：\n' +
      '- $D \\to T L \\quad \\{ L.in = T.type \\}$\n' +
      '- $T \\to \\text{int} \\quad \\{ T.type = \\text{integer} \\}$\n' +
      '- $T \\to \\text{float} \\quad \\{ T.type = \\text{real} \\}$\n' +
      '- $L \\to L_1, \\text{id} \\quad \\{ L_1.in = L.in; \\ \\text{addType}(\\text{id.entry}, L.in) \\}$\n' +
      '- $L \\to \\text{id} \\quad \\{ \\text{addType}(\\text{id.entry}, L.in) \\}$\n\n' +
      '类型信息先从 $T$ 横向传给 $L.in$，再沿 $L$ 逐层向下直达每个 `id` 填写符号表。',
    keyPoints: [
      '说明继承属性依赖父节点或兄弟节点，承载自顶向下/横向语境传递',
      '指出左递归或分隔的上下文信息难以纯靠综合属性直接触达深层叶节点',
      '写出 D -> T L 与 L -> L1, id 的完整继承属性 L.in 传递规则',
    ],
  },
  {
    id: 'comp-07-q08',
    course: 'compiler',
    chapterSlug: '07-semantics',
    chapterTitle: CHAPTER_TITLE_MAP['07-semantics'],
    source: '讲义思考题',
    category: 'S-属性文法与 LR 语义栈',
    kind: 'open',
    question:
      '请定义什么是“S-属性文法（S-Attributed Definition）”，并详细解释自底向上 LR 分析器是如何通过扩展平行语义栈（`val[]`），在不实际构建语法树的情况下单遍同步完成 S-属性求值的。',
    relatedKnowledge: [
      {
        title: '基于 LR 语义栈的单遍翻译',
        summary:
          '由于 S-属性文法仅使用综合属性，按产生式 $A \\to X_1 \\dots X_n$ 归约时，所有右部子节点属性值必然正好按序躺在语义栈顶部。',
        linkLabel: '查看第 07 讲',
        linkHref: '/compiler/07-semantics/',
      },
    ],
    thinkingGuide: [
      '给出 S-属性文法的严格定义（仅含综合属性，不含任何继承属性）。',
      '说明扩展数据结构：在状态栈与符号栈旁增加与它们等高同步的语义值栈 `val[top]`。',
      '说明 `Shift`（压入词法属性 `lexval`）与 `Reduce A -> X1..Xn`（从 `val[top - n + 1 .. top]` 取出子节点值算出 `A.val` 后替换压回 `val[newtop]`）的具体操作。',
    ],
    referenceAnswer:
      '### 1. S-属性文法的定义\n' +
      '若一个语法制导定义（SDD）中**只包含综合属性，不包含任何继承属性**，则称之为 **S-属性文法**。由于任一节点的属性值只依赖其直接子节点，因此它的依赖图天然无环，且任意自底向上后序遍历都可以完成求解。\n\n' +
      '### 2. LR 分析器的平行语义栈扩展机制\n' +
      '为实现“边分析、边翻译”，在 LR 分析器的状态栈 `state[]` 和符号栈 `symbol[]` 旁，增设一个**与两者完全等高同步的语义值栈 `val[]`**（栈顶指针 `top` 共享）：\n' +
      '- **初始化**：压入起始状态和界符的同时，在 `val[0]` 占位。\n' +
      '- **移进动作 `Shift`**：当把终结符 `a` 移入符号栈时，同步将其词法综合属性（如 `digit.lexval` 或 `id.entry`）压入 `val[++top]`。\n' +
      '- **归约动作 `Reduce`（产生式 $A \\to X_1 X_2 \\dots X_n$）**：\n' +
      '  1. 此时右部第 $i$ 个符号 $X_i$ 的属性值正整齐存放在 `val[top - n + i]` 中；\n' +
      '  2. 按照产生式的综合属性规则读取 `val[top - n + 1]` 到 `val[top]`，计算左部 $A$ 的新综合属性值 `res`；\n' +
      '  3. 弹出这 $n$ 个符号、状态与旧语义值（`top -= n`），然后压入 $A$、新状态 `GOTO` 以及计算结果 `val[++top] = res`。\n\n' +
      '由此实现了零语法树构造的单遍高速求值，这也是 Yacc/Bison 中 `$1, $2, $$` 占位符的底层原理。',
    keyPoints: [
      '明确定义 S-属性文法“仅使用综合属性”',
      '说明状态栈、符号栈与语义栈 val[] 三栈等高同步机制',
      '精确写明 Reduce A -> X1..Xn 时利用栈顶偏移读取参数并写回 A.val 的过程',
    ],
  },
  {
    id: 'comp-07-q09',
    course: 'compiler',
    chapterSlug: '07-semantics',
    chapterTitle: CHAPTER_TITLE_MAP['07-semantics'],
    source: '讲义思考题',
    category: 'L-属性文法约束与 SDT 转换',
    kind: 'open',
    question:
      '请写出 L-属性文法（L-Attributed Definition）的严格形式化定义；解释为什么任何 L-属性文法都可以在单遍自左向右深度优先遍历中求值；并简述语法制导定义（SDD）与语法制导翻译方案（SDT）的本质区别。',
    relatedKnowledge: [
      {
        title: 'L-属性与可嵌入动作的 SDT',
        summary:
          'SDD 只声明规则间的计算依赖关系，不显式规定执行时机；SDT 则通过花括号 `{ action }` 将计算或代码生成代码嵌入产生式右部的精确位置。',
        linkLabel: '查看第 07 讲',
        linkHref: '/compiler/07-semantics/',
      },
    ],
    thinkingGuide: [
      '写出 L-属性定义的三条合法依赖来源（父节点继承属性、左兄弟任意属性、自身满足无环的其它属性）。',
      '结合自左向右 DFS 访问时序说明为什么进入节点 $X_j$ 前所有所需信息均已计算就绪。',
      '对比 SDD（声明式、无顺序标记）与 SDT（过程式、将动作插入产生式体中）。',
    ],
    referenceAnswer:
      '### 1. L-属性文法的形式化定义\n' +
      '一个语法制导定义被称为 **L-属性文法**，当且仅当对于每条产生式 $A \\to X_1 X_2 \\dots X_n$ 中的每一个符号 $X_j\\ (1 \\le j \\le n)$，其**继承属性**的语义规则仅能依赖下列三类属性：\n' +
      '1. 父节点 $A$ 的继承属性；\n' +
      '2. 位于 $X_j$ **左侧**的兄弟符号 $X_1, X_2, \\dots, X_{j-1}$ 的任意属性（综合属性或继承属性均可）；\n' +
      '3. $X_j$ 自身内部的其他属性（前提是 $X_j$ 自身内部属性之间不形成依赖环）。\n' +
      '（综合属性照常依赖于左部 $A$ 的继承属性与右部子节点属性，不引入反向环即可。）\n\n' +
      '### 2. 单遍自左向右深度优先求值原理\n' +
      '当编译器对语法树执行自左向右的深度优先遍历（或对应 LL(1) 递归下降分析）时：\n' +
      '- 在**向下进入 $X_j$ 子树前**，父节点 $A$ 的继承属性已经由更上层传入，而排在左边的兄弟 $X_1 \\dots X_{j-1}$ 的整棵子树都已经访问完毕（其全部综合属性均已产出）；因此计算 $X_j$ 继承属性的全部前提均已就绪。\n' +
      '- 在**回溯离开 $A$ 前**，$X_1 \\dots X_n$ 全部求值完成，正好可以计算 $A$ 的综合属性。\n' +
      '故所有信息流严格从左向右，一次遍历即可求完。\n\n' +
      '### 3. SDD 与 SDT 的本质区别\n' +
      '- **SDD（语法制导定义）**：高层次的声明式规范，只写明“属性之间的计算公式”，不指定语义规则在分析过程中何时执行。\n' +
      '- **SDT（语法制导翻译方案）**：面向实现的过程式规范，把带花括号的语义动作 `{ action }` 直接嵌入到产生式右部的具体位置（例如计算 $X_j$ 继承属性的动作插在 $X_j$ 之前，计算 $A$ 综合属性的动作插在右部末尾），明确规定了动作的**精确执行时机**。',
    keyPoints: [
      '精准列出 L-属性文法继承属性的三条合法依赖边界（绝不依赖右侧兄弟）',
      '用 DFS“进入前算继承、退出前算综合”说明单遍可行性',
      '说清 SDD（声明公式、不指定顺序）与 SDT（嵌入具体位置、显式指定时机）的区别',
    ],
  },

  // ============================================================================
  // 08-control-flow：中间代码与控制流回填（4 单选 + 11 开放 = 15 题）
  // ============================================================================
  {
    id: 'comp-08-q01',
    course: 'compiler',
    chapterSlug: '08-control-flow',
    chapterTitle: CHAPTER_TITLE_MAP['08-control-flow'],
    source: '课程精讲自测',
    category: '短路求值与拉链逻辑',
    kind: 'single',
    question:
      '在翻译布尔表达式控制流语句 `if (A || B) S1; else S2;` 时，遇到逻辑或 `||` 操作符，应该对 `A` 的哪条链进行回填？',
    options: [
      '应该对 `A` 的 `falselist` 进行回填，回填目标为 `B` 的起始四元式地址。',
      '应该对 `A` 的 `truelist` 进行回填，回填目标为 `B` 的起始四元式地址。',
      '应该将 `A` 的 `truelist` 和 `falselist` 同时回填到 `B` 的起始地址。',
    ],
    answer: 0,
    explanation:
      '选项 A 正确：依据逻辑或 `||` 的短路语义，只要 `A` 为真整个表达式就已经成立，必须直接跳转到 `S1` 入口（因此 `A.truelist` 合并进总真链）；只有当 `A` 为假时，才需要继续测试 `B`，因此必须把 `A.falselist` 回填为 `B` 的首条四元式编号。选项 B 与选项 C 均违背了短路求值控制流逻辑。',
    relatedKnowledge: [
      {
        title: '布尔短路回填规律（|| 与 &&）',
        summary:
          '对于 $E_1 \\parallel M E_2$：回填 $E_1.\\text{falselist}$ 至 $M.\\text{quad}$，并把两者 `truelist` 合并；对于 $E_1 \\&\\& M E_2$：回填 $E_1.\\text{truelist}$ 至 $M.\\text{quad}$，并把两者 `falselist` 合并。',
        linkLabel: '查看第 08 讲',
        linkHref: '/compiler/08-control-flow/',
      },
    ],
  },
  {
    id: 'comp-08-q02',
    course: 'compiler',
    chapterSlug: '08-control-flow',
    chapterTitle: CHAPTER_TITLE_MAP['08-control-flow'],
    source: '课程精讲自测',
    category: '四元式与中间表示优势',
    kind: 'single',
    question:
      '在编译优化（如公用子表达式消除、循环不变代码外提）中，为什么工程上更偏好四元式（Quadruple）而非三元式（Triple）？',
    options: [
      '四元式显式为计算结果分配了临时变量名（如 `t1, t2`），指令移动或删除时，不会破坏其他指令对结果的引用。',
      '四元式占用的内存空间严格比三元式少一半。',
      '三元式无法表达任何条件跳转指令。',
    ],
    answer: 0,
    explanation:
      '选项 A 正确：三元式 `(op, arg1, arg2)` 用指令的物理序号作为后续指令对计算结果的引用指针，一旦代码移动或优化重排导致行号变动，所有引用都要全局重写；而四元式 `(op, arg1, arg2, result)` 用逻辑临时变量名解耦了对物理位置的强依赖，极利于中端代码移动优化。选项 B 错误：四元式多了一个 `result` 字段；选项 C 错误：三元式也可以表示跳转。',
  },
  {
    id: 'comp-08-q03',
    course: 'compiler',
    chapterSlug: '08-control-flow',
    chapterTitle: CHAPTER_TITLE_MAP['08-control-flow'],
    source: '课程精讲自测',
    category: '基本块划分准则',
    kind: 'single',
    question:
      '关于控制流图（CFG）中基本块（Basic Block）首指令（Leader）的判定准则，下列哪一条表述是**错误**的？',
    options: [
      '任何函数调用指令（`call` / `invoke`）之后的下一条指令必定是 Leader。',
      '程序或子程序的第一条可执行指令必定是 Leader。',
      '任何条件或无条件跳转指令的目标转移指令必定是 Leader。',
      '紧跟在任何条件或无条件跳转指令之后的下一条指令必定是 Leader。',
    ],
    answer: 0,
    explanation:
      '选项 A 正确（本题选错误项）：在经典静态 CFG 基本块划分三大原则中，普通过程调用在返回后会继续顺序执行其下一条指令，在过程内控制流图中通常不切分基本块（仅当考虑异常控制流或过程间拆分时才另当别论），因此 `call` 后的下一条指令并不必然是 Leader。选项 B、C、D 则是教科书标准的基本块首指令三大判定准则。',
  },
  {
    id: 'comp-08-q04',
    course: 'compiler',
    chapterSlug: '08-control-flow',
    chapterTitle: CHAPTER_TITLE_MAP['08-control-flow'],
    source: '复习精要自测',
    category: '拉链与回填核心动机',
    kind: 'single',
    question:
      '在布尔表达式与控制流语句翻译中，编译器采用“拉链与回填（Backpatching）”技术的最核心动机是：',
    options: [
      '单遍扫描生成四元式时，前向跳转的目标地址尚未确定；通过将跳往同一未知目标的四元式串联成链表，在目标语句产生时一键批量填补地址，避免二次遍历。',
      '为了把所有的递归函数调用自动改写为尾递归循环迭代。',
      '为了在词法分析阶段消除所有自然循环与回边。',
      '为了直接绕过中间代码阶段而输出目标硬件机器码。',
    ],
    answer: 0,
    explanation:
      '选项 A 正确：线性单遍扫描翻译时遇到 `if (a < b)` 或 `else` 跳转，后续分支的起始四元式编号尚未分配。编译器先生成跳转目标留空（如 `0`）的未完成四元式，利用 `truelist`/`falselist`/`nextlist` 把等待同一个目标的指令编号串联成链，等到后续目标标号 `M.quad` 确定时调用 `backpatch` 一次性填齐，兼具高效性与单遍性。选项 B、C、D 均与拉链回填动机无关。',
  },
  {
    id: 'comp-08-q05',
    course: 'compiler',
    chapterSlug: '08-control-flow',
    chapterTitle: CHAPTER_TITLE_MAP['08-control-flow'],
    source: '经典综合大题',
    category: '布尔短路与控制流拉链回填综合',
    kind: 'open',
    question:
      '给定 C 语言控制流程序段（如下所示），假定生成的四元式指令从标号 `100` 开始顺序存放。请给出：\n1. 依据运算符优先级拆解布尔表达式结构，说明翻译过程中 `truelist`、`falselist` 与 `nextlist` 的变迁；\n2. 关键的 `makelist`、`merge` 与 `backpatch` 调用时机及参数；\n3. 全部地址回填完成后的最终四元式代码序列。',
    codeBlock: {
      lang: 'c',
      code: 'if (a < b || c < d && e < f)\n    x = y + z;\nelse\n    x = y - z;',
    },
    relatedKnowledge: [
      {
        title: '布尔表达式与控制流拉链回填全解',
        summary:
          '逻辑运算优先级 `! > && > ||`；每遇到关系比较生成“真跳+假跳”一对四元式；用标记符 `M` 捕获目标标号，`N` 在 `then` 末尾生成跳过 `else` 的无条件转移。',
        linkLabel: '查看经典综合大题',
        linkHref: '/compiler/review/05-classic-problems/',
      },
    ],
    thinkingGuide: [
      '先确定运算符优先级：`&&` 高于 `||`，因此条件等价于 `E1 || (E2 && E3)`（`E1: a<b`、`E2: c<d`、`E3: e<f`）。',
      '依次为 `a < b` 生成 `100, 101`；遭遇 `||` 回填 `E1.falselist` 到 `102`；为 `c < d` 生成 `102, 103`；遭遇 `&&` 回填 `E2.truelist` 到 `104`；为 `e < f` 生成 `104, 105`。',
      '合并得到总链 `E.truelist = {100, 104}` 与 `E.falselist = {103, 105}`；再分别生成 `then`（106-108，含跳过 `else` 的 `108`）与 `else`（109-110）并完成全部回填。',
    ],
    referenceAnswer:
      '### 第一步：优先级与表达式结构拆解\n' +
      '因为 `&&` 的优先级高于 `||`，原布尔表达式等价于 $E_1 \\parallel (E_2 \\&\\& E_3)$，其中：$E_1 = (a < b)$，$E_2 = (c < d)$，$E_3 = (e < f)$。\n\n' +
      '### 第二步：四元式发射与链表回填操作序列\n' +
      '1. **翻译 $E_1$ (`a < b`)**：\n' +
      '   - `100: (j<, a, b, 0)` $\\implies$ $E_1.\\text{truelist} = \\text{makelist}(100)$\n' +
      '   - `101: (j, _, _, 0)` $\\implies$ $E_1.\\text{falselist} = \\text{makelist}(101)$\n' +
      '2. **遇 `||`，准备测试 $E_2$（下一标号 102）**：\n' +
      '   - 执行 $\\text{backpatch}(E_1.\\text{falselist}, 102)$（将 `101` 回填为 `102`）\n' +
      '3. **翻译 $E_2$ (`c < d`)**：\n' +
      '   - `102: (j<, c, d, 0)` $\\implies$ $E_2.\\text{truelist} = \\text{makelist}(102)$\n' +
      '   - `103: (j, _, _, 0)` $\\implies$ $E_2.\\text{falselist} = \\text{makelist}(103)$\n' +
      '4. **遇 `&&`，准备测试 $E_3$（下一标号 104）**：\n' +
      '   - 执行 $\\text{backpatch}(E_2.\\text{truelist}, 104)$（将 `102` 回填为 `104`）\n' +
      '5. **翻译 $E_3$ (`e < f`)**：\n' +
      '   - `104: (j<, e, f, 0)` $\\implies$ $E_3.\\text{truelist} = \\text{makelist}(104)$\n' +
      '   - `105: (j, _, _, 0)` $\\implies$ $E_3.\\text{falselist} = \\text{makelist}(105)$\n' +
      '6. **逐层合并链**：\n' +
      '   - $E_{23} = E_2 \\&\\& E_3$：$E_{23}.\\text{truelist} = \\{104\\}$，$E_{23}.\\text{falselist} = \\text{merge}(E_2.\\text{falselist}, E_3.\\text{falselist}) = \\{103, 105\\}$\n' +
      '   - $E = E_1 \\parallel E_{23}$：$E.\\text{truelist} = \\text{merge}(E_1.\\text{truelist}, E_{23}.\\text{truelist}) = \\{100, 104\\}$，$E.\\text{falselist} = \\{103, 105\\}$\n' +
      '7. **翻译 `then` 块（入口标号 106）与 `N` 跳转**：\n' +
      '   - 执行 $\\text{backpatch}(E.\\text{truelist}, 106)$（将 `100, 104` 回填为 `106`）\n' +
      '   - `106: (+, y, z, T1)`\n' +
      '   - `107: (:=, T1, _, x)`\n' +
      '   - `108: (j, _, _, 0)` $\\implies$ $N.\\text{nextlist} = \\text{makelist}(108)$\n' +
      '8. **翻译 `else` 块（入口标号 109）与整体出口（111）**：\n' +
      '   - 执行 $\\text{backpatch}(E.\\text{falselist}, 109)$（将 `103, 105` 回填为 `109`）\n' +
      '   - `109: (-, y, z, T2)`\n' +
      '   - `110: (:=, T2, _, x)`\n' +
      '   - 语句出口为 `111`，执行 $\\text{backpatch}(N.\\text{nextlist}, 111)$（将 `108` 回填为 `111`）。\n\n' +
      '### 第三步：最终完整四元式序列\n\n' +
      '```text\n' +
      '100: (j<, a, b, 106)    ; a < b 为真短路进入 then\n' +
      '101: (j,  _, _, 102)    ; a < b 为假转向测试 c < d\n' +
      '102: (j<, c, d, 104)    ; c < d 为真转向测试 e < f\n' +
      '103: (j,  _, _, 109)    ; c < d 为假短路进入 else\n' +
      '104: (j<, e, f, 106)    ; e < f 为真进入 then\n' +
      '105: (j,  _, _, 109)    ; e < f 为假进入 else\n' +
      '106: (+,  y, z, T1)     ; then 分支起始\n' +
      '107: (:=, T1, _, x)\n' +
      '108: (j,  _, _, 111)    ; 执行完 then 跳过 else\n' +
      '109: (-,  y, z, T2)     ; else 分支起始\n' +
      '110: (:=, T2, _, x)\n' +
      '111: ...                ; if-else 语句出口\n' +
      '```',
    keyPoints: [
      '正确按优先级 && > || 拆解为 E1 || (E2 && E3)',
      '准确执行三组关键回填：E1.falselist->102、E2.truelist->104、E.truelist->106、E.falselist->109、N.nextlist->111',
      '正确合并 E.truelist={100,104} 与 E.falselist={103,105}',
      '写出 100~111 全部完整四元式及准确跳转目标',
    ],
  },
  {
    id: 'comp-08-q06',
    course: 'compiler',
    chapterSlug: '08-control-flow',
    chapterTitle: CHAPTER_TITLE_MAP['08-control-flow'],
    source: '讲义思考题',
    category: '中间语言意义与逆波兰式',
    kind: 'open',
    question:
      '现代编译器很少直接把源代码翻译成具体机器指令，而是普遍引入中间代码（IR）。请说明引入中间代码的三大工程价值；并解释“逆波兰表示法（后缀式）”的基本特征及如何基于栈对后缀式 `a b c * +` 求值。',
    relatedKnowledge: [
      {
        title: '中间表示（IR）与工程解耦',
        summary:
          '统一中间表示将 $M$ 种源语言乘 $N$ 种目标架构的 $M \\times N$ 复杂度降为 $M + N$ 架构，同时承载所有机器无关优化。',
        linkLabel: '查看第 08 讲',
        linkHref: '/compiler/08-control-flow/',
      },
    ],
    thinkingGuide: [
      '总结 IR 三大意义：前后端解耦（$M+N$）、便于机器无关优化、提升可移植性与工程可维护性。',
      '说明逆波兰式特征：操作数在前、操作符在后，彻底省去括号而精确表达运算优先级。',
      '演示 `a b c * +` 的栈操作过程。',
    ],
    referenceAnswer:
      '### 1. 引入中间代码的三大工程意义\n' +
      '1. **前后端解耦，降低开发成本**：若支持 $M$ 种前端语言与 $N$ 种后端硬件架构，引入通用 IR 后只需开发 $M$ 个前端和 $N$ 个后端，整体工作量从 $M \\times N$ 降至 **$M + N$**。\n' +
      '2. **便于机器无关优化**：死代码消除、公共子表达式消除、循环不变代码外提等中端优化可直接在结构清晰的 IR 上统一实现，无需针对每种机器重写。\n' +
      '3. **提高可移植性与调试隔离度**：移植编译器到新处理器只需替换后端代码生成器，且前端逻辑与硬件指令细节互不污染。\n\n' +
      '### 2. 逆波兰表示法（后缀式）与求值\n' +
      '- **核心特征**：将算符紧跟放在其操作数之后（`op1 op2 op`），按运算优先级顺序列出，**无需任何括号即可唯一无歧义地确定求值顺序**。\n' +
      '- **基于操作数栈对 `a b c * +`（等价中缀 `a + b * c`）求值**：\n' +
      '  1. 扫描 `a`、`b`、`c`：依次压栈，栈底到栈顶为 `[a, b, c]`；\n' +
      '  2. 遇到 `*`：弹出栈顶两个操作数 `c` 与 `b`，计算 `b * c` 后将结果压回栈，栈为 `[a, (b*c)]`；\n' +
      '  3. 遇到 `+`：弹出 `(b*c)` 与 `a`，计算 `a + (b * c)` 压栈，即为最终表达式结果。',
    keyPoints: [
      '准确说出“M+N 前后端解耦”、“机器无关优化平台”、“可移植性”三大价值',
      '解释逆波兰式操作数在前算符在后、去括号无歧义的特点',
      '正确演示后缀式 `a b c * +` 的压栈弹栈计算过程',
    ],
  },
  {
    id: 'comp-08-q07',
    course: 'compiler',
    chapterSlug: '08-control-flow',
    chapterTitle: CHAPTER_TITLE_MAP['08-control-flow'],
    source: '讲义思考题',
    category: '语法树 vs 有向无环图 DAG',
    kind: 'open',
    question:
      '抽象语法树（AST）与有向无环图（DAG）同属树形/图状中间表示。试对比二者的结构差异，说明对于表达式 `a + a * (b - c) + (b - c) * d` 在 DAG 中是如何合并节点以消除冗余计算的，并指出使用 DAG 时需警惕什么语义前提？',
    relatedKnowledge: [
      {
        title: 'AST 与基本块 DAG 优化',
        summary:
          'DAG 通过“值编号/哈希表查找是否已存在同运算符同操作数节点”的方式，自动识别并共享同一基本块中的公共子表达式。',
        linkLabel: '查看第 08 讲',
        linkHref: '/compiler/08-control-flow/',
      },
    ],
    thinkingGuide: [
      '对比结构：AST 是严格的树（相同子表达式会重复建子树），DAG 允许一个节点被多个父节点指向（共享子节点）。',
      '分析 `a + a * (b - c) + (b - c) * d` 中的重复单元：`a`、`b - c` 等节点只建立一次。',
      '指出副作用警惕：若中间有函数调用副作用、数组越界或指针别名重写入，共享节点前必须进行别名/副作用检查。',
    ],
    referenceAnswer:
      '### 1. AST 与 DAG 的结构对比\n' +
      '- **抽象语法树（AST）**：严格满足树的拓扑约束（除根节点外每个节点入度均为 1），忠实反映源码句法组合层次，相同的变量或公共子表达式在树中会被**重复创建多个独立副本**。\n' +
      '- **有向无环图（DAG）**：允许公共子节点拥有**多个入度指针（被多个父运算共享）**，是去除句法冗余后的紧凑优化型中间表示。\n\n' +
      '### 2. 对 `a + a * (b - c) + (b - c) * d` 的合并机制\n' +
      '构建 DAG 时使用构造查找表（值编号）：\n' +
      '- 叶节点 `a`、`b`、`c`、`d` 各仅创建一个节点；\n' +
      '- 构建左侧 `b - c` 时生成节点 $n_1 = (-, b, c)$；\n' +
      '- 稍后遇到第二个 `(b - c)` 时，经查表发现操作符 `-` 且左右操作数仍指向相同的 `b` 与 `c` 版本，因此**直接复用节点 $n_1$** 而不另行分配减法节点，使 $n_1$ 同时作为 `* a` 和 `* d` 两个乘法节点的子节点。\n' +
      '由此一目了然地识别并消除了公共子表达式 `b - c` 的重复求值。\n\n' +
      '### 3. 使用 DAG 的语义前提警惕\n' +
      '1. **变量重赋值版本区分**：同一基本块内若 `b` 在两次出现之间被修改，后一次 `b - c` 对应的是新版本，不能直接合并；\n' +
      '2. **副作用与指针别名**：含函数调用（可能有 I/O 或修改全局变量）或通过指针间接写内存的子表达式，不可随意视作纯公共子表达式合并。',
    keyPoints: [
      '对比 AST（严格树、节点不共享）与 DAG（允许共享节点、去重公共子表达式）',
      '说明节点 `b - c` 与叶节点 `a` 被复用共享的具体构建过程',
      '指出变量版本更新、函数副作用及指针别名等合并约束条件',
    ],
  },
  {
    id: 'comp-08-q08',
    course: 'compiler',
    chapterSlug: '08-control-flow',
    chapterTitle: CHAPTER_TITLE_MAP['08-control-flow'],
    source: '讲义思考题',
    category: '赋值语句翻译与地址偏移计算',
    kind: 'open',
    question:
      '请写出简单算术赋值语句（如 `S -> id := E`，`E -> E1 + E2 | ( E1 ) | id`）生成四元式的语法制导翻译动作；并解释编译器在翻译局部声明语句时是如何根据数据类型宽度累计计算变量相对地址偏移量（`offset`）的。',
    relatedKnowledge: [
      {
        title: '赋值语句翻译与地址分配',
        summary:
          '算术表达树采用综合属性 `E.place` 传递结果存放位置（变量名或新生成的临时变量 `newtemp()`）；声明序列则维护全局或局部偏移指针 `offset` 递增对齐。',
        linkLabel: '查看第 08 讲',
        linkHref: '/compiler/08-control-flow/',
      },
    ],
    thinkingGuide: [
      '定义属性 `E.place`、`newtemp()`、`lookup(id)` 与 `emit(op, arg1, arg2, res)`。',
      '写出 `S -> id := E` 与 `E -> E1 + E2`、`E -> - E1` 等经典四元式发射动作。',
      '说明偏移量计算：`offset` 从 `0` 起步，每声明变量就登记当前 `offset` 至符号表后执行 `offset += type.width`（提及对齐与数组元素宽乘积）。',
    ],
    referenceAnswer:
      '### 1. 算术赋值语句的四元式 SDT 规则\n' +
      '引入属性 `E.place` 表示存放表达式结果的变量名或临时变量；`newtemp()` 分配新临时变量；`emit()` 输出四元式；`lookup()` 检查变量是否已声明：\n' +
      '- $S \\to \\text{id} := E \\quad \\{ p = \\text{lookup}(\\text{id.name});\\ \\text{if } p \\text{ emit}(\\text{":="}, E.\\text{place}, \\text{"\\_"}, p) \\text{ else error();} \\}$\n' +
      '- $E \\to E_1 + E_2 \\quad \\{ E.\\text{place} = \\text{newtemp}();\\ \\text{emit}(\\text{"+"}, E_1.\\text{place}, E_2.\\text{place}, E.\\text{place}) \\}$\n' +
      '- $E \\to - E_1 \\quad \\{ E.\\text{place} = \\text{newtemp}();\\ \\text{emit}(\\text{"uminus"}, E_1.\\text{place}, \\text{"\\_"}, E.\\text{place}) \\}$\n' +
      '- $E \\to ( E_1 ) \\quad \\{ E.\\text{place} = E_1.\\text{place} \\}$\n' +
      '- $E \\to \\text{id} \\quad \\{ p = \\text{lookup}(\\text{id.name});\\ \\text{if } p\\ E.\\text{place} = p \\text{ else error();} \\}$\n\n' +
      '### 2. 局部变量相对地址偏移量（`offset`）计算\n' +
      '在函数或作用域起始初始化偏移量计数器 `offset = 0`：\n' +
      '1. 解析类型 `T` 时确定其字节宽度 `T.width`（例如 `int` 占 4 字节、`double` 占 8 字节；若是数组 `array[n] of T0` 则为 `n * T0.width`）；\n' +
      '2. 遇到变量声明 `T id` 时，若考虑硬件对齐（如按 4/8 字节向上对齐），先将 `offset` 对齐，再把 `(id.name, T.type, offset)` 填入当前符号表条目；\n' +
      '3. 随后递增累计：`offset = offset + T.width`，为下一个变量或当前栈帧总大小统计留出位置。',
    keyPoints: [
      '写出 S -> id := E、E -> E1 + E2 与 E -> id 的正确 place 属性与 emit 动作',
      '说清 newtemp() 临时变量分配与 lookup 符号表查表过程',
      '阐明根据类型宽度（含数组与对齐）累计更新 offset 并存入符号表的逻辑',
    ],
  },
  {
    id: 'comp-08-q09',
    course: 'compiler',
    chapterSlug: '08-control-flow',
    chapterTitle: CHAPTER_TITLE_MAP['08-control-flow'],
    source: '讲义思考题',
    category: '类型检查与隐式拓宽转换',
    kind: 'open',
    question:
      '在强静态类型语言的语义翻译中，遇到诸如 `int a; float b, c; c = a + b;` 的混合类型算术表达式时，编译器应如何进行类型推导检查，并生成隐式拓宽转换（Type Coercion）四元式？请给出具体四元式产出与原理说明。',
    relatedKnowledge: [
      {
        title: '类型检查与隐式类型提升',
        summary:
          'CPU 的整数加法指令与浮点加法指令截然不同，编译器必须在 IR 中显式插入类型转换指令，禁止对不同编码表示的数据直接按位运算。',
        linkLabel: '查看第 08 讲',
        linkHref: '/compiler/08-control-flow/',
      },
    ],
    thinkingGuide: [
      '阐述类型等级格/提升规则：如 `int` 可安全无损拓宽（Widen）为 `float`。',
      '对比类型一致与不一致两种分支的处理：相同则直接发射对应算术四元式；不同则对低宽度一侧发射转换四元式存入新临时变量后再运算。',
      '给出 `c = a + b` 的实际四元式输出。',
    ],
    referenceAnswer:
      '### 1. 类型检查与拓宽转换（Widening Coercion）机制\n' +
      '在计算机底层，`int`（补码定点表示）与 `float`（IEEE 754 浮点表示）二进制编码完全不兼容。遇到二元运算 `E -> E1 + E2` 时：\n' +
      '1. 首先检查 `E1.type` 与 `E2.type` 是否合法可运算（若出现不可运算类型如指针相加或结构体相加，立即报类型错误）；\n' +
      '2. 定义类型格序（如 `char < int < long < float < double`），`max(t1, t2)` 决定结果类型 `E.type`；\n' +
      '3. 若两者类型一致（同为 `int` 或同为 `float`），直接发射整数加 `(+i, ...)` 或浮点加 `(+f, ...)`；\n' +
      '4. 若两者类型不一致，对较窄的一侧生成显式拓宽转换四元式存入新临时变量 `T1`，再用 `T1` 与另一操作数进行高位类型运算。\n\n' +
      '### 2. `c = a + b`（`a` 为 `int`，`b, c` 为 `float`）的四元式结果\n' +
      '```text\n' +
      '1: (intToFloat, a, _, T1)    ; 将 int 型 a 转换为 IEEE 754 浮点存入 T1\n' +
      '2: (f+, T1, b, T2)           ; 执行浮点加法\n' +
      '3: (:=, T2, _, c)            ; 赋值结果存入 float 型变量 c\n' +
      '```\n' +
      '（若左值赋值时出现高精度赋给低精度，如 `int x = 3.5;`，则对应生成窄化截断转换 `floatToInt` 或发出精度丢失告警。）',
    keyPoints: [
      '阐明整数与浮点二进制编码不兼容，需类型检查与格序判定 max(t1, t2)',
      '准确写出不匹配时发射显式转换四元式 (intToFloat, a, _, T1) 再做浮点运算的规则',
      '给出 c = a + b 完整的三行四元式输出序列',
    ],
  },
  {
    id: 'comp-08-q10',
    course: 'compiler',
    chapterSlug: '08-control-flow',
    chapterTitle: CHAPTER_TITLE_MAP['08-control-flow'],
    source: '讲义思考题',
    category: '布尔表达式数值法与短路转移法',
    kind: 'open',
    question:
      '翻译布尔表达式通常有“数值表示法”和“控制流转移法（短路求值）”两种策略。请全面对比二者的机制差异，并从性能与运行时安全两个角度说明为什么控制语句中的条件几乎全部采用短路求值法？',
    relatedKnowledge: [
      {
        title: '数值编码 vs 短路控制流',
        summary:
          '数值法像普通算术一样计算 0/1 存入临时变量；短路法直接把布尔值转化为向真/假分支目标的程序跳转流。',
        linkLabel: '查看第 08 讲',
        linkHref: '/compiler/08-control-flow/',
      },
    ],
    thinkingGuide: [
      '说明数值表示法的特征（计算并物化出 `0/1` 数值，常用于 `bool flag = a < b && c < d;` 赋值场景）与控制流转移法（无物化值，直接生成条件与无条件跳转）。',
      '从性能角度（无需计算多余右操作数及消除无关临时变量）与安全角度（经典指针判空 `p != NULL && p->val > 0`、分母判零 `y != 0 && x / y > 1`）解析短路意义。',
    ],
    referenceAnswer:
      '### 1. 两种翻译策略的机制对比\n' +
      '- **数值表示法**：将 `true`/`false` 分别编码为整数 `1` 和 `0`，像普通算术运算一样自底向上生成四元式计算并把结果存入临时变量 `t`（如 `t1 = a < b; t2 = c < d; t3 = t1 && t2;`）。若最终用于控制流，还需在最后额外判断一次 `if t3 != 0 goto ...`。\n' +
      '- **控制流转移法（短路求值）**：根本不为布尔子表达式计算显式 `0/1` 数值，而是将其直接翻译成一对条件/无条件跳转指令，通过真出口与假出口直接把控制流导向后续语句块。\n\n' +
      '### 2. 控制流条件采用短路求值法的两大核心动因\n' +
      '1. **运行性能优化**：对于 `A && B`，一旦 `A` 为假即可立即跃向 `else` 或出口，完全跳过 `B` 甚至可能是耗时函数的执行；对于 `A || B`，只要 `A` 为真就立刻跳入 `then` 分支，大幅减少运行期冗余计算与临时变量开销。\n' +
      '2. **保障程序运行时安全（前哨守卫模式）**：现代语言大量依赖短路保证前提保护条件先成立，例如：\n' +
      '   - 指针防空解引用：`if (p != NULL && p->data > 0)`\n' +
      '   - 防除零异常：`if (y != 0 && x / y > threshold)`\n' +
      '   - 数组防越界：`if (i < len && arr[i] == target)`\n' +
      '   若采用非短路数值法同时求值左右两侧，上述代码在非法边界下将直接引发空指针崩溃、除零异常或越界故障！',
    keyPoints: [
      '对比数值表示法（物化 0/1 到临时变量）与控制流法（直接转化为条件跳转）',
      '从节省算力与临时变量说明短路求值的性能优势',
      '以防空指针、防除零、防数组越界等哨兵守卫说明安全必要性',
    ],
  },
  {
    id: 'comp-08-q11',
    course: 'compiler',
    chapterSlug: '08-control-flow',
    chapterTitle: CHAPTER_TITLE_MAP['08-control-flow'],
    source: '讲义思考题',
    category: 'truelist/falselist 与逻辑运算回填规则',
    kind: 'open',
    question:
      '在基于拉链回填的布尔表达式控制流翻译中，请定义综合属性 `truelist`、`falselist` 以及空标记非终结符 $M \\to \\varepsilon$（$M.\\text{quad}$）的作用，并完整写出 `E -> E1 || M E2`、`E -> E1 && M E2`、`E -> ! E1` 与 `E -> a relop b` 四条规则的翻译动作。',
    relatedKnowledge: [
      {
        title: '布尔拉链属性文法标准模板',
        summary:
          '自底向上分析中由于需要先知道右操作数 $E_2$ 的首条四元式编号才能回填 $E_1$ 的跳转链，故必须在操作符后紧跟插入空产生式 $M \\to \\varepsilon$ 捕获 `nextquad`。',
        linkLabel: '查看第 08 讲',
        linkHref: '/compiler/08-control-flow/',
      },
    ],
    thinkingGuide: [
      '定义 `truelist`/`falselist`（存放尚未填好跳转目标的四元式标号链表）和 `M -> ε { M.quad = nextquad }`（记录后续代码段起点的位置快照）。',
      '逐条写出 `||`（回填 `E1.falselist`）、`&&`（回填 `E1.truelist`）、`!`（互换真假链）、`a relop b`（生成真跳转与假跳转各一条四元式）。',
    ],
    referenceAnswer:
      '### 1. 核心属性与标记非终结符定义\n' +
      '- **`E.truelist`**：记录当布尔表达式 $E$ 为真时应当跳转的所有**目标地址尚未确定的条件/无条件跳转四元式编号链表**。\n' +
      '- **`E.falselist`**：记录当布尔表达式 $E$ 为假时应当跳转的所有未定目标地址的四元式编号链表。\n' +
      '- **空标记 $M \\to \\varepsilon$**：在自底向上归约到 $M$ 的那一刻立即捕获即将生成的下一条四元式编号：$M.\\text{quad} = \\text{nextquad}$，作为紧随其后的代码块的入口地址标记。\n\n' +
      '### 2. 四条核心翻译动作\n' +
      '1. **逻辑或 `E -> E1 || M E2`**：\n' +
      '   - `backpatch(E1.falselist, M.quad)`（`E1` 为假才继续测 `E2`）\n' +
      '   - `E.truelist = merge(E1.truelist, E2.truelist)`\n' +
      '   - `E.falselist = E2.falselist`\n' +
      '2. **逻辑与 `E -> E1 && M E2`**：\n' +
      '   - `backpatch(E1.truelist, M.quad)`（`E1` 为真才继续测 `E2`）\n' +
      '   - `E.truelist = E2.truelist`\n' +
      '   - `E.falselist = merge(E1.falselist, E2.falselist)`\n' +
      '3. **逻辑非 `E -> ! E1`**：\n' +
      '   - `E.truelist = E1.falselist`\n' +
      '   - `E.falselist = E1.truelist`（不产生任何四元式，仅零成本指针交换）\n' +
      '4. **关系比较 `E -> a relop b`**：\n' +
      '   - `E.truelist = makelist(nextquad); emit(\'j\' + relop, a, b, 0)`\n' +
      '   - `E.falselist = makelist(nextquad); emit(\'j\', \'_\', \'_\', 0)`',
    keyPoints: [
      '准确阐明 truelist/falselist 存储未填跳转地址的链表及 M.quad = nextquad 的快照作用',
      '正确写出 || 与 && 的回填目标与链表合并逻辑',
      '正确写出 ! 取反的指针互换（零指令生成）与关系表达式的两条四元式发射',
    ],
  },
  {
    id: 'comp-08-q12',
    course: 'compiler',
    chapterSlug: '08-control-flow',
    chapterTitle: CHAPTER_TITLE_MAP['08-control-flow'],
    source: '讲义思考题',
    category: '回填三原语与 if-then 翻译模式',
    kind: 'open',
    question:
      '控制流拉链回填依托 `makelist`、`merge` 与 `backpatch` 三个核心原语完成。请说明这三个原语的精确功能，并写出单分支语句 `S -> if ( B ) M S1` 的语法制导翻译规则，解释为什么最终 `S.nextlist` 需要将 `B.falselist` 与 `S1.nextlist` 合并。',
    relatedKnowledge: [
      {
        title: '拉链回填三原语与语句 `nextlist`',
        summary:
          '语句属性 `S.nextlist` 表示“执行完语句 $S$（或跳过 $S$）后需无条件跳出到 $S$ 之后第一条语句”的所有未定目标跳转链。',
        linkLabel: '查看第 08 讲',
        linkHref: '/compiler/08-control-flow/',
      },
    ],
    thinkingGuide: [
      '逐一定义 `makelist(i)`、`merge(p1, p2)`、`backpatch(p, quad)` 的输入、输出和副作用。',
      '写出 `S -> if ( B ) M S1` 的回填和属性赋值动作。',
      '分析语句结束后有两条路径流向 `S` 的下一条语句：一是 `B` 为假跳过 `S1`，二是 `S1` 内部执行完通过跳出链流出。',
    ],
    referenceAnswer:
      '### 1. 回填三核心原语功能定义\n' +
      '- **`makelist(i)`**：创建一个仅包含单个四元式标号 `i` 的新链表，并返回指向该链表的指针。\n' +
      '- **`merge(p1, p2)`**：把分别由 `p1` 与 `p2` 指向的两个链表首尾拼接合并成一个链表（不改变四元式内容），并返回合并后的链表指针。\n' +
      '- **`backpatch(p, quad)`**：顺着链表 `p` 遍历其中记录的每一个四元式标号，将它们的第 4 字段（跳转目标地址）全部统一改写为实际地址 `quad`。\n\n' +
      '### 2. 单分支 `S -> if ( B ) M S1` 的翻译模式\n' +
      '- **`backpatch(B.truelist, M.quad)`**：当条件 `B` 为真时，跳转到 `M.quad` 即 `S1` 代码块的首条四元式。\n' +
      '- **`S.nextlist = merge(B.falselist, S1.nextlist)`**：将 `B` 的假出口链与 `S1` 的后继出口链合并成整个 `if` 语句的后继出口链 `S.nextlist`。\n\n' +
      '### 3. 合并两条链的原因\n' +
      '执行完 `if (B) S1` 之后，能够直接越过 `S` 到达紧随整个 `if` 语句之后指令的路径有两条：\n' +
      '1. `B` 为假时根本不进入 `S1`，必须从 `B.falselist` 跳到整个 `if` 结束后的下一条指令；\n' +
      '2. `B` 为真进入 `S1`，若 `S1` 自身末尾含有待跳出的分支跳转（如嵌套 `if` 产生的 `S1.nextlist`），它们同样需要统一落到整个 `if` 结束后的下一条指令。\n' +
      '因此必须在 `S.nextlist` 中合并这两者，等待外部后继语句（或整个程序尾部）的 `M_next` 出现时一并回填。',
    keyPoints: [
      '准确定义 makelist、merge、backpatch 的函数职责',
      '写出 S -> if ( B ) M S1 的两行精确语义动作',
      '说明 B.falselist（跳过 S1）与 S1.nextlist（执行完 S1 流出）均需指向外层后继指令',
    ],
  },
  {
    id: 'comp-08-q13',
    course: 'compiler',
    chapterSlug: '08-control-flow',
    chapterTitle: CHAPTER_TITLE_MAP['08-control-flow'],
    source: '讲义思考题',
    category: 'if-then-else 翻译与 N 标记跳出指令',
    kind: 'open',
    question:
      '在翻译双分支语句 `if (B) S1 else S2` 时，文法产生式通常写作 `S -> if ( B ) M1 S1 N else M2 S2`。请写出其中标记非终结符 `N -> ε` 的语义动作与作用，并给出整个 `if-then-else` 语句的完整翻译规则。',
    relatedKnowledge: [
      {
        title: '双分支控制流标记符 M 与 N',
        summary:
          '`M -> ε` 只读不写（记录 `M.quad = nextquad`）；`N -> ε` 既生成代码又创建链（发射一条无条件跳转 `(j, _, _, 0)` 防止 `then` 块向下穿透进 `else` 块）。',
        linkLabel: '查看第 08 讲',
        linkHref: '/compiler/08-control-flow/',
      },
    ],
    thinkingGuide: [
      '分析顺序布局下的天然漏洞：`then` 块 `S1` 放在内存前面，`else` 块 `S2` 紧挨其后，如果没有跳转指令，执行完 `S1` 会“贯穿（fall through）”到 `S2`！',
      '写出 `N -> ε` 动作：`N.nextlist = makelist(nextquad); emit(\'j\', \'_\', \'_\', 0);`。',
      '写出 `S -> if (B) M1 S1 N else M2 S2` 中 `B.truelist`、`B.falselist` 与 `S.nextlist` 的三条处理语句。',
    ],
    referenceAnswer:
      '### 1. 标记非终结符 `N -> ε` 的动作与关键作用\n' +
      '在生成四元式序列时，`then` 分支代码 `S1` 紧接着位于 `else` 分支代码 `S2` 之前。当 `S1` 顺序执行结束时，如果不在其末尾放置一条无条件跳转指令，CPU 控制流就会继续向下掉入并错误执行 `S2`！\n\n' +
      '因此引入空产生式 **`N -> ε`** 并附着动作：\n' +
      '- `N.nextlist = makelist(nextquad)`\n' +
      '- `emit(\'j\', \'_\', \'_\', 0)`\n' +
      '该动作在 `S1` 尾部发射一条目标待定的无条件转移四元式，使执行完 `then` 分支后直接跳过 `else` 分支直达整个语句出口。\n\n' +
      '### 2. `S -> if ( B ) M1 S1 N else M2 S2` 完整翻译规则\n' +
      '1. **`backpatch(B.truelist, M1.quad)`**：条件 `B` 为真跳转到 `S1` 入口；\n' +
      '2. **`backpatch(B.falselist, M2.quad)`**：条件 `B` 为假跳转到 `S2` 入口；\n' +
      '3. **`temp = merge(S1.nextlist, N.nextlist); S.nextlist = merge(temp, S2.nextlist)`**：将 `S1` 流出链、`N` 发射的跳过 `else` 无条件跳出链、以及 `S2` 流出链全部合并到 `S.nextlist`，由外层下一条指令统一回填为整个 `if-else` 的汇合出口。',
    keyPoints: [
      '阐明 N -> ε 发射无条件跳转以防止 then 块穿透执行 else 块',
      '准确写出 N 的语义动作：makelist(nextquad) 与 emit(j, _, _, 0)',
      '准确写出 B.truelist->M1.quad、B.falselist->M2.quad 以及三链合并入 S.nextlist',
    ],
  },
  {
    id: 'comp-08-q14',
    course: 'compiler',
    chapterSlug: '08-control-flow',
    chapterTitle: CHAPTER_TITLE_MAP['08-control-flow'],
    source: '讲义思考题',
    category: 'while-do 与 repeat-until 循环翻译对比',
    kind: 'open',
    question:
      '请对比 `while (B) S1`（前测循环）与 `repeat S1 until B`（或 `do S1 while (B)`，后测循环）在中间代码四元式结构上的差异，分别写出二者的拉链回填翻译模式，指出循环回跳指令的生成位置。',
    relatedKnowledge: [
      {
        title: '循环语句控制流翻译拓扑',
        summary:
          '`while` 需两个标记 `M1`（条件起点）和 `M2`（循环体起点），循环体末尾必须补发跳回 `M1.quad` 的无条件转移；`repeat-until` 可直接把条件判断放在循环体之后。',
        linkLabel: '查看第 08 讲',
        linkHref: '/compiler/08-control-flow/',
      },
    ],
    thinkingGuide: [
      '对 `while` 写出产生式 `S -> while M1 ( B ) M2 S1` 及 4 个动作（两处回填、补发回边无条件跳转、`S.nextlist = B.falselist`）。',
      '对 `repeat S1 until B`（当 `B` 为假继续循环、`B` 为真跳出；或说明 `do-while` 条件极性相反）写出 `S -> repeat M1 S1 until M2 B` 翻译规则。',
      '重点对比：为何 `while` 末尾必须发射无条件回跳，而 `repeat` 循环可由 `B.falselist` 直接回跳无需额外无条件指令。',
    ],
    referenceAnswer:
      '### 1. `while (B) S1` 循环的翻译模式\n' +
      '产生式形式：`S -> while M1 ( B ) M2 S1`\n' +
      '- `M1.quad` 标记条件表达式 `B` 的首行（每轮迭代重新求值跳转的回边目标）；\n' +
      '- `M2.quad` 标记循环体 `S1` 的首行。\n' +
      '语义动作：\n' +
      '1. `backpatch(S1.nextlist, M1.quad)`（循环体正常结束或含分支流出时，回跳重测条件 `B`）；\n' +
      '2. `backpatch(B.truelist, M2.quad)`（条件为真时进入循环体 `S1`）；\n' +
      '3. `S.nextlist = B.falselist`（条件为假时退出整个 `while` 循环）；\n' +
      '4. `emit(\'j\', \'_\', \'_\', M1.quad)`（**关键**：在循环体 `S1` 末尾显式发射一条跳回 `M1.quad` 的无条件跳转四元式，形成执行闭环）。\n\n' +
      '### 2. `repeat S1 until B`（后测循环）的翻译模式\n' +
      '产生式形式：`S -> repeat M1 S1 until M2 B`\n' +
      '- 控制流先顺序执行 `S1`（至少执行 1 次），再到达 `M2` 处测试条件 `B`。\n' +
      '语义动作：\n' +
      '1. `backpatch(S1.nextlist, M2.quad)`（`S1` 内部结束流向条件测试 `B` 起点 `M2.quad`）；\n' +
      '2. `backpatch(B.falselist, M1.quad)`（`until` 条件为假时，直接利用条件本身的假链跳回循环体首行 `M1.quad`）；\n' +
      '3. `S.nextlist = B.truelist`（条件为真时跳出循环，流向后续代码）。\n' +
      '（注：若为 C 风格 `do S1 while (B)`，极性恰好相反：`backpatch(B.truelist, M1.quad)` 且 `S.nextlist = B.falselist`。）\n\n' +
      '### 3. 核心结构差异\n' +
      '`while` 必须借助**双标记（条件首 + 体首）**并在循环体尾部额外发射一条 `(j, _, _, M1.quad)` 无条件跳转；而 `repeat-until` / `do-while` 把条件求值天然摆在循环体尾部，可以直接复用条件表达式本身的真假出口链完成循环回跳，节省了一条无条件跳转指令。',
    keyPoints: [
      '准确写出 while 的 S -> while M1 ( B ) M2 S1 四条动作及末尾显式回跳发射',
      '准确写出 repeat-until 的两条回填与 S.nextlist = B.truelist（并指出与 do-while 极性差异）',
      '点明后测循环天然复用条件跳转链省去额外无条件跳转指令的差异',
    ],
  },
  {
    id: 'comp-08-q15',
    course: 'compiler',
    chapterSlug: '08-control-flow',
    chapterTitle: CHAPTER_TITLE_MAP['08-control-flow'],
    source: '讲义思考题',
    category: '过程调用的四元式翻译',
    kind: 'open',
    question:
      '在中间代码生成阶段，对于带有任意个数实参的过程或函数调用（如 `x = f(a + b, c)`），单条四元式只有固定的四个字段，无法同时容纳不确定数量的实参。请说明编译器是如何利用 `(param, ...)` 与 `(call, ...)` 四元式组合翻译过程调用的，并写出 `x = f(a + b, c)` 的翻译步骤。',
    relatedKnowledge: [
      {
        title: '过程调用四元式编码规范',
        summary:
          '将不定长的实参列表拆解为连续的 `(param, arg_i, _, _)` 参数准备指令，再由单一的 `(call, proc, n, ret)` 指令触发栈帧切换与控制转移。',
        linkLabel: '查看第 08 讲',
        linkHref: '/compiler/08-control-flow/',
      },
    ],
    thinkingGuide: [
      '指出痛点：四元式固定为 `(op, arg1, arg2, result)`，单指令无法容纳 $n$ 个参数。',
      '说明语法制导实现：解析实参列表 `Elist` 时先按顺序求值各个实参并将位置存入临时队列，随后顺序发射 `n` 条 `(param, p, _, _)`，最后发射 `(call, f, n, T)`。',
      '写出 `x = f(a + b, c)` 的具体 4 条四元式序列。',
    ],
    referenceAnswer:
      '### 1. 过程调用的变长参数四元式拆分设计\n' +
      '因为每条四元式只有 4 个定长槽位，编译器将不定长调用拆分为“先求值并排队传参 + 再统一发起调用”的两阶段模式：\n' +
      '1. **实参求值与收集**：分析实参表 `Elist` 时，依次对各个实参表达式求值（生成对应中间结果 `t_1, t_2, ..., t_n`），将其存放位置按顺序入队收集（避免嵌套调用如 `f(g(x), y)` 压参顺序交叉错乱）；\n' +
      '2. **参数传递指令 `param`**：按顺序生成 $n$ 条参数传递四元式 `(param, t_i, _, _)`，告知后端将实参压栈或放入 ABI 规定的寄存器；\n' +
      '3. **调用指令 `call`**：紧接着发射调用四元式 `(call, proc_name, n, ret_temp)`，其中第 2 操作数记录参数个数 `n`（供清理栈帧与变参校验），结果域接收过程返回值（若为无返回值过程则留空 `_`）。\n\n' +
      '### 2. `x = f(a + b, c)` 的翻译示例\n' +
      '```text\n' +
      '1: (+,     a,  b, T1)     ; 先计算第一个实参表达式 a + b\n' +
      '2: (param, T1, _, _)      ; 传递第 1 个实参\n' +
      '3: (param, c,  _, _)      ; 传递第 2 个实参\n' +
      '4: (call,  f,  2, T2)     ; 调用 2 参函数 f，返回值存入 T2\n' +
      '5: (:=,    T2, _, x)      ; 将返回值赋给变量 x\n' +
      '```',
    keyPoints: [
      '说明采用先收集实参求值结果再顺序生成 (param, arg_i, _, _) 的队列策略（可防嵌套调用冲突）',
      '写明 (call, proc, n, ret) 四元式各字段（过程名、参数个数、返回值）含义',
      '写出 x = f(a + b, c) 完整的 5 条四元式序列',
    ],
  },
];
