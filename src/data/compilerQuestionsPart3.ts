import type { QuizQuestion } from '../types/quiz';

const CHAPTER_TITLES = {
  '09-runtime': '09. 运行时存储空间组织',
  '10-dataflow': '10. 数据流分析',
  '11-optimization': '11. 代码优化与 DAG',
  '12-codegen': '12. 目标代码生成与寄存器分配',
} as const;

export const compilerQuestionsPart3: QuizQuestion[] = [
  // ============================================================================
  // 09. 运行时存储空间组织 (09-runtime)
  // ============================================================================
  {
    id: 'comp-09-q01',
    course: 'compiler',
    chapterSlug: '09-runtime',
    chapterTitle: CHAPTER_TITLES['09-runtime'],
    source: '课件随堂测试',
    category: '参数传递（传地址）',
    kind: 'single',
    question:
      '假设有如下类 Pascal 过程调用程序，如果所有参数均采用**传地址（Call by Reference）**方式传递，执行 `write(a)` 的输出结果是什么？',
    codeBlock: {
      lang: 'pascal',
      code: `procedure P(w, x, y, z);
begin
  y := y * w;
  z := z + x;
end;
begin
  a := 5;
  b := 3;
  P(a + b, a - b, a, a);
  write(a);
end.`,
    },
    options: ['5', '42', '7', '77', '其他值'],
    answer: 1,
    explanation:
      '传地址调用将实参的存储单元地址直接传给形参。表达式实参 `a + b` 与 `a - b` 由编译器分别在临时单元 $T_1 = 8$、$T_2 = 2$ 中求值并传入地址（因此 `w = 8`、`x = 2`）；后两个实参均为变量 `a`，故形参 `y` 和 `z` 同时成为调用者变量 `a` 的别名。执行 `y := y * w` 等价于 `a := 5 * 8 = 40`；随后执行 `z := z + x` 时读取到更新后的 `a = 40`，计算 `a := 40 + 2 = 42`，最终输出 `42`。',
    relatedKnowledge: [
      {
        title: '四种经典参数传递机制对比',
        summary:
          '传地址通过引用指针实现形参与实参的别名绑定；当同一实参同时对应多个引用形参时，会产生别名联动修改。',
        linkLabel: '复习第 09 章',
        linkHref: '/compiler/09-runtime/',
      },
    ],
  },
  {
    id: 'comp-09-q02',
    course: 'compiler',
    chapterSlug: '09-runtime',
    chapterTitle: CHAPTER_TITLES['09-runtime'],
    source: '课件随堂测试',
    category: '参数传递（得结果）',
    kind: 'single',
    question:
      '对于同一段过程调用程序，如果所有参数均采用**得结果（Pass by Value-Result / Copy-Restore）**方式传递，执行 `write(a)` 的输出结果是什么？',
    codeBlock: {
      lang: 'pascal',
      code: `procedure P(w, x, y, z);
begin
  y := y * w;
  z := z + x;
end;
begin
  a := 5;
  b := 3;
  P(a + b, a - b, a, a);
  write(a);
end.`,
    },
    options: ['5', '42', '7', '77', '其他值'],
    answer: 2,
    explanation:
      '在得结果（传值-结果）机制下，进入过程 `P` 时先将各实参的值拷贝到独立的局部形参单元：`w = 8`、`x = 2`、`y = 5`、`z = 5`（此时 `y` 与 `z` 互不共享存储空间）。过程体内依次算出 `y := 5 * 8 = 40`、`z := 5 + 2 = 7`。过程返回时再按形参顺序将各结果回写至实参地址：`a + b` 与 `a - b` 为临时表达式（无用户变量可回写），随后 `y = 40` 回写给 `a`，紧接着 `z = 7` 回写给 `a` 并覆盖前值，最终输出 `7`。',
    relatedKnowledge: [
      {
        title: '得结果调用的别名回写覆盖问题',
        summary:
          '得结果在过程内部不存在别名副作用，但退出时按既定顺序（通常从左到右）回写结果，若多个形参绑定同一变量则会发生后写覆盖前写。',
        linkLabel: '查看易错点汇总',
        linkHref: '/compiler/review/04-pitfalls/',
      },
    ],
  },
  {
    id: 'comp-09-q03',
    course: 'compiler',
    chapterSlug: '09-runtime',
    chapterTitle: CHAPTER_TITLES['09-runtime'],
    source: '课件随堂测试',
    category: '参数传递（传值）',
    kind: 'single',
    question:
      '对于同一段过程调用程序，如果所有参数均采用**传值（Call by Value）**方式传递，执行 `write(a)` 的输出结果是什么？',
    codeBlock: {
      lang: 'pascal',
      code: `procedure P(w, x, y, z);
begin
  y := y * w;
  z := z + x;
end;
begin
  a := 5;
  b := 3;
  P(a + b, a - b, a, a);
  write(a);
end.`,
    },
    options: ['5', '42', '7', '77', '其他值'],
    answer: 0,
    explanation:
      '传值调用在进入过程前先计算所有实参的右值（`w = 8`、`x = 2`、`y = 5`、`z = 5`），并将这些数值单向拷贝至被调用过程的局部形参单元。过程体内部计算 `y := 40` 与 `z := 7` 仅修改局部副本，过程返回时不向调用者回写任何结果，因此主程序中的 `a` 始终保持初始值 `5`。',
  },
  {
    id: 'comp-09-q04',
    course: 'compiler',
    chapterSlug: '09-runtime',
    chapterTitle: CHAPTER_TITLES['09-runtime'],
    source: '课件随堂测试',
    category: '参数传递（传名）',
    kind: 'single',
    question:
      '对于同一段过程调用程序，如果所有参数均采用**传名（Call by Name）**方式传递，执行 `write(a)` 的输出结果是什么？',
    codeBlock: {
      lang: 'pascal',
      code: `procedure P(w, x, y, z);
begin
  y := y * w;
  z := z + x;
end;
begin
  a := 5;
  b := 3;
  P(a + b, a - b, a, a);
  write(a);
end.`,
    },
    options: ['5', '42', '7', '77', '其他值'],
    answer: 3,
    explanation:
      '传名调用在语义上等价于宏式文本替换（若无局部变量名冲突）：将形参替换为对应实参表达式，并借助 thunk 在每次引用时按调用者环境重新求值。过程体替换后等价于 `a := a * (a + b); a := a + (a - b);`。初值 `a = 5, b = 3`：第一条语句计算 `a := 5 * (5 + 3) = 40`；第二条语句按最新的 `a = 40` 重新计算 `a - b = 37`，得到 `a := 40 + 37 = 77`。',
    relatedKnowledge: [
      {
        title: '传名调用（Call by Name）的延迟求值特性',
        summary:
          '传名参数在每次出现时才通过 thunk 在调用点作用域内重新求值，因而能感知前面语句对全局或外层变量的修改。',
        linkLabel: '复习第 09 章',
        linkHref: '/compiler/09-runtime/',
      },
    ],
  },
  {
    id: 'comp-09-q05',
    course: 'compiler',
    chapterSlug: '09-runtime',
    chapterTitle: CHAPTER_TITLES['09-runtime'],
    source: '课件随堂测试',
    category: '静态作用域与过程可见性',
    kind: 'single',
    question:
      '对于如图所示的嵌套过程程序，根据静态作用域（词法作用域）规则，过程 `R` 能否调用过程 `Q`？',
    codeBlock: {
      lang: 'pascal',
      code: `program P;
  var a, x: integer;
  procedure Q(b: integer);
    var i: integer;
    procedure R(u: integer; var v: integer);
      var c, d: integer;
    begin
      if u = 1 then R(u + 1, v);
      v := (a + c) * (b - d);
    end; {R}
  begin
    R(1, x);
  end; {Q}
  procedure S;
    var c, i: integer;
  begin
  end; {S}
begin
end.`,
    },
    options: ['不可以', '可以'],
    answer: 1,
    explanation:
      '在静态作用域规则下，内层过程可以访问其所有直接或间接外围过程所声明的标识符与过程名。此处过程 `R` 直接嵌套定义在过程 `Q` 的局部声明块中，而 `Q` 声明在主程序 `P` 内，因此 `Q` 位于 `R` 的可见外围作用域链上，过程 `R` **可以**直接调用过程 `Q`。',
    relatedKnowledge: [
      {
        title: '嵌套过程词法可见性与静态链',
        summary:
          '静态作用域中，一个过程能够调用其同层先声明的过程、直接子过程以及包含它的所有外层祖先过程。',
        linkLabel: '复习第 09 章',
        linkHref: '/compiler/09-runtime/',
      },
    ],
  },
  {
    id: 'comp-09-q06',
    course: 'compiler',
    chapterSlug: '09-runtime',
    chapterTitle: CHAPTER_TITLES['09-runtime'],
    source: '课件随堂测试',
    category: '静态链运行时维护规则',
    kind: 'open',
    question:
      '在支持过程嵌套定义的静态作用域语言中，若当前正在运行的过程处于静态嵌套第 $N$ 层，当它调用一个声明在静态嵌套第 $N - x$ 层（$x \\ge 0$）的过程时，运行系统在创建被调用过程的活动记录时应当如何确定其**静态链（Static Link）**的值？',
    relatedKnowledge: [
      {
        title: '静态链（Access Link）与嵌套层深规则',
        summary:
          '过程活动记录中的静态链必须指向“定义该过程的直接外层过程”最近一次激活的活动记录基址，而与谁在运行时动态调用它无关。',
        linkLabel: '查看第 09 章精讲',
        linkHref: '/compiler/09-runtime/',
      },
      {
        title: '核心概念与公式速查',
        summary:
          '设调用者层深为 $n_p$，被调用者层深为 $n_q$：若 $n_q = n_p + 1$（调用直接子过程），静态链直接指向调用者自身帧；若 $n_q \\le n_p$，则需沿静态链向上回溯。',
        linkLabel: '查看核心概念速查',
        linkHref: '/compiler/review/02-concepts/',
      },
    ],
    thinkingGuide: [
      '明确静态链的本质：处于静态第 $k$ 层的过程，其静态链必须指向第 $k - 1$ 层直接外围过程的最新活动记录。',
      '已知调用者位于第 $N$ 层，被调用者位于第 $N - x$ 层（$x \\ge 0$），则被调用者的直接外层位于第 $N - x - 1$ 层。',
      '思考从第 $N$ 层活动记录出发，沿着静态链每回溯 1 步层深减 1，回溯多少步能到达第 $N - x$ 层活动记录并读取其保存的静态链（即第 $N - x - 1$ 层基址）。',
      '补充验证边界情况 $x = 0$（同层调用或直接递归调用自身）时规则是否依然成立。',
    ],
    referenceAnswer:
      '沿着当前调用过程（第 $N$ 层）活动记录中的静态链**向前走 $x$ 步**，取所到达的活动记录中保存的**静态链的值**，作为被调用过程活动记录的静态链值。\n\n**推导说明**：\n1. 被调用过程声明在第 $N - x$ 层，因此定义它的直接外围作用域处于第 $(N - x) - 1$ 层，其静态链必须指向第 $N - x - 1$ 层的最新活动记录基址；\n2. 从第 $N$ 层调用者的活动记录出发，沿着静态链每跳跃 $1$ 步，层深减少 $1$；连续走 $x$ 步后，恰好到达处于第 $N - x$ 层的某个（已激活且包裹当前调用者的）祖先过程活动记录；\n3. 该第 $N - x$ 层活动记录内部保存的静态链字段，正是指向第 $N - x - 1$ 层最新活动记录的基址指针；\n4. **特例（$x = 0$）**：当调用同层兄弟过程或直接递归调用自身时，回溯 $0$ 步，直接复制调用者自身的静态链值即可（两者拥有完全相同的直接外围过程）。',
    keyPoints: [
      '沿着调用过程（第 $N$ 层）活动记录的静态链向前走 $x$ 步',
      '取所到达的活动记录中保存的静态链的值（即共同外层第 $N - x - 1$ 层活动记录的基址）',
      '说明 $x = 0$ 时（同层调用或直接递归）直接复制调用者自身的静态链值',
    ],
  },
  {
    id: 'comp-09-q07',
    course: 'compiler',
    chapterSlug: '09-runtime',
    chapterTitle: CHAPTER_TITLES['09-runtime'],
    source: '课程精讲自测',
    category: '运行时存储',
    kind: 'single',
    question:
      '关于活动记录中的动态链（Dynamic Link / Control Link）与静态链（Static Link / Access Link），下列说法正确的是：',
    options: [
      '动态链记录函数被谁动态调入，用于返回时恢复现场；静态链指向词法外层作用域，用于跨层访问非局部变量。',
      '动态链只在编译期确定，静态链在每次运行时动态改变。',
      'C 语言因为支持高级闭包，因此每个函数必须强制生成静态链。',
      '静态链和动态链本质是完全一样的指针，只是编译器为了冗余容错存了两份。',
    ],
    answer: 0,
    explanation:
      '动态链反映的是运行期的动态调用历史（调用栈），函数返回时必须沿着动态链恢复调用者的栈帧基址（FP）；而静态链反映的是源代码中的词法嵌套层级，用于跨层访问外层过程的非局部变量。标准 C 语言不允许函数嵌套定义，因此常规函数活动记录不需要静态链。',
    relatedKnowledge: [
      {
        title: '活动记录中的两类链接指针',
        summary:
          '动态链指向“谁调用了我”（Caller），静态链指向“谁在词法上包裹并定义了我的外层”（Definer）。',
        linkLabel: '复习第 09 章',
        linkHref: '/compiler/09-runtime/',
      },
    ],
  },
  {
    id: 'comp-09-q08',
    course: 'compiler',
    chapterSlug: '09-runtime',
    chapterTitle: CHAPTER_TITLES['09-runtime'],
    source: '课程精讲自测',
    category: '作用域寻址优化',
    kind: 'single',
    question:
      '在支持过程嵌套定义和静态作用域的语言中，Display 表相较于传统静态链的最大优势是什么？',
    options: [
      'Display 表用一个全局数组记录当前活跃的各静态外层最新活动记录基址，将跨 $k$ 层访问非局部变量的时间复杂度从 $O(k)$ 优化至 $O(1)$。',
      'Display 表能够自动回收堆内存中不再被引用的垃圾对象。',
      'Display 表彻底取消了函数调用栈，所有变量直接存储在高速寄存器中。',
      'Display 表作为动态链的替代品，专门用于被调用函数返回时恢复调用者的栈顶指针。',
    ],
    answer: 0,
    explanation:
      '若仅使用静态链，跨 $k$ 层访问非局部变量需要沿着链表连续解引用 $k$ 次指针，时间复杂度为 $O(k)$；而 Display 表是一个以静态嵌套深度为下标的全局快速索引数组，`Display[i]` 直接记录静态嵌套深度为 $i$ 的当前最新过程栈帧基址，访问任意外层变量只需一条数组间接寻址指令，在 $O(1)$ 时间内直达。',
    relatedKnowledge: [
      {
        title: 'Display 表与静态链的时间-空间权衡',
        summary:
          'Display 表以过程调用/返回时保存与恢复单个 Display 项的小代价，换取非局部变量访问的常数时间 $O(1)$。',
        linkLabel: '复习第 09 章',
        linkHref: '/compiler/09-runtime/',
      },
    ],
  },
  {
    id: 'comp-09-q09',
    course: 'compiler',
    chapterSlug: '09-runtime',
    chapterTitle: CHAPTER_TITLES['09-runtime'],
    source: '经典综合大题',
    category: '活动记录布局与静态链寻址',
    kind: 'open',
    question:
      '已知如下类 Pascal 嵌套过程定义伪代码。假定程序运行至语句 `S2`（即将在过程 `B` 中调用过程 `A` 之前）：\n1. 请画出此时运行时内存调用栈中各活动记录的布局，标出动态链（Dynamic Link）和静态链（Static Link）的指针走向；\n2. 在语句 `S1` 处，过程 `B` 访问变量 `x`、`y`、`z` 时，分别需要跨越几步静态链？给出详细计算过程。',
    codeBlock: {
      lang: 'pascal',
      code: `program Main; // 层深 1
  var x: integer;
  procedure A; // 层深 2
    var y: integer;
    procedure B; // 层深 3
      var z: integer;
    begin
      // 语句 S1: 访问变量 x, y, z
      A; // 语句 S2: 调用过程 A
    end;
  begin
    B; // 过程 A 调用过程 B
  end;
begin
  A; // Main 调用过程 A
end.`,
    },
    relatedKnowledge: [
      {
        title: '静态链与动态链综合大题模板',
        summary:
          '先追踪实际调用次序确定栈帧压栈顺序与动态链，再依据词法嵌套声明层级确定每层静态链；最后套用层深差公式计算非局部变量访问步数。',
        linkLabel: '查看经典综合大题',
        linkHref: '/compiler/review/05-classic-problems/',
      },
      {
        title: '第 09 章运行时存储空间精讲',
        summary:
          '回顾活动记录标准字段分布（形参、返回值、动态链、静态链、局部变量与临时变量）及栈帧增长方向。',
        linkLabel: '复习第 09 章',
        linkHref: '/compiler/09-runtime/',
      },
    ],
    thinkingGuide: [
      '追踪执行至 `S2` 之前的过程调用历史：`Main` 调用 `A`，`A` 调用 `B`，故栈中自底向上依次存在 `Main`、`A`、`B` 三个活动记录。',
      '确定动态链：按实际调用关系，`B` 的动态链指向 `A`，`A` 的动态链指向 `Main`，`Main` 的动态链为空（`NIL`）。',
      '确定静态链：按词法定义嵌套关系，`B` 直接定义在 `A` 内（`B` 的静态链指向 `A`），`A` 直接定义在 `Main` 内（`A` 的静态链指向 `Main`），`Main` 的静态链为空。',
      '在 `S1` 处当前层深 $n_{\\text{current}} = 3$，利用公式 $\\text{步数} = n_{\\text{current}} - n_{\\text{def}}$ 分别计算 `z`、`y`、`x` 的静态链跨越次数。',
    ],
    referenceAnswer:
      '### 1. 运行调用栈历史与活动记录布局\n程序执行至语句 `S2` 之前的实际过程调用序列为：\n\n$$\\text{Main (深1)} \\longrightarrow \\text{A (深2)} \\longrightarrow \\text{B (深3)}$$\n\n- **动态链（控制链，Caller 链）**：记录运行时调用关系，`B` 的动态链指向 `A`，`A` 的动态链指向 `Main`，`Main` 的动态链为 `NIL`。\n- **静态链（访问链，Definer 链）**：记录文本词法嵌套关系，`B` 直接声明在 `A` 内部，故 `B` 的静态链指向 `A`；`A` 直接声明在 `Main` 内部，故 `A` 的静态链指向 `Main`；`Main` 的静态链为 `NIL`。\n\n```text\n[栈底]\n+-----------------------------+ <--- Main 活动记录 (层深 1)\n| 局部变量 x                   |\n| 静态链: NIL                  |\n| 动态链: NIL                  |\n+-----------------------------+\n| 局部变量 y                   | <--- A 活动记录 (层深 2)\n| 静态链: 指向 Main            |\n| 动态链: 指向 Main            |\n+-----------------------------+\n| 局部变量 z                   | <--- B 活动记录 (层深 3, 当前栈顶)\n| 静态链: 指向 A               |\n| 动态链: 指向 A               |\n+-----------------------------+\n[栈顶]\n```\n\n*(补充注：若继续执行 `S2` 由第 3 层的 `B` 调用第 2 层的 `A`，此时 $x = 3 - 2 = 1$，新 `A` 帧的静态链须从 `B` 沿静态链回溯 1 步到达旧 `A`，取其静态链值即指向 `Main`，而新 `A` 帧的动态链指向调用者 `B`。)*\n\n### 2. 语句 `S1` 处变量访问的静态链跨越步数\n套用词法层深跨越公式：$\\text{静态链跨越步数} = n_{\\text{current}} - n_{\\text{def}}$。当前过程 `B` 处于第 $n_{\\text{current}} = 3$ 层：\n1. **访问局部变量 `z`**：`z` 定义在 `B`（$n_{\\text{def}} = 3$），步数为 $3 - 3 = 0$。**无需跨越静态链**，直接通过当前基址寄存器 `FP + offset(z)` 寻址；\n2. **访问外层变量 `y`**：`y` 定义在 `A`（$n_{\\text{def}} = 2$），步数为 $3 - 2 = 1$。**跨越 1 步静态链**，读取 `B` 的静态链跳至 `A` 的活动记录，再结合 `offset(y)` 读取；\n3. **访问外层变量 `x`**：`x` 定义在 `Main`（$n_{\\text{def}} = 1$），步数为 $3 - 1 = 2$。**跨越 2 步静态链**，先沿 `B` 的静态链跳至 `A`，再沿 `A` 的静态链跳至 `Main`，最后结合 `offset(x)` 读取。',
    keyPoints: [
      '正确画出栈自底向上 Main -> A -> B 三个活动记录布局',
      '正确标出 B->A、A->Main 的动态链与静态链走向',
      '计算层深差公式并得出 z=0 步、y=1 步、x=2 步的正确结果',
    ],
  },
  {
    id: 'comp-09-q10',
    course: 'compiler',
    chapterSlug: '09-runtime',
    chapterTitle: CHAPTER_TITLES['09-runtime'],
    source: '讲义思考题',
    category: '参数传递机制',
    kind: 'open',
    question:
      '对比分析编译系统中的【传值（Pass by Value）】与【传地址/引用（Pass by Reference）】两种参数传递机制，说明它们在实参求值与传递方式、形参存储属性及对调用者环境产生副作用方面的本质区别。',
    relatedKnowledge: [
      {
        title: '参数传递的经典实现语义',
        summary:
          '传值只传递右值副本（单向输入），传地址传递左值指针（双向读写），两者在表达式作为实参时的处理也存在差异。',
        linkLabel: '复习第 09 章',
        linkHref: '/compiler/09-runtime/',
      },
    ],
    thinkingGuide: [
      '从实参需要提供“右值”还是“左值地址”切入对比两者的调用前准备动作。',
      '分析被调用过程内部修改形参时，是否会直接改写调用者的变量存储单元。',
      '补充当实参为纯表达式（如 `a + b`）或同一变量重复传入时，两种机制各自的表现。',
    ],
    referenceAnswer:
      '1. **传值（Pass by Value）**：\n   - **传递方式**：调用前先在调用者环境中计算实参的右值（数值），并将该值拷贝到被调用过程活动记录的形参单元中。\n   - **副作用与隔离性**：形参与实参各自拥有独立的物理存储单元，过程体内部对形参的修改仅局限于局部副本，绝不会影响调用者的原变量，实现了单向安全隔离（传大结构体时则存在拷贝开销）。\n2. **传地址/引用（Pass by Reference）**：\n   - **传递方式**：将实参的物理内存地址（左值指针）传递给形参；若实参为无名表达式（如 `a + b`），编译器通常先分配一个临时单元存放表达式的值，再将该临时单元的地址传入。\n   - **副作用与别名**：形参直接成为实参的内存别名，被调用过程内对形参的每一次赋值均会立即修改调用者对应存储单元的内容；若同一实参被传给多个形参，还会引发多个形参之间的别名联动副作用。',
    keyPoints: [
      '传值传递右值副本，修改形参不影响实参（单向隔离）',
      '传地址传递内存地址，形参成为实参别名并直接产生双向修改与潜在别名冲突',
      '点明表达式实参在传地址下需借助临时存储单元传入地址',
    ],
  },
  {
    id: 'comp-09-q11',
    course: 'compiler',
    chapterSlug: '09-runtime',
    chapterTitle: CHAPTER_TITLES['09-runtime'],
    source: '讲义思考题',
    category: '传结果冲突消解',
    kind: 'open',
    question:
      '在【传值-结果（Pass by Value-Result / Copy-Restore）】参数传递方式中，若遇到“同一实参对应多个形参（别名重叠）”或“传入不具有左值的表达式”等边界情况，会出现什么语义分歧？编译器通常采用什么策略来规范处理？',
    relatedKnowledge: [
      {
        title: '得结果调用（Copy-Restore）细节',
        summary:
          'Copy-Restore 本质是“进场拷贝值、退场拷回结果”；由于退场回写存在先后顺序，别名重叠时结果强依赖于回写约定。',
        linkLabel: '查看易错点汇总',
        linkHref: '/compiler/review/04-pitfalls/',
      },
    ],
    thinkingGuide: [
      '说明 Copy-Restore 在入口拷贝（Copy-in）和出口回写（Copy-out）两个阶段的行为。',
      '分析 `P(a, a)` 这类别名重叠下，由于各个形参副本各自独立计算，退出时回写顺序（左到右 vs 右到左）会导致实参得到不同结果。',
      '说明表达式实参（无用户变量左值）以及语言标准对回写顺序或禁止别名的规定策略。',
    ],
    referenceAnswer:
      '1. **边界冲突现象**：\n   - **别名重叠冲突**：若调用形如 `P(a, a)`，进入过程时实参 `a` 的值被分别拷贝到两个独立的形参副本中；过程中两者各自独立计算互不干扰，但在退出过程执行回写（Copy-out）时，两次回写会竞争同一个内存地址 `a`，最终值取决于回写顺序（按从左到右回写则后者覆盖前者，反序则相反）。\n   - **右值表达式边界**：若实参为 `a + b` 或字面常量等纯右值表达式，其不对应可修改的用户变量左值。\n2. **编译器规范策略**：\n   - **固定拷贝与回写次序**：语言规范明确规定进入时计算实参地址与初值并保存指针，退出时按严格统一的形参顺序（通常自左向右依次回写）将形参新值写回对应实参单元，消除实现不确定性；\n   - **只读右值剔除回写与静态别名检查**：对于无左值的表达式实参，仅将初值拷贝到临时单元，退出时跳过回写步骤（或直接在静态语义阶段禁止非左值实参绑定到 `out`/`inout` 参数）；部分语言规范还直接将传值-结果参数存在别名重叠定义为未定义行为或通过静态检查报错拒绝。',
    keyPoints: [
      '指出别名重叠时多份副本相互独立计算，退出回写产生后写覆盖冲突',
      '说明编译器通过固定回写顺序（如自左向右）或静态检查来规范语义',
      '说明无左值表达式实参在退场时跳过回写或禁止绑定输出参数',
    ],
  },
  {
    id: 'comp-09-q12',
    course: 'compiler',
    chapterSlug: '09-runtime',
    chapterTitle: CHAPTER_TITLES['09-runtime'],
    source: '讲义思考题',
    category: '内存布局与活动记录',
    kind: 'open',
    question:
      '说明程序运行时内存空间的四个经典逻辑分区及其职责，并阐述过程【活动记录（Activation Record）】的标准内部结构与各主要字段的作用。',
    relatedKnowledge: [
      {
        title: '运行时存储空间四分区与栈帧结构',
        summary:
          '静态存储与动态栈/堆存储协同配合：栈区承载过程调用期生命期受 LIFO 约束的活动记录，堆区承载寿命跨越调用边界的动态对象。',
        linkLabel: '复习第 09 章',
        linkHref: '/compiler/09-runtime/',
      },
    ],
    thinkingGuide: [
      '列举运行时内存四分区：代码区、静态全局数据区、栈区、堆区，并指出栈与堆的相向生长特性。',
      '逐一梳理活动记录中与参数传递、现场保护、作用域链及局部数据相关的经典字段。',
    ],
    referenceAnswer:
      '### 1. 运行时内存四分区\n1. **代码区（Code）**：存放编译生成的可执行目标机器指令，大小在编译链接后固定，通常具有只读属性；\n2. **静态/全局数据区（Static Data）**：存放全局变量、静态变量及只读常量，整个程序运行期间生命周期恒定，地址在编译/链接期即可确定；\n3. **栈区（Stack）**：随过程调用自动增长、返回自动收缩（LIFO），专门用于存放活动记录、局部变量与调用现场信息；\n4. **堆区（Heap）**：用于程序员或运行时系统显式动态申请/释放寿命跨越过程边界的对象（如 `malloc`/`new`），一般从低地址向高地址与栈区相向扩展。\n\n### 2. 活动记录（Activation Record）标准结构\n一个典型的活动记录通常包含以下字段：\n- **返回值单元**：预留用于向调用者传回函数计算结果；\n- **实参/形参区**：存放调用者传入的参数值或地址指针；\n- **控制链（动态链，Dynamic Link）**：指向直接调用者（Caller）活动记录的基址，用于返回时销毁当前栈帧并恢复调用者帧指针；\n- **访问链（静态链，Static Link）**：指向词法直接外层过程最新活动记录的基址，用于支持嵌套过程中的非局部变量寻址；\n- **机器状态保存区**：保存返回地址（PC）以及需要由调用者/被调用者保护的寄存器现场；\n- **局部数据区**：存放当前过程声明的局部变量的物理存储空间；\n- **临时变量区**：存放表达式求值过程中产生的中间临时结果。',
    keyPoints: [
      '准确列举并解释代码区、静态数据区、栈区、堆区四个分区',
      '完整列举活动记录核心字段（返回值、参数、动态链、静态链、机器状态/返回地址、局部变量、临时变量）',
      '准确阐述栈帧与动态内存各自生命周期特征',
    ],
  },
  {
    id: 'comp-09-q13',
    course: 'compiler',
    chapterSlug: '09-runtime',
    chapterTitle: CHAPTER_TITLES['09-runtime'],
    source: '讲义思考题',
    category: '动态链与递归现场恢复',
    kind: 'open',
    question:
      '解释活动记录中【动态链（Dynamic Link）】在过程调用与返回过程中的核心作用；当出现直接或间接递归调用时，动态链如何确保每次过程返回都能精确恢复上一层调用者的执行现场？',
    relatedKnowledge: [
      {
        title: '调用栈帧销毁与控制链机制',
        summary:
          '动态链构成运行时调用历史的单向链表，配合返回地址与栈顶/帧指针（SP/FP）寄存器实现递归调用下的有序回退。',
        linkLabel: '复习第 09 章',
        linkHref: '/compiler/09-runtime/',
      },
    ],
    thinkingGuide: [
      '区分控制流回退所需的两个关键保存量：上一个活动记录的基址（动态链）与返回指令地址（Saved PC）。',
      '结合递归调用（同一过程拥有多个并存的活动记录实例）说明为何不能使用固定静态地址，而必须在栈帧中动态串联控制链。',
    ],
    referenceAnswer:
      '1. **动态链的核心作用**：\n   动态链（又称控制链，Control Link）保存的是**直接调用者（Caller）活动记录的基地址（旧帧指针 FP）**。它将运行时所有尚未返回的过程活动记录按真实调用顺序串联成一条单向链表，反映了动态的调用历史。\n2. **递归调用下的现场恢复机制**：\n   - 在直接或间接递归调用中，同一个过程在某一时刻会在运行栈中同时存在多个独立的活动记录实例，各自拥有不同世代的局部变量、返回地址和旧帧指针；\n   - **调用进入时（Prologue）**：系统在栈顶开辟新活动记录，将当前正在使用的帧指针 `FP` 压入新帧的动态链槽位中，并把返回地址压入机器状态区，随后将 `FP` 更新为新帧基址；\n   - **过程返回时（Epilogue）**：无论递归嵌套有多深、或者不同层帧大小是否可变（如含动态长度局部数组），被调用过程只需按当前帧内保存的返回地址恢复指令流控制，将栈顶指针 `SP` 回退释放当前栈帧，并顺着**当前帧的动态链字段将 `FP` 精确恢复为直接调用者的基址**，从而完整复原上一层调用实例的执行现场。',
    keyPoints: [
      '动态链保存直接调用者活动记录的基址（旧 FP），反映动态调用历史',
      '递归时每次激活创建独立栈帧，各自保存自己的动态链与返回地址',
      '返回时通过当前帧的动态链恢复 FP 并回退 SP 释放栈帧，精确回到直接调用者现场',
    ],
  },

  // ============================================================================
  // 10. 数据流分析 (10-dataflow)
  // ============================================================================
  {
    id: 'comp-10-q01',
    course: 'compiler',
    chapterSlug: '10-dataflow',
    chapterTitle: CHAPTER_TITLES['10-dataflow'],
    source: '课程精讲自测',
    category: '数据流分析三剑客',
    kind: 'single',
    question:
      '关于三大经典数据流分析（到达定值、活跃变量、可用表达式）的分析方向、交汇算子与语义类型，下列组合完全正确的是：',
    options: [
      '到达定值：前向 + 并集（May）；活跃变量：后向 + 并集（May）；可用表达式：前向 + 交集（Must）。',
      '到达定值：后向 + 交集（Must）；活跃变量：前向 + 并集（May）；可用表达式：后向 + 并集（May）。',
      '三大分析均为前向分析，算子全为交集以保证最高优化安全性。',
      '可用表达式采用后向分析，用于计算变量死活并引导物理寄存器分配。',
    ],
    answer: 0,
    explanation:
      '到达定值顺着控制流向前传播（前向），只要某条路径能把定值送达即可（并集，May 分析）；活跃变量逆着控制流向回追溯（后向），只要未来任一分支路径还会读取该变量就必须保持存活（并集，May 分析）；可用表达式顺着控制流向前收集（前向），必须在所有到达路径上都已经计算过且操作数未被修改才敢安全复用（交集，Must 分析）。',
    relatedKnowledge: [
      {
        title: '三大经典数据流分析横评矩阵',
        summary:
          '区分前向/后向与 May（并集）/Must（交集）是掌握数据流分析方程构建与初始化规则的根本钥匙。',
        linkLabel: '复习第 10 章',
        linkHref: '/compiler/10-dataflow/',
      },
    ],
  },
  {
    id: 'comp-10-q02',
    course: 'compiler',
    chapterSlug: '10-dataflow',
    chapterTitle: CHAPTER_TITLES['10-dataflow'],
    source: '课程精讲自测',
    category: '格论与迭代初始化',
    kind: 'single',
    question:
      '在可用表达式（Available Expressions）分析中，为什么非入口节点的初始值必须设为全集 $U$，而不能设为空集 $\\emptyset$？',
    options: [
      '因为交汇算子是交集 $\\bigcap$；若初始设为 $\\emptyset$，任何集合与 $\\emptyset$ 求交集永远为 $\\emptyset$，会导致迭代直接死锁在空集并错失所有优化机会。',
      '因为全集 $U$ 能够自动消除目标程序中的所有循环结构。',
      '因为编译器的集合内存分配器只支持以全集作为初始掩码。',
      '为了防止程序在运行时发生除以零的硬件异常。',
    ],
    answer: 0,
    explanation:
      'Must 分析（交集 $\\bigcap$）在格论上必须从最大元素（最乐观假设：全集 $U$）出发，遇到不计算或杀死表达式的路径再通过交集逐步裁剪收缩；若错误地从空集 $\\emptyset$ 开始，由于任何集合 $S \\cap \\emptyset = \\emptyset$，哪怕存在合法的可用表达式也会在首次汇合时被吞噬为零，迭代将永远锁死在 $\\emptyset$。',
    relatedKnowledge: [
      {
        title: '半格极值与迭代收敛原则',
        summary:
          'May 分析（$\\bigcup$）从底元素 $\\emptyset$ 起步单调增大至最小不动点；Must 分析（$\\bigcap$）从顶元素 $U$ 起步单调收缩至最大不动点。',
        linkLabel: '复习第 10 章',
        linkHref: '/compiler/10-dataflow/',
      },
    ],
  },
  {
    id: 'comp-10-q03',
    course: 'compiler',
    chapterSlug: '10-dataflow',
    chapterTitle: CHAPTER_TITLES['10-dataflow'],
    source: '课程精讲自测',
    category: '到达定值迭代求解',
    kind: 'open',
    question:
      '给定如下包含 4 个基本块的控制流图（带回边 `B3 -> B2`）及各定值语句编号：\n1. 请写出每个基本块 $B_1 \\sim B_4$ 的局部产生集 $gen_B$ 与杀死集 $kill_B$；\n2. 设边界条件 $OUT[\\text{Entry}] = \\emptyset$，其余基本块初始 $OUT[B] = \\emptyset$，请按前向到达定值方程迭代计算每轮各基本块的 $IN[B]$ 与 $OUT[B]$，直至收敛到不动点。',
    codeBlock: {
      lang: 'text',
      code: `Entry -> B1
B1:
  d1: i = m - 1
  d2: j = n
  d3: a = u1
  (顺序进入 B2)

B2:
  d4: i = i + 1
  if i < 10 goto B3 else goto B4

B3:
  d5: j = j - 1
  goto B2

B4:
  d6: a = u2
  (至 Exit)`,
    },
    relatedKnowledge: [
      {
        title: '到达定值转移方程与交汇规则',
        summary:
          '前向方程：$IN[B] = \\bigcup_{P \\in \\text{pred}(B)} OUT[P]$，$OUT[B] = gen_B \\cup (IN[B] - kill_B)$；$kill_B$ 包含程序中所有对 $B$ 内被赋值变量进行定值的其他位置。',
        linkLabel: '复习第 10 章',
        linkHref: '/compiler/10-dataflow/',
      },
      {
        title: '控制流与数据流算法速查',
        summary:
          '注意基本块内若多次对同一变量定值，只有最后一次定值属于该块的 $gen_B$；同时所有定值集合的并集构成全集 $U = \\{d_1, d_2, d_3, d_4, d_5, d_6\\}$。',
        linkLabel: '查看算法速查',
        linkHref: '/compiler/algorithms-reference/',
      },
    ],
    thinkingGuide: [
      '先按变量整理全部定值集合：变量 `i` 的定值有 $\\{d_1, d_4\\}$，变量 `j` 有 $\\{d_2, d_5\\}$，变量 `a` 有 $\\{d_3, d_6\\}$。',
      '逐块写出 $gen_B$（本块内产生且未被本块后续定值覆盖的定值）与 $kill_B$（程序其他位置对本块所定义变量的定值）。',
      '初始化 $OUT[\\text{Entry}] = \\emptyset$ 以及 $OUT[B_1]=OUT[B_2]=OUT[B_3]=OUT[B_4]=\\emptyset$。',
      '按照前向拓扑序 $B_1 \\to B_2 \\to B_3 \\to B_4$ 逐轮更新 $IN[B]$ 与 $OUT[B]$，特别留意回边 $B_3 \\to B_2$ 在第二轮把 $d_4, d_5$ 传回 $B_2$ 入口后是否还会引发后续变化。',
    ],
    referenceAnswer:
      '### 1. 各基本块的 $gen_B$ 与 $kill_B$\n按变量统计定值位置：$\\text{defs}(i)=\\{d_1, d_4\\}$，$\\text{defs}(j)=\\{d_2, d_5\\}$，$\\text{defs}(a)=\\{d_3, d_6\\}$。\n- **$B_1$**（定值 `i, j, a`）：$gen_{B_1} = \\{d_1, d_2, d_3\\}$，$kill_{B_1} = \\{d_4, d_5, d_6\\}$；\n- **$B_2$**（定值 `i`）：$gen_{B_2} = \\{d_4\\}$，$kill_{B_2} = \\{d_1\\}$；\n- **$B_3$**（定值 `j`）：$gen_{B_3} = \\{d_5\\}$，$kill_{B_3} = \\{d_2\\}$；\n- **$B_4$**（定值 `a`）：$gen_{B_4} = \\{d_6\\}$，$kill_{B_4} = \\{d_3\\}$。\n\n### 2. 前向迭代求解过程\n初始化：$OUT[\\text{Entry}] = \\emptyset$，$OUT[B_1] = OUT[B_2] = OUT[B_3] = OUT[B_4] = \\emptyset$。\n\n**第一轮迭代**（按 $B_1 \\to B_2 \\to B_3 \\to B_4$）：\n- **$B_1$**：$IN[B_1] = OUT[\\text{Entry}] = \\emptyset$，$OUT[B_1] = \\{d_1, d_2, d_3\\} \\cup (\\emptyset - \\{d_4, d_5, d_6\\}) = \\{d_1, d_2, d_3\\}$。\n- **$B_2$**（前驱 $B_1, B_3$，此时 $OUT[B_3]=\\emptyset$）：\n  $IN[B_2] = OUT[B_1] \\cup OUT[B_3] = \\{d_1, d_2, d_3\\}$；\n  $OUT[B_2] = \\{d_4\\} \\cup (\\{d_1, d_2, d_3\\} - \\{d_1\\}) = \\{d_2, d_3, d_4\\}$（$d_1$ 被 $d_4$ 杀死）。\n- **$B_3$**（前驱 $B_2$）：\n  $IN[B_3] = OUT[B_2] = \\{d_2, d_3, d_4\\}$；\n  $OUT[B_3] = \\{d_5\\} \\cup (\\{d_2, d_3, d_4\\} - \\{d_2\\}) = \\{d_3, d_4, d_5\\}$（$d_2$ 被 $d_5$ 杀死）。\n- **$B_4$**（前驱 $B_2$）：\n  $IN[B_4] = OUT[B_2] = \\{d_2, d_3, d_4\\}$；\n  $OUT[B_4] = \\{d_6\\} \\cup (\\{d_2, d_3, d_4\\} - \\{d_3\\}) = \\{d_2, d_4, d_6\\}$（$d_3$ 被 $d_6$ 杀死）。\n\n**第二轮迭代**（沿回边 $B_3 \\to B_2$ 传播）：\n- **$B_1$**：保持不变，$IN[B_1] = \\emptyset$，$OUT[B_1] = \\{d_1, d_2, d_3\\}$。\n- **$B_2$**：$IN[B_2] = OUT[B_1] \\cup OUT[B_3] = \\{d_1, d_2, d_3\\} \\cup \\{d_3, d_4, d_5\\} = \\{d_1, d_2, d_3, d_4, d_5\\}$；\n  $OUT[B_2] = \\{d_4\\} \\cup (\\{d_1, d_2, d_3, d_4, d_5\\} - \\{d_1\\}) = \\{d_2, d_3, d_4, d_5\\}$。\n- **$B_3$**：$IN[B_3] = OUT[B_2] = \\{d_2, d_3, d_4, d_5\\}$；\n  $OUT[B_3] = \\{d_5\\} \\cup (\\{d_2, d_3, d_4, d_5\\} - \\{d_2\\}) = \\{d_3, d_4, d_5\\}$。\n- **$B_4$**：$IN[B_4] = OUT[B_2] = \\{d_2, d_3, d_4, d_5\\}$；\n  $OUT[B_4] = \\{d_6\\} \\cup (\\{d_2, d_3, d_4, d_5\\} - \\{d_3\\}) = \\{d_2, d_4, d_5, d_6\\}$。\n\n**第三轮验证**：各块前驱 $OUT$ 集合均未发生任何变化，所有 $IN$ 与 $OUT$ 保持不变，算法**收敛到达不动点**！',
    keyPoints: [
      '正确求出 4 个基本块的 gen 与 kill 集合',
      '正确执行前向并集交汇与转移公式，体现 B2 杀死 d1、B3 杀死 d2、B4 杀死 d3',
      '正确执行第二轮回边传播并在第三轮验证收敛到不动点',
    ],
  },
  {
    id: 'comp-10-q04',
    course: 'compiler',
    chapterSlug: '10-dataflow',
    chapterTitle: CHAPTER_TITLES['10-dataflow'],
    source: '课程精讲自测',
    category: '活跃变量分析与优化应用',
    kind: 'open',
    question:
      '针对如下含循环的 4 块控制流图进行**活跃变量（Live Variables）后向数据流分析**：\n1. 写出各基本块的局部使用集 $use_B$ 与定值集 $def_B$；\n2. 设 $IN[\\text{Exit}] = \\emptyset$ 且初始各块 $IN[B] = \\emptyset$，逐步迭代求出所有基本块收敛后的 $IN[B]$ 与 $OUT[B]$；\n3. 根据最终结果指出哪条语句存在可消除的**死代码**，并说明变量 `i` 与 `j` 能否共享同一物理寄存器。',
    codeBlock: {
      lang: 'text',
      code: `B1 (Entry):
  i = 1
  j = 1
  k = 100
  (顺序进入 B2)

B2 (Loop Header):
  if i > 10 goto B4 else goto B3

B3 (Loop Body):
  j = j + i
  i = i + 1
  goto B2

B4 (Exit):
  return j`,
    },
    relatedKnowledge: [
      {
        title: '活跃变量后向方程定义',
        summary:
          '后向方程：$OUT[B] = \\bigcup_{S \\in \\text{succ}(B)} IN[S]$，$IN[B] = use_B \\cup (OUT[B] - def_B)$。注意 $use_B$ 只包含在块内“先于任何对自身定值之前就被读取”的变量。',
        linkLabel: '复习第 10 章',
        linkHref: '/compiler/10-dataflow/',
      },
      {
        title: '死代码消除与冲突图构建',
        summary:
          '若定值语句左侧变量在语句之后既不在块内被使用也不在基本块出口活跃，则该定值为死代码；在某程序点同时活跃的变量必须在寄存器冲突图中连边。',
        linkLabel: '复习第 12 章',
        linkHref: '/compiler/12-codegen/',
      },
    ],
    thinkingGuide: [
      '仔细辨别 $B_3$ 的 $use_{B_3}$ 与 $def_{B_3}$：语句 `j = j + i` 先读取了 `j` 和 `i` 的入口值，随后才重新定值 `j` 与 `i`，故 `i, j` 均同时属于 $use_{B_3}$ 与 $def_{B_3}$！',
      '按照后向顺序 $B_4 \\to B_3 \\to B_2 \\to B_1$ 执行迭代，注意第一轮计算 $B_3$ 时其后继 $B_2$ 的 $IN[B_2]$ 尚未更新，而第二轮需要借助更新后的 $IN[B_2]$ 验证是否收敛。',
      '对比 $B_1$ 内的定值变量集合与 $OUT[B_1]$，找出既无后续读取又不活跃的死变量 `k`。',
      '观察循环体处同时活跃的变量集合，判定 `i` 与 `j` 是否冲突。',
    ],
    referenceAnswer:
      '### 1. 各基本块的 $use_B$ 与 $def_B$\n- **$B_1$**：先定值 `i, j, k` 且未先引用，故 $use_{B_1} = \\emptyset$，$def_{B_1} = \\{i, j, k\\}$；\n- **$B_2$**：读取 `i` 无定值，故 $use_{B_2} = \\{i\\}$，$def_{B_2} = \\emptyset$；\n- **$B_3$**：`j = j + i` 先读取入口处的 `i, j`，之后才对其重新定值，故 $use_{B_3} = \\{i, j\\}$，$def_{B_3} = \\{i, j\\}$；\n- **$B_4$**：读取 `j` 返回，故 $use_{B_4} = \\{j\\}$，$def_{B_4} = \\emptyset$。\n\n### 2. 后向迭代求解过程\n初始化：$IN[\\text{Exit}] = \\emptyset$，所有块初始 $IN[B] = \\emptyset$。\n\n**第一轮迭代**（逆控制流按 $B_4 \\to B_3 \\to B_2 \\to B_1$）：\n- **$B_4$**：无后继基本块，$OUT[B_4] = \\emptyset$；$IN[B_4] = \\{j\\} \\cup (\\emptyset - \\emptyset) = \\{j\\}$。\n- **$B_3$**：后继为 $B_2$，此时 $IN[B_2] = \\emptyset$，故 $OUT[B_3] = \\emptyset$；$IN[B_3] = \\{i, j\\} \\cup (\\emptyset - \\{i, j\\}) = \\{i, j\\}$。\n- **$B_2$**：后继为 $B_3$ 与 $B_4$，$OUT[B_2] = IN[B_3] \\cup IN[B_4] = \\{i, j\\} \\cup \\{j\\} = \\{i, j\\}$；$IN[B_2] = \\{i\\} \\cup (\\{i, j\\} - \\emptyset) = \\{i, j\\}$。\n- **$B_1$**：后继为 $B_2$，$OUT[B_1] = IN[B_2] = \\{i, j\\}$；$IN[B_1] = \\emptyset \\cup (\\{i, j\\} - \\{i, j, k\\}) = \\emptyset$。\n\n**第二轮迭代与收敛检验**：\n- 再算 $B_3$：$OUT[B_3] = IN[B_2] = \\{i, j\\}$，$IN[B_3] = \\{i, j\\} \\cup (\\{i, j\\} - \\{i, j\\}) = \\{i, j\\}$（较第一轮未变！）；\n- 其余各块后继输入均未发生改变，算法在第二轮结束时**完全收敛**。\n\n### 3. 死代码消除与寄存器冲突判定\n- **死代码消除**：在 $B_1$ 末尾，`k = 100` 定义了变量 `k`，但 `k` 在 $B_1$ 内部后续未被使用，且 $k \\notin OUT[B_1] = \\{i, j\\}$。因此 `k = 100` 是纯粹的死代码，可以安全删除。\n- **寄存器共享判定**：由于 $IN[B_2] = OUT[B_2] = IN[B_3] = OUT[B_3] = \\{i, j\\}$，变量 `i` 与 `j` 在循环各入口与出口均**同时处于活跃状态**（生命周期重叠），它们在冲突图中存在冲突边，因此**绝不能共享同一个物理寄存器**。',
    keyPoints: [
      '准确识别 B3 的 use={i,j} 与 def={i,j}（先用后定值）',
      '正确执行后向并集迭代并求出收敛后的 IN/OUT 集合',
      '指出 k=100 因 k 不在 OUT[B1] 且块内未用而属于死代码，i 与 j 同时活跃不可共用寄存器',
    ],
  },
  {
    id: 'comp-10-q05',
    course: 'compiler',
    chapterSlug: '10-dataflow',
    chapterTitle: CHAPTER_TITLES['10-dataflow'],
    source: '课程精讲自测',
    category: '可用表达式与 May/Must 格论',
    kind: 'open',
    question:
      '深入剖析全局数据流分析中的半格理论与初始化设计：\n1. 从分析方向、交汇算子（$\\bigcup$ vs $\\bigcap$）、边界条件及非入口块初始值四个方面，对比 **May 分析（以到达定值为例）** 与 **Must 分析（以可用表达式为例）** 的异同；\n2. 构造或结合一个简单的含回边循环场景，从反面严密证明：在**可用表达式（Available Expressions）**分析中，为何非入口基本块的 $OUT[B]$ 必须初始化为全集 $U$ 而不能初始化为空集 $\\emptyset$？\n3. 利用可用表达式分析的结果，编译器执行全局公共子表达式消除（Global CSE）时必须满足什么条件？',
    relatedKnowledge: [
      {
        title: '可用表达式方程与格论基础',
        summary:
          '可用表达式前向方程：$IN[B] = \\bigcap_{P \\in \\text{pred}(B)} OUT[P]$，$OUT[B] = e\\_gen_B \\cup (IN[B] - e\\_kill_B)$，其中 $OUT[\\text{Entry}] = \\emptyset$ 而其余非入口块初值为 $U$。',
        linkLabel: '复习第 10 章',
        linkHref: '/compiler/10-dataflow/',
      },
      {
        title: '高危初始化易错点辨析',
        summary:
          '切勿混淆边界块（Entry/Exit 永远置 $\\emptyset$）与其余内部基本块在 Must 分析下的初始值（置全集 $U$）。',
        linkLabel: '查看易错点汇总',
        linkHref: '/compiler/review/04-pitfalls/',
      },
    ],
    thinkingGuide: [
      '从格的上下界与单调性理解初始化规律：May 分析求“可能成立的最小集合”，从底元素 $\\emptyset$ 向上扩增；Must 分析求“必然成立的最大集合”，从顶元素 $U$ 向下裁剪。',
      '构造一个入口前驱 `B1` 生成表达式 `x + y`、循环体 `B2 -> B3 -> B2` 均不杀死 `x + y` 的控制流场景，对比 `OUT[B3]` 初始化为 $\\emptyset$ 与初始化为 $U$ 时第一轮 $IN[B_2]$ 的计算结果。',
      '说明某指令 `z = x + y` 若要复用此前结果，必须满足 $x + y$ 在该点属于可用表达式集合，进而需逆流寻找全部到达路径上的对应定值以替换为临时变量。',
    ],
    referenceAnswer:
      '### 1. May 分析与 Must 分析对比\n| 比较维度 | May 分析（如到达定值） | Must 分析（如可用表达式） |\n| :--- | :--- | :--- |\n| **语义目标** | 存在**至少一条**路径满足即可 | **所有可能**路径都必须满足才安全 |\n| **交汇算子** | 并集 $\\bigcup$ | 交集 $\\bigcap$ |\n| **边界条件** | $OUT[\\text{Entry}] = \\emptyset$ | $OUT[\\text{Entry}] = \\emptyset$（进入程序前尚未求值任何表达式） |\n| **非入口块初值** | $\\emptyset$（从空集起步单调增大） | **全集 $U$**（从全集起步通过交集单调收紧） |\n\n### 2. 为何可用表达式的非入口块必须初始化为 $U$\n假设全集 $U = \\{x + y\\}$，基本块 `B1` 计算了 `t1 = x + y`（故 $OUT[B_1] = \\{x + y\\}$），随后进入循环体 `B2 -> B3 -> B2`，且循环体内部均未修改 `x` 与 `y`（即 $e\\_kill_{B_2} = e\\_kill_{B_3} = \\emptyset$，$e\\_gen_{B_2} = e\\_gen_{B_3} = \\emptyset$）。\n- **若错误初始化 $OUT[B_3] = \\emptyset$**：第一轮计算循环头 `B2` 的交汇输入时：\n  $$IN[B_2] = OUT[B_1] \\cap OUT[B_3] = \\{x + y\\} \\cap \\emptyset = \\emptyset$$\n  因为空集吸收了交集结果，接着传递到 $B_3$ 仍为 $\\emptyset$，导致 $OUT[B_3]$ 永远停留在 $\\emptyset$，算法直接死锁，真实可用的公共子表达式 `x + y` 彻底丢失！\n- **正确初始化 $OUT[B_3] = U = \\{x + y\\}$**：第一轮得到 $IN[B_2] = \\{x + y\\} \\cap \\{x + y\\} = \\{x + y\\}$，进而推导出 $OUT[B_2] = OUT[B_3] = \\{x + y\\}$，顺利收敛到真正的最大不动点。\n\n### 3. 全局公共子表达式消除（Global CSE）条件\n若在基本块 $B$ 的某语句 $s: w = x \\text{ op } y$ 之前，表达式 $x \\text{ op } y$ 已经属于当前程序点的可用表达式集合（即在 $IN[B]$ 中可用且在块内 $s$ 之前没有重新对 $x$ 或 $y$ 赋值），说明沿任意控制流路径到达此处前都必然已经计算过 $x \\text{ op } y$ 且操作数未曾改变。此时编译器可在所有到达路径的最后一次计算处将结果存入同一个临时变量 $u$，并将语句 $s$ 直接替换为低开销的复写指令 $w = u$。',
    keyPoints: [
      '准确对比 May（并集/初值空集）与 Must（交集/初值全集 U）的格论初始化差异',
      '通过含循环回边的具体交集演算证明初值设为全集 U 的必要性（避免空集吞噬死锁）',
      '说明可用表达式成立时 Global CSE 的替换条件与临时变量保存方法',
    ],
  },

  // ============================================================================
  // 11. 代码优化与 DAG (11-optimization)
  // ============================================================================
  {
    id: 'comp-11-q01',
    course: 'compiler',
    chapterSlug: '11-optimization',
    chapterTitle: CHAPTER_TITLES['11-optimization'],
    source: '课件随堂测试',
    category: '有向无环图 (DAG) 判定',
    kind: 'single',
    question:
      '给定节点集合 $\\{n_1, n_2, n_3, n_4\\}$ 上的两个有向图（边集描述如下），其中哪一个是有向无环图（DAG）？',
    codeBlock: {
      lang: 'text',
      code: `图 A（节点 {n1, n2, n3, n4}）：
  n1 -> n2
  n2 -> n3
  n3 -> n4
  n4 -> n2

图 B（节点 {n1, n2, n3, n4}）：
  n2 -> n4
  n2 -> n3
  n3 -> n4
  (n1 为孤立节点)`,
    },
    options: ['图 A', '图 B'],
    answer: 1,
    explanation:
      '图 A 中存在闭合有向环 $n_2 \\to n_3 \\to n_4 \\to n_2$，因此不是无环图；图 B 中所有有向边均单向推进（$n_2 \\to n_3 \\to n_4$ 与 $n_2 \\to n_4$），找不到任何从节点出发再回到自身的有向路径（孤立节点 $n_1$ 也不影响无环性质），故图 B 是合法的有向无环图（DAG）。',
    relatedKnowledge: [
      {
        title: 'DAG 定义与基本块表达能力',
        summary:
          '基本块内部没有控制流跳转回边，因此其数据依赖关系天然构成有向无环图（DAG），可用于消除冗余计算与死代码。',
        linkLabel: '复习第 11 章',
        linkHref: '/compiler/11-optimization/',
      },
    ],
  },
  {
    id: 'comp-11-q02',
    course: 'compiler',
    chapterSlug: '11-optimization',
    chapterTitle: CHAPTER_TITLES['11-optimization'],
    source: '课程精讲自测',
    category: 'DAG 局部优化',
    kind: 'single',
    question:
      '在基本块 DAG 局部优化算法中，处理赋值语句 `A = B + C` 构建节点时，若变量 `A` 原本已作为标签挂载在某个旧节点上，编译器必须执行的操作是：',
    options: [
      '将变量标签 `A` 从旧节点彻底撕下，附加到计算 `B + C` 的新节点上（旧节点仅保留其初值或其它别名标签）。',
      '保留旧节点上的 `A` 不动，新节点只能挂载临时变量 `T`。',
      '将旧节点与新节点强制合并为一个超级节点。',
      '直接报编译语义错误，禁止在同一基本块内对同一变量二次赋值。',
    ],
    answer: 0,
    explanation:
      '这是 DAG 构建中的“变量重写与标签撕下”原则。变量 `A` 被赋予新值后，其旧定值已被物理覆盖；后续指令若再引用 `A`，必须读取最新计算结果，因此必须将标签 `A` 从旧节点撕下并贴到新节点上。旧节点若不再保留任何其它活跃变量标签，且无后继节点依赖它，将在代码重构时作为死代码被安全剪枝。',
    relatedKnowledge: [
      {
        title: '基本块 DAG 节点构建流程',
        summary:
          '先检索/创建右部运算符与子节点，再为左部被赋值变量转移标签；注意叶节点的初值标识符永远不能被撕除（通常记作 $A_0$）。',
        linkLabel: '复习第 11 章',
        linkHref: '/compiler/11-optimization/',
      },
    ],
  },
  {
    id: 'comp-11-q03',
    course: 'compiler',
    chapterSlug: '11-optimization',
    chapterTitle: CHAPTER_TITLES['11-optimization'],
    source: '课程精讲自测',
    category: '循环优化',
    kind: 'single',
    question:
      '在强度削弱（Strength Reduction）优化中，编译器通常将内层循环中的哪种高开销运算替换为低开销运算？',
    options: [
      '将随归纳变量线性递增的乘法运算替换为步长累加的加法运算。',
      '将浮点数运算替换为字符串拼接运算。',
      '将所有的 `if-else` 条件判断替换为无条件死循环。',
      '将函数调用强制替换为操作系统系统调用中断。',
    ],
    answer: 0,
    explanation:
      '强度削弱最经典的场景就是数组地址线性寻址：对于循环内随基本归纳变量 $i$ 线性变化的表达式如 $i \\times 4$，可在进入循环前初始化 $t = i_0 \\times 4$，并在循环内每次 $i$ 自增 $c$ 时同步改为 $t = t + 4c$，将昂贵的乘法指令替换为单周期整数加法指令。',
  },
  {
    id: 'comp-11-q04',
    course: 'compiler',
    chapterSlug: '11-optimization',
    chapterTitle: CHAPTER_TITLES['11-optimization'],
    source: '课程精讲自测',
    category: '循环优化与支配树 (Dominators)',
    kind: 'single',
    question:
      '在控制流图中，判断一条有向边 $m \\to d$ 为“回边（Back Edge）”并从而识别自然循环的充要条件是：',
    options: [
      '目标节点 $d$ 支配源节点 $m$（即从流图入口到达 $m$ 的所有路径都必须经过 $d$，$d \\text{ dom } m$）。',
      '源节点 $m$ 支配目标节点 $d$。',
      '节点 $m$ 和节点 $d$ 必须处于同一个基本块内部。',
      '该边跨越的中间三地址指令不少于 10 条。',
    ],
    answer: 0,
    explanation:
      '支配关系（Dominate）表示“必经之路”：若 $d$ 支配 $m$（$d \\text{ dom } m$），说明任何到达 $m$ 的控制流此前都必定经过了 $d$；此时若存在一条从 $m$ 跳回 $d$ 的边 $m \\to d$，便构成了从循环尾部返回循环头部的回边，从而唯一界定一个自然循环。',
    relatedKnowledge: [
      {
        title: '支配节点与自然循环识别算法',
        summary:
          '寻找所有满足 $d \\text{ dom } m$ 的回边 $m \\to d$，然后从 $m$ 逆流向后搜索能到达 $m$ 且不绕过 $d$ 的所有节点并入集合，即构成该回边的自然循环。',
        linkLabel: '查看算法速查',
        linkHref: '/compiler/algorithms-reference/',
      },
    ],
  },
  {
    id: 'comp-11-q05',
    course: 'compiler',
    chapterSlug: '11-optimization',
    chapterTitle: CHAPTER_TITLES['11-optimization'],
    source: '经典综合大题',
    category: '基本块划分、DAG 优化与强度削弱',
    kind: 'open',
    question:
      '某程序包含如下 10 条三地址四元式指令序列，请依次完成以下分析与优化：\n1. 根据 Leader 判定准则划分基本块，并绘制程序控制流图（CFG）；\n2. 针对循环体所在基本块 $B_2$ 构造局部优化有向无环图（DAG），指出其中发生的公共子表达式消除与常数折叠；\n3. 假定离开 $B_2$ 时只有 `sum` 和 `i` 活跃，写出基于 DAG 优化重构后的最简四元式代码序列；\n4. 指出循环中的基本归纳变量与派生归纳变量，说明如何执行强度削弱（Strength Reduction）优化。',
    codeBlock: {
      lang: 'text',
      code: `(1)  i = 1
(2)  sum = 0
(3)  T1 = i * 4
(4)  T2 = a[T1]
(5)  sum = sum + T2
(6)  T3 = i * 4
(7)  T4 = 2 + 3
(8)  i = i + 1
(9)  if i <= 100 goto (3)
(10) halt`,
    },
    relatedKnowledge: [
      {
        title: '代码优化综合题全流程模板',
        summary:
          '从三地址指令序列出发，串联基本块划分、CFG 建图、DAG 局部化简（CSE/常数折叠/死代码剔除）与循环归纳变量强度削弱。',
        linkLabel: '查看经典综合大题',
        linkHref: '/compiler/review/05-classic-problems/',
      },
      {
        title: '第 11 章代码优化与 DAG 精讲',
        summary:
          '回顾 DAG 节点标签管理及强度削弱变换中将乘法替换为前置初始化 + 步长加法的机械化步骤。',
        linkLabel: '复习第 11 章',
        linkHref: '/compiler/11-optimization/',
      },
    ],
    thinkingGuide: [
      '用 Leader 三准则扫描语句 `(1)`~`(10)`，确定入口语句 `(1)`、转移目标 `(3)` 与转移后继 `(10)`，划分出 $B_1, B_2, B_3$。',
      '对 $B_2$ 逐条建立 DAG 节点：重点观察语句 `(6) T3 = i * 4` 命中了 `(3) T1 = i * 4` 节点，`(7) T4 = 2 + 3` 折叠为常数节点 `5`，`(8) i = i + 1` 将标签 `i` 从叶节点 `i0` 撕下贴至新节点。',
      '由出口活跃变量 `{sum, i}` 从 DAG 反向保留必需节点重构代码，丢弃 `T3, T4` 死计算。',
      '识别基本归纳变量 `i`（步长 $1$）与派生归纳变量 `T1 = i * 4`，在循环前置块初始化 `T1 = 4`，循环内删除乘法并在 `i = i + 1` 后同步追加 `T1 = T1 + 4`。',
    ],
    referenceAnswer:
      '### 1. 基本块划分与控制流图（CFG）\n依据 Leader 判定三准则：\n- 语句 `(1)` 是程序第一条指令 $\\implies$ **(1) 为 Leader**；\n- 条件转移 `(9)` 的跳转目标为 `(3)` $\\implies$ **(3) 为 Leader**；\n- 紧跟在条件转移 `(9)` 后面的语句是 `(10)` $\\implies$ **(10) 为 Leader**。\n\n划分结果：$B_1 = \\{(1)\\sim(2)\\}$，$B_2 = \\{(3)\\sim(9)\\}$，$B_3 = \\{(10)\\}$。\n\n```text\n  [ 基本块 B1 ]\n  (1) i = 1\n  (2) sum = 0\n       |\n       v\n  [ 基本块 B2 (循环体) ] <------+\n  (3) T1 = i * 4               |\n  (4) T2 = a[T1]               |\n  (5) sum = sum + T2           |\n  (6) T3 = i * 4               |\n  (7) T4 = 2 + 3               |\n  (8) i = i + 1                | (回边)\n  (9) if i <= 100 goto B2 -----+\n       |\n       v\n  [ 基本块 B3 ]\n  (10) halt\n```\n\n### 2. 基本块 $B_2$ 的 DAG 构造与局部优化\n逐条扫描语句构造 DAG（叶节点记初值 $i_0, \\text{sum}_0, a_0$ 及常数 $4, 2, 3, 1$）：\n1. `(3) T1 = i * 4`：建乘法节点 $N_1 = (*, i_0, 4)$，挂载标签 `T1`；\n2. `(4) T2 = a[T1]`：建下标访问节点 $N_2 = ([], a_0, N_1)$，挂载标签 `T2`；\n3. `(5) sum = sum + T2`：建加法节点 $N_3 = (+, \\text{sum}_0, N_2)$，挂载标签 `sum`；\n4. `(6) T3 = i * 4`：操作数仍为 $i_0$ 与 $4$，**命中公共子表达式 $N_1$！** 不新建节点，直接把标签 `T3` 挂载到 $N_1$ 上；\n5. `(7) T4 = 2 + 3`：操作数均为常数，**触发常数折叠**，编译期直接算得常数叶节点 `5` 并挂载标签 `T4`；\n6. `(8) i = i + 1`：建加法节点 $N_4 = (+, i_0, 1)$，将标签 `i` 挂载到 $N_4$ 上（保留叶节点初值 $i_0$ 供前面节点使用）。\n\n### 3. 基于 DAG 重构的最简代码\n离开 $B_2$ 时仅 `sum` 与 `i` 活跃，故 `T4`（常数 `5`）与独立标签 `T3` 均为死变量可剔除；`N_1`（`T1`）被 `N_2` 依赖，因此保留一次计算即可：\n\n```text\n(3) T1 = i * 4\n(4) T2 = a[T1]\n(5) sum = sum + T2\n(8) i = i + 1\n(9) if i <= 100 goto (3)\n```\n\n### 4. 归纳变量识别与强度削弱\n- **基本归纳变量**：`i`（在循环内仅通过 `i = i + 1` 自增，步长为 $1$）；\n- **派生归纳变量**：`T1 = i * 4`（随 `i` 呈线性族 $(i, 4, 0)$ 变化）。\n- **强度削弱变换**：\n  1. 在循环前置入口块（Preheader / $B_1$ 末尾）对 `T1` 进行初始化：`T1 = 4`（即 $1 \\times 4$，或通用形式 `T1 = i * 4`）；\n  2. 删除循环体 $B_2$ 内的昂贵乘法语句 `(3) T1 = i * 4`；\n  3. 在基本归纳变量更新语句 `i = i + 1` 之后同步追加步长加法 `T1 = T1 + 4`（或紧接调整引用顺序以确保 `T2 = a[T1]` 使用当轮值），成功将每次迭代一次乘法削弱为单周期加法。',
    keyPoints: [
      '正确按 Leader 三准则划分出 B1(1-2)、B2(3-9)、B3(10) 并画出带回边的 CFG',
      '正确指出 DAG 中的公共子表达式消除 (T3 = i * 4 复用 N1) 与常数折叠 (T4 = 5)',
      '正确写出重构后保留 5 条语句的 B2 代码，删除 T3 与死计算 T4',
      '准确识别基本归纳变量 i 与派生归纳变量 T1，给出前置块初始化与步长累加替换方案',
    ],
  },
  {
    id: 'comp-11-q06',
    course: 'compiler',
    chapterSlug: '11-optimization',
    chapterTitle: CHAPTER_TITLES['11-optimization'],
    source: '讲义思考题',
    category: '代码优化原则与分类',
    kind: 'open',
    question:
      '简述编译器实施代码优化时必须遵循的三大基本原则，并从“与目标机器的相关性”及“优化作用范围”两个维度对常见代码优化进行分类说明。',
    relatedKnowledge: [
      {
        title: '代码优化的三原则与分层架构',
        summary:
          '编译优化必须在严格保持输入输出语义等价的前提下追求真实的性能收益与可接受的编译开销，通常分为中端机器无关优化与后端机器相关优化。',
        linkLabel: '复习第 11 章',
        linkHref: '/compiler/11-optimization/',
      },
    ],
    thinkingGuide: [
      '阐述三大原则：等价原则（语义严格不变）、有效原则（确实提升运行速度或缩减体积）、合算原则（编译时间/复杂度成本小于运行期收获）。',
      '区分机器无关优化（局部优化、循环优化、全局数据流优化）与机器相关优化（寄存器分配、指令选择、窥孔优化等）。',
      '按作用范围从窄到宽列出局部优化（基本块内）、循环优化与全局优化（跨基本块/过程内）。',
    ],
    referenceAnswer:
      '### 1. 代码优化三大原则\n1. **等价原则**：优化绝不能改变程序原有的外部输入/输出语义（含正常输出与异常行为边界）；\n2. **有效原则**：变换后应能真正缩短目标程序运行时间或减小占用的存储空间；\n3. **合算原则**：执行该优化所需付出的编译时间与编译器复杂度代价应当低于其在目标程序运行阶段带来的收益。\n\n### 2. 优化的两大分类维度\n- **按与目标机器的相关性划分**：\n  1. **机器无关优化（中端 IR 级）**：不依赖特定硬件指令集，如常数折叠、公共子表达式消除、死代码消除、循环不变代码外提、强度削弱；\n  2. **机器相关优化（后端 Target 级）**：针对具体 CPU 硬件特性展开，如物理寄存器分配、指令选择与指令调度、窥孔优化（Peephole Optimization）等。\n- **按优化作用范围划分**：\n  1. **局部优化**：局限于单个基本块内部（典型工具为基本块 DAG）；\n  2. **循环优化**：针对程序热点循环体（如代码外提、强度削弱、归纳变量消除）；\n  3. **全局优化**：跨越多个基本块甚至整个过程的控制流图，需借助全局数据流分析（如全局 CSE、全局复写传播、全局寄存器分配）。',
    keyPoints: [
      '准确阐明等价、有效、合算三大优化原则',
      '从机器无关 vs 机器相关、局部/循环/全局作用范围两个维度分类并举例',
    ],
  },
  {
    id: 'comp-11-q07',
    course: 'compiler',
    chapterSlug: '11-optimization',
    chapterTitle: CHAPTER_TITLES['11-optimization'],
    source: '讲义思考题',
    category: '基本块划分准则',
    kind: 'open',
    question:
      '给出基本块（Basic Block）中入口语句（Leader）的三大判定准则；并结合控制流图构建过程，说明遇到“条件转移指令紧邻下一条语句”或“跳转目标就是首条语句”时如何切分基本块与连边。',
    relatedKnowledge: [
      {
        title: '基本块定义与两步切分法',
        summary:
          '基本块是单入口单出口的连续三地址指令段；任何外部只能进入其 Leader，控制流只能从其末尾离开。',
        linkLabel: '复习第 10 章',
        linkHref: '/compiler/10-dataflow/',
      },
    ],
    thinkingGuide: [
      '准确写出 Leader 三条判定法则（第一条语句、转移目标语句、紧跟转移指令后的语句）。',
      '解释为何“紧跟在转移指令后面的语句”也必须成为新基本块的 Leader（因为前面那条转移指令可能跳走，必须在此结束前一个基本块）。',
      '说明每条基本块向其后继连边的两种来源：末指令直接跳转目标，以及非无条件跳转时的顺序下落边（Fall-through）。',
    ],
    referenceAnswer:
      '### 1. 入口语句（Leader）三大判定准则\n1. **首指令准则**：程序中间代码序列的第一条语句是入口语句；\n2. **跳转目标准则**：任何条件转移或无条件转移指令的跳转目标语句是入口语句；\n3. **转移后继准则**：紧跟在任何一条条件转移或无条件转移指令后面的那一条语句也是入口语句。\n\n### 2. 基本块切分与边界连边规则\n- **基本块范围**：从每一个入口语句开始，依次包含其后续语句，直到遇到下一个入口语句（不含）或程序结束为止，构成一个单入口单出口的基本块。\n- **特殊情形与连边处理**：\n  - 若某转移指令 `goto L` 的目标 `L` 恰好就是首条语句，该目标本身已经满足准则 1（同时满足准则 2），仍归属同一个 Leader 起始，对应的回跳边连向该首基本块自身（形成自环）；\n  - 遇到条件转移指令时，因为其后紧跟的语句按准则 3 独立开启了新基本块，所以条件转移所在的当前基本块在该语句处立即终结，并向外连出**两条有向边**：一条指向跳转目标基本块（条件成立分支），另一条指向紧邻的顺序后续基本块（条件不成立时的 Fall-through 分支）；若是无条件转移 `goto`，则**只连向目标基本块**，不再连顺序下落边。',
    keyPoints: [
      '准确列出首指令、转移目标、转移指令紧邻后继三条 Leader 准则',
      '说明基本块在下一个 Leader 前终止，且控制流从末尾离开',
      '正确区分条件转移的两条出边与无条件转移的单条出边',
    ],
  },
  {
    id: 'comp-11-q08',
    course: 'compiler',
    chapterSlug: '11-optimization',
    chapterTitle: CHAPTER_TITLES['11-optimization'],
    source: '讲义思考题',
    category: 'DAG 公共子表达式消除',
    kind: 'open',
    question:
      '描述基本块有向无环图（DAG）中叶节点与内部节点的构成规则，并详细说明编译器在逐句构造 DAG 时如何利用节点查找机制识别并消除局部公共子表达式。',
    relatedKnowledge: [
      {
        title: 'DAG 节点复用与变量版本跟踪',
        summary:
          '每个变量当前对应的节点由映射 `node(v)` 维护；相同运算符与相同子节点集合对应的内部节点在图中最多只存在一个。',
        linkLabel: '复习第 11 章',
        linkHref: '/compiler/11-optimization/',
      },
    ],
    thinkingGuide: [
      '区分叶节点（基本块入口处的变量初值或字面常数）与内部节点（运算符标记 + 左/右子节点指针 + 所赋值的变量名标签表）。',
      '梳理处理 `x = y op z` 的标准步骤：先查 `node(y)` 与 `node(z)`（若不存在则建初值叶节点）；再检索图中是否存在运算符为 `op`、子节点恰好为 `node(y)` 和 `node(z)` 的节点。',
      '说明命中已有节点即代表发现公共子表达式，只需把左部标签 `x` 挂到该既有节点即可（同时从旧位置撕下 `x`）。',
    ],
    referenceAnswer:
      '### 1. 基本块 DAG 的节点构成规则\n- **叶节点（Leaf Nodes）**：代表基本块执行前各变量的初始值（通常加下标 `0` 区分，如 $a_0, b_0$）或字面常量；叶节点没有出边指向其他子节点。\n- **内部节点（Interior Nodes）**：每个内部节点标记为一个运算符 `op`，包含指向其左、右操作数节点的有向边，并附带一组变量名标签，表示当前在基本块内计算值等同于该节点的全部变量。\n\n### 2. 局部公共子表达式消除机制\n对基本块内的每条四元式 `x = y op z`：\n1. **定位操作数节点**：查找变量 `y` 与 `z` 当前所挂载的节点 `node(y)` 和 `node(z)`（若尚不存在则为其新建初值叶节点）；\n2. **检索已有等价计算**：在当前 DAG 中搜索是否已经存在一个运算符同样为 `op`、且左右子节点分别正是 `node(y)` 与 `node(z)` 的内部节点 $N$（若 `op` 满足交换律且语言语义允许，还可兼容左右互换检索）；\n3. **节点复用与消除冗余**：如果找到了节点 $N$，说明此前已经计算过完全相同的表达式且期间操作数均未被重新定值——**即识别出公共子表达式**！此时不新建任何运算节点，只需将左部变量 `x` 从其原挂载节点撕下并直接附加到 $N$ 上；在随后从 DAG 重构输出四元式时，同一内部节点只生成一次运算，重复的计算被彻底消除。',
    keyPoints: [
      '准确定义 DAG 叶节点（初值/常量）与内部节点（运算符及变量标签集）',
      '说明按当前操作数映射 node(y)、node(z) 检索既有同算符同子节点的过程',
      '说明命中已有节点后直接复用并附加标签，从而在代码重构时消除重复计算',
    ],
  },
  {
    id: 'comp-11-q09',
    course: 'compiler',
    chapterSlug: '11-optimization',
    chapterTitle: CHAPTER_TITLES['11-optimization'],
    source: '讲义思考题',
    category: '常数折叠与复写传播',
    kind: 'open',
    question:
      '解释什么是局部优化中的【常数折叠（Constant Folding）】与【复写传播（Copy Propagation）】？在构造基本块 DAG 时，这两项优化是如何通过节点规则自然体现的？',
    relatedKnowledge: [
      {
        title: 'DAG 四大局部优化合力',
        summary:
          '基本块 DAG 能够在一趟扫描内同时完成公共子表达式消除、常数折叠、复写传播与无用赋值（死代码）删除。',
        linkLabel: '复习第 11 章',
        linkHref: '/compiler/11-optimization/',
      },
    ],
    thinkingGuide: [
      '定义常数折叠：编译期直接计算出全常数操作数的算术/逻辑结果，用常数叶节点替代内部运算节点。',
      '定义复写传播：遇到 `x = y` 时，后续使用 `x` 的地方直接改用 `y`（即令 `x` 与 `y` 共同指向同一个节点），从而把纯复制语句降级为可能被消除的死代码。',
      '指出复写传播与死代码消除的联动：若 `x` 的值仅作为中间传递随后不再活跃，原复写指令甚至无需生成。',
    ],
    referenceAnswer:
      '1. **常数折叠（Constant Folding）**：\n   - **含义**：若一条运算指令的所有操作数在编译期均为已知常量（例如 `T4 = 2 + 3`），编译器直接在编译阶段完成数值计算并替换为常量结果 `5`，消除运行期的计算指令。\n   - **DAG 体现**：在构造 `x = y op z` 时，检查 `node(y)` 与 `node(z)` 是否都为常数叶节点；若是，则直接计算出常数 $c = c_y \\text{ op } c_z$，查找或新建值为 $c$ 的常数叶节点（而非内部运算节点），将 `x` 标签（先从旧处撕下）直接贴到该常数叶节点上。随后其他指令再引用 `x` 时就能继续触发链式常数传播与折叠。\n2. **复写传播（Copy Propagation）**：\n   - **含义**：遇到简单赋值语句 `x = y` 后，将后续对 `x` 的引用直接替换为对 `y` 的引用，避免不必要的中间拷贝；常能使原赋值语句变成死代码而被删除。\n   - **DAG 体现**：处理复写语句 `x = y` 时，根本不创建新的内部节点，只需找到 `node(y)`，将标签 `x` 从其原有节点撕下并直接附加到 `node(y)` 上（让 `x` 与 `y` 作为附加别名共享同一节点）。后续语句使用 `x` 时自然顺着 `node(y)` 取值，若 `x` 在基本块出口不活跃，该复写操作在重构阶段就不会产生任何指令。',
    keyPoints: [
      '准确定义常数折叠与复写传播的优化含义',
      '说明 DAG 中常数操作数直接求值生成/复用常数叶节点的常数折叠机制',
      '说明 DAG 中 `x = y` 直接将标签 `x` 挂至 `node(y)` 的复写传播机制',
    ],
  },
  {
    id: 'comp-11-q10',
    course: 'compiler',
    chapterSlug: '11-optimization',
    chapterTitle: CHAPTER_TITLES['11-optimization'],
    source: '讲义思考题',
    category: '支配节点与自然循环',
    kind: 'open',
    question:
      '在控制流图（CFG）中，给出【支配节点（Dominator）】、【回边（Back Edge）】与【自然循环（Natural Loop）】的严格定义；并写出已知一条回边 $n \\to d$ 后，构造其对应自然循环基本块集合的具体算法步骤。',
    relatedKnowledge: [
      {
        title: '循环识别与支配树基础',
        summary:
          '自然循环具有唯一入口节点（循环头 Header）与至少一条回到循环头的回边，是进行代码外提和强度削弱的基础结构单元。',
        linkLabel: '查看算法速查',
        linkHref: '/compiler/algorithms-reference/',
      },
    ],
    thinkingGuide: [
      '严格写出 $d \\text{ dom } n$ 的路径必经定义（注意每个节点都支配其自身）。',
      '基于支配关系定义回边 $n \\to d$（必须满足 $d \\text{ dom } n$）。',
      '写出求取自然循环节点集合的逆向可达算法：先放入 $d$ 和 $n$，从 $n$ 开始沿反向边遍历前驱节点，碰到还未在集合中且不是 $d$ 的节点就加入并继续搜索，直至栈空。',
    ],
    referenceAnswer:
      '### 1. 核心概念严格定义\n- **支配节点（Dominator）**：如果从流图入口节点（Entry）到达节点 $n$ 的**每一条**可能路径都必须经过节点 $d$，则称 $d$ 支配 $n$，记作 $d \\text{ dom } n$（约定任意节点都支配其自身）。\n- **回边（Back Edge）**：控制流图中的一条有向边 $n \\to d$，当且仅当其目标头节点 $d$ 支配源尾节点 $n$（即 $d \\text{ dom } n$）时，称为一条回边。\n- **自然循环（Natural Loop）**：由某条回边 $n \\to d$ 唯一确定的一组节点集合，满足：（1）拥有**唯一的循环入口节点**（Header，即 $d$，它支配循环内的所有节点）；（2）包含回边 $n \\to d$。\n\n### 2. 自然循环基本块集合构造算法（给定回边 $n \\to d$）\n1. 初始化循环集合 $loop = \\{d, n\\}$；若 $n \\ne d$，将 $n$ 压入待处理栈 `stack`（注意预先把 $d$ 视为已访问边界，不穿越 $d$ 继续向上追溯前驱）；\n2. 当 `stack` 非空时循环执行：\n   - 弹出栈顶节点 $m$；\n   - 遍历 $m$ 在原 CFG 中的每一个前驱节点 $p$；\n   - 若 $p \\notin loop$，则执行 $loop = loop \\cup \\{p\\}$ 并将 $p$ 压入 `stack`；\n3. 算法终止时，集合 $loop$ 即为由回边 $n \\to d$ 所对应的自然循环的全部节点集合（包含循环头 $d$ 及所有不绕过 $d$ 就能到达 $n$ 的节点）。',
    keyPoints: [
      '严格定义支配关系（入口到 n 的每条路径必经 d）与回边（n->d 且 d dom n）',
      '给出自然循环的两个性质（唯一入口 Header 与包含回边）',
      '给出以 d 为拦截边界、从 n 逆向前驱可达搜索构造自然循环集合的正确算法',
    ],
  },
  {
    id: 'comp-11-q11',
    course: 'compiler',
    chapterSlug: '11-optimization',
    chapterTitle: CHAPTER_TITLES['11-optimization'],
    source: '讲义思考题',
    category: '循环不变代码外提',
    kind: 'open',
    question:
      '在循环优化中，什么是【循环不变代码外提（Loop-Invariant Code Motion）】？判定一条指令为“循环不变计算”必须满足哪些条件，将其从循环体移入前置首块（Preheader）还需满足哪些安全合法性条件？',
    relatedKnowledge: [
      {
        title: '循环不变计算与外提安全条件',
        summary:
          '循环不变性保证了每次迭代值不变，但外提操作改变了语句的执行次数（可能从 0 次变成 1 次）与求值点，因此还需检查支配性与定值唯一性约束。',
        linkLabel: '复习第 11 章',
        linkHref: '/compiler/11-optimization/',
      },
    ],
    thinkingGuide: [
      '说明循环不变计算的判断条件：操作数是常数、或者所有能到达该语句的定值均在循环外、或者仅有一个到达定值在循环内且该定值本身也是循环不变计算。',
      '说明为了避免改变条件循环/分支执行语义，外提语句 `x = y op z` 进 Preheader 的三条经典合法性条件（支配所有出口或 `x` 在出口不活跃、循环内对 `x` 唯一赋值、`x` 的使用仅限于该定值之后等）。',
      '点明循环前置块（Preheader）的作用：位于循环头 $d$ 正前方、承接全部从循环外部进入 $d$ 的边，使外提后的语句只执行一次。',
    ],
    referenceAnswer:
      '### 1. 概念与循环不变计算判定\n**循环不变代码外提**是指将循环内部每次迭代计算结果都完全恒定的“循环不变计算”提取到循环前置首块（Preheader）中，使其在整个循环执行前只需计算一次。\n\n一条指令 `s: x = y op z` 被判定为**循环不变计算**，当且仅当它的每一个操作数（`y` 和 `z`）都满足以下三者之一：\n1. 该操作数是常量；\n2. 能到达语句 `s` 的该操作数的**所有定值均位于循环之外**；\n3. 能到达语句 `s` 的该操作数的循环内定值**恰好只有一个**，且定义它的那条语句本身已被标记为循环不变计算。\n\n### 2. 安全外提至 Preheader 的合法性条件\n仅是循环不变计算还不足以保证外提完全等价（例如某分支在循环内可能一次都不执行），将指令 `s: x = y op z` 移入前置块 `Preheader` 必须同时满足以下安全约束：\n1. **支配所有循环出口（或出口不活跃）**：语句 `s` 所在基本块必须支配循环的所有出口节点（确保只要进入循环，`s` 就必然会被执行一次；若无法支配全部出口，则要求 `x` 在那些不经 `s` 就能走出的出口处均处于死状态且指令不会引发除零/越界等异常）；\n2. **循环内唯一赋值**：变量 `x` 在整个循环体内部不能有其他任何赋值语句（否则外提会破坏另一处赋值与使用关系）；\n3. **循环内使用均受该定值支配**：循环内部任何对 `x` 的引用，所能到达的定值只能是语句 `s`（即原 `s` 之前在同一循环内不存在读取旧 `x` 的语句）。',
    keyPoints: [
      '正确阐述循环不变计算的三个操作数判定条件（常量、全部到达定值在循环外、唯一循环内到达定值且本身不变）',
      '阐明引入循环前置块 Preheader 的目的',
      '列出安全外提的三条经典约束（支配循环出口或出口不活跃、循环内唯一赋值、不覆盖前置引用）',
    ],
  },

  // ============================================================================
  // 12. 目标代码生成与寄存器分配 (12-codegen)
  // ============================================================================
  {
    id: 'comp-12-q01',
    course: 'compiler',
    chapterSlug: '12-codegen',
    chapterTitle: CHAPTER_TITLES['12-codegen'],
    source: '课程精讲自测',
    category: '图着色寄存器分配',
    kind: 'single',
    question:
      '在 Chaitin-Briggs 图着色寄存器分配算法中，Kempe 简化规则之所以能够安全地将度数 $< K$ 的节点移出图并压入化简栈，其根本数学保证是：',
    options: [
      '该节点的邻居总数严格少于 $K$ 个，无论周围邻居将来被染成何种颜色，最多占掉 $K-1$ 种颜色，必定至少剩下 1 种可用颜色留给它。',
      '该节点所代表的变量已经被编译器证明恒为常数 0。',
      '该节点与其他所有节点在物理内存中共享同一块高速缓存行。',
      '度数小于 $K$ 的节点不需要分配任何物理寄存器，可在编译期当场删除。',
    ],
    answer: 0,
    explanation:
      '这是 Kempe 简化规则的核心不变式：对于可用颜色数为 $K$ 的冲突图，若节点 $v$ 满足 $\\deg(v) < K$，它的邻居数量上限至多是 $K-1$；因此无论邻居在后续出栈时被分配何种颜色，都绝不可能耗尽全部 $K$ 种颜色，当 $v$ 弹出恢复回图时必定至少有 1 种合法寄存器颜色可选。',
    relatedKnowledge: [
      {
        title: 'Chaitin-Briggs 图着色算法原理',
        summary:
          '先通过活性分析构造无向冲突图，再循环弹出度数 $< K$ 的安全节点入栈（化简），最后逆序弹栈着色（选择）。',
        linkLabel: '复习第 12 章',
        linkHref: '/compiler/12-codegen/',
      },
    ],
  },
  {
    id: 'comp-12-q02',
    course: 'compiler',
    chapterSlug: '12-codegen',
    chapterTitle: CHAPTER_TITLES['12-codegen'],
    source: '课程精讲自测',
    category: '寄存器溢出 (Spill)',
    kind: 'single',
    question:
      '在 Chaitin-Briggs 图着色寄存器分配中，若物理可用寄存器数为 $K$，当所有剩余节点的度数均 $\\ge K$ 导致 Kempe 化简受阻时，编译器必须执行的操作是：',
    options: [
      '采用启发式代价函数（如引用频次 $\\div$ 度数）挑选一个节点作为潜在 Spill 候选者剥离出图并压栈，使邻居度数下降以解除阻塞继续化简。',
      '直接向操作系统申请在运行期扩展更多物理通用寄存器。',
      '立即终止编译并向用户报告语法错误。',
      '删除所有冲突边并让同时活跃的变量直接共用同一物理寄存器。',
    ],
    answer: 0,
    explanation:
      '当冲突图中所有剩余节点度数都 $\\ge K$ 时，Kempe 规则无法推进，存在寄存器不足风险。编译器此时运用 Chaitin-Briggs 启发式策略：挑选一个溢出代价最低（例如循环加权引用频次较低而冲突度数较高）的变量作为潜在 Spill 候选者移出图并压栈；剥离该节点后，其所有邻居的度数立即减 1，往往能重新激发出度数 $< K$ 的安全节点，使化简得以继续（且 Briggs 乐观着色在弹栈时若发现邻居恰好复用颜色而有空闲，仍可挽救其免于真实溢出）。',
    relatedKnowledge: [
      {
        title: '潜在溢出（Potential Spill）与乐观着色',
        summary:
          '将候选溢出节点压入栈后并非立即判死刑；若在弹栈着色阶段其已着色邻居实际占用的颜色种类小于 $K$，仍可成功分配寄存器！',
        linkLabel: '复习第 12 章',
        linkHref: '/compiler/12-codegen/',
      },
    ],
  },
  {
    id: 'comp-12-q03',
    course: 'compiler',
    chapterSlug: '12-codegen',
    chapterTitle: CHAPTER_TITLES['12-codegen'],
    source: '课程精讲自测',
    category: '图着色与溢出完整推演',
    kind: 'open',
    question:
      '已知目标机仅有 **$K = 3$ 个物理通用寄存器**（记为 `R1, R2, R3`），某过程经活跃变量分析后得到 5 个虚拟变量 $\\{a, b, c, d, e\\}$ 的无向冲突图及估算引用频次如下。\n请完整演练 **Chaitin-Briggs 图着色算法** 的全过程：\n1. 列出初始各节点度数，并写出 Kempe 化简压栈与阻塞处理的全过程（标明每步移出的节点、邻居度数变化及化简栈内容）；\n2. 说明化简受阻时如何依据启发式代价 $\\text{Cost}(v) = \\text{refs}(v) / \\deg(v)$ 选出潜在溢出（Spill）候选者；\n3. 按后进先出顺序弹栈执行着色（Select），给出每个变量的最终寄存器分配结果或确认其发生真实溢出（Actual Spill）。',
    codeBlock: {
      lang: 'text',
      code: `冲突图边集（无向边）：
  (a, b), (a, c), (a, d), (b, c), (b, d), (c, d), (a, e), (b, e)

变量加权引用频次 refs(v)：
  refs(a) = 20
  refs(b) = 15
  refs(c) = 12
  refs(d) = 3
  refs(e) = 5`,
    },
    relatedKnowledge: [
      {
        title: 'Chaitin-Briggs 4 阶段流水线',
        summary:
          'Build（构图）-> Simplify（移出度数 < K 节点压栈）-> Spill（阻塞时按代价选候选移出压栈）-> Select（弹栈分配互异颜色，无法着色才确定真实 Spill）。',
        linkLabel: '复习第 12 章',
        linkHref: '/compiler/12-codegen/',
      },
      {
        title: '经典流程与图着色步骤汇总',
        summary:
          '注意潜在溢出（Potential Spill）只是悲观猜测，最终是否真正需要溢写栈内存要在弹栈 Select 阶段才能定案。',
        linkLabel: '查看流程图速查',
        linkHref: '/compiler/review/03-flowcharts/',
      },
    ],
    thinkingGuide: [
      '先统计初始图中每个节点的邻居数：留意 `{a, b, c, d}` 两两互连组成了一个 4-团（$K_4$），同时 `e` 仅连向 `a` 和 `b`。',
      '唯一度数 $< 3$ 的节点是 `e`（度数为 2）；移出 `e` 后，`a` 与 `b` 的度数分别从 4 降为 3。',
      '此时剩下的 `{a, b, c, d}` 度数全部等于 $3$（$\\ge K$），触发 Spill 选主：利用当前子图度数 $\\deg(v) = 3$ 计算各自代价挑选最小值 `d`。',
      '移出 `d` 后剩下 `{a, b, c}` 度数全部降为 $2 < 3$，顺利压栈；最后严格按栈顶到栈底倒序逐个弹出并尝试着色，检验 `d` 是否有空闲颜色可用。',
    ],
    referenceAnswer:
      '### 1. 初始度数统计与 Kempe 化简第一步\n根据边集统计各节点初始度数：\n- $\\deg(a) = 4$（邻接 `b, c, d, e`），$\\deg(b) = 4$（邻接 `a, c, d, e`）\n- $\\deg(c) = 3$（邻接 `a, b, d`），$\\deg(d) = 3$（邻接 `a, b, c`）\n- $\\deg(e) = 2$（邻接 `a, b`）\n\n可用寄存器数 $K = 3$。第一步仅有 `e` 满足 $\\deg(e) = 2 < 3$：\n- **移出并压栈 `e`**：`Stack = [e]`；移除边 `(a, e)` 与 `(b, e)` 后，剩余子图 $\\{a, b, c, d\\}$ 中四节点度数全部为 $3$（构成 4-团 $K_4$）。\n\n### 2. 化简受阻与 Spill 候选变量挑选\n剩余子图所有节点均满足 $\\deg(v) = 3 \\ge K$，Kempe 化简阻塞。此时按当前子图度数计算启发式溢出代价 $\\text{Cost}(v) = \\text{refs}(v) / \\deg(v)$：\n- $\\text{Cost}(a) = 20 / 3 \\approx 6.67$\n- $\\text{Cost}(b) = 15 / 3 = 5.00$\n- $\\text{Cost}(c) = 12 / 3 = 4.00$\n- $\\text{Cost}(d) = 3 / 3 = 1.00$（代价最小！）\n\n选择代价最低的 `d` 标记为**潜在 Spill 候选者**（记作 `d*`）剥离出图并压栈：`Stack = [e, d*]`。\n\n### 3. 继续完成 Kempe 化简\n移出 `d` 后，剩余子图 $\\{a, b, c\\}$ 的度数均骤降为 $2 < 3$，化简阻塞解除！依次安全移出并压栈 `c`、`b`、`a`：\n- 最终化简栈（从栈底到栈顶）：`Stack = [e, d*, c, b, a]`，冲突图彻底清空。\n\n### 4. Select 倒序弹栈着色结果\n逐个弹出节点还原回原冲突图并挑选与已着色邻居不冲突的寄存器：\n1. **弹出 `a`**：无已着色邻居 $\\implies$ 分配 **`R1`**；\n2. **弹出 `b`**：邻接 `a (R1)` $\\implies$ 分配 **`R2`**；\n3. **弹出 `c`**：邻接 `a (R1), b (R2)` $\\implies$ 分配 **`R3`**；\n4. **弹出 `d*`**：邻接 `a (R1), b (R2), c (R3)`，全部 3 种物理寄存器均已被邻居占用！因此乐观着色失败，确认 `d` 发生**真实溢出（Actual Spill）**，必须将其改写为栈内存单元访问（`LOAD`/`STORE`）；\n5. **弹出 `e`**：邻接 `a (R1), b (R2)`（与 `c, d` 不冲突），**`R3`** 空闲可用 $\\implies$ 为 `e` 分配 **`R3`**！\n\n最终分配方案：`a -> R1`，`b -> R2`，`c -> R3`，`e -> R3`，`d -> Spill 至内存栈`（后续需插入溢出访存指令并重新运行一轮分配确认收敛）。',
    keyPoints: [
      '准确统计初始度数并先压入唯一度数 < 3 的安全节点 e',
      '正确计算剩余四节点的启发式代价并挑选代价最小的 d 作为潜在 Spill 候选者压栈',
      '在后续度数降至 2 后依次压入 c, b, a 得到正确栈序 [e, d*, c, b, a]',
      '倒序弹栈精确给出 a->R1, b->R2, c->R3, d 真实溢出, e->R3 的最终结果',
    ],
  },
  {
    id: 'comp-12-q04',
    course: 'compiler',
    chapterSlug: '12-codegen',
    chapterTitle: CHAPTER_TITLES['12-codegen'],
    source: '课程精讲自测',
    category: '待命信息与简单寄存器分配',
    kind: 'open',
    question:
      '假设目标机拥有 2 个通用寄存器 `R0, R1`，支持二地址指令 `LD R, mem`、`ST mem, R` 及算术指令 `OP R, src`（`src` 可为寄存器或内存变量，结果写回 `R`）。给定如下基本块四元式序列（设仅变量 `d` 在基本块出口处于活跃状态，`a, b, c, t, u, v` 在出口均不活跃且初值 `a, b, c` 位于各自内存单元）：\n1. 请自底向上逆序扫描基本块，标出每条指令执行时各操作数与定值变量在**指令之后**的活跃性与待命信息（Next-Use）；\n2. 模拟基本块简单代码生成过程，追踪每条语句对应的目标汇编指令序列及执行后的寄存器描述表 `RVALUE` 与地址描述表 `AVALUE`（注意在出口保存活跃变量 `d`）。',
    codeBlock: {
      lang: 'text',
      code: `(1) t = a - b
(2) u = a - c
(3) v = t + u
(4) d = v + u`,
    },
    relatedKnowledge: [
      {
        title: 'RVALUE / AVALUE 与 getreg() 核心机制',
        summary:
          '优先复用“存有源操作数且此后不再活跃/无待命引用”的寄存器（就地覆写），其次选空闲寄存器，不得已才对最晚被使用的寄存器执行 STORE 溢出。',
        linkLabel: '复习第 12 章',
        linkHref: '/compiler/12-codegen/',
      },
      {
        title: '核心概念与基本块代码生成流程',
        summary:
          '基本块结束前，必须将所有在基本块出口仍处于活跃状态且尚未写回内存的变量通过 STORE 写回各自栈/内存单元。',
        linkLabel: '查看核心概念速查',
        linkHref: '/compiler/review/02-concepts/',
      },
    ],
    thinkingGuide: [
      '逆序扫描从 `(4)` 反向走回 `(1)`：先设出口处仅 `d` 为 `(活跃, ^)`（`^` 表示块内无后续引用），其余为 `(死, ^)`。',
      '处理语句 `(i) x = y op z` 时，先记录当前表状态作为语句 `(i)` 的附加信息，再把 `x` 更新为 `(死, ^)`，把 `y, z` 更新为 `(活跃, i)`。',
      '正向生成代码时观察 `getreg()` 的第一条规则：在 `(3) v = t + u` 处，`t` 在 `R0` 中且在 `(3)` 之后已死，因此可直接复用 `R0` 存放 `v`；同理在 `(4)` 处复用 `R0` 存放 `d`。',
      '最后别忘了 `d` 在基本块出口活跃，必须生成一条 `ST d, R0` 将其保存至内存！',
    ],
    referenceAnswer:
      '### 1. 逆序扫描标注活跃性与待命信息（Next-Use）\n设符号表在基本块出口初态为：`d: (活跃, ^)`，其余 `a, b, c, t, u, v: (死, ^)`（`^` 表示块内无下一次引用）。自底向上逐条记录各变量在**本条指令之后**的状态并更新表：\n1. **扫描 `(4) d = v + u`**：\n   - 指令 `(4)` 附带信息：`d: (活跃, ^)`，`v: (死, ^)`，`u: (死, ^)`；\n   - 向前更新表：`d -> (死, ^)`，`v -> (活跃, 4)`，`u -> (活跃, 4)`。\n2. **扫描 `(3) v = t + u`**：\n   - 指令 `(3)` 附带信息：`v: (活跃, 4)`，`t: (死, ^)`，`u: (活跃, 4)`；\n   - 向前更新表：`v -> (死, ^)`，`t -> (活跃, 3)`，`u -> (活跃, 3)`。\n3. **扫描 `(2) u = a - c`**：\n   - 指令 `(2)` 附带信息：`u: (活跃, 3)`，`a: (死, ^)`，`c: (死, ^)`；\n   - 向前更新表：`u -> (死, ^)`，`a -> (活跃, 2)`，`c -> (活跃, 2)`。\n4. **扫描 `(1) t = a - b`**：\n   - 指令 `(1)` 附带信息：`t: (活跃, 3)`，`a: (活跃, 2)`，`b: (死, ^)`；\n   - 向前更新表（入口态）：`t -> (死, ^)`，`a -> (活跃, 1)`，`b -> (活跃, 1)`。\n\n### 2. 目标代码生成与 `RVALUE` / `AVALUE` 追踪\n初始：`RVALUE[R0] = ∅`，`RVALUE[R1] = ∅`；`AVALUE[a]={a}`，`AVALUE[b]={b}`，`AVALUE[c]={c}`，`AVALUE[d]={d}`。\n\n- **处理 `(1) t = a - b`**：\n  `a` 不在寄存器，取空闲 `R0` 装入 `a` 并减去内存 `b`（注意 `a` 本身仍在内存单元保留副本）：\n  ```text\n  LD  R0, a\n  SUB R0, b\n  ```\n  状态更新：`RVALUE[R0] = {t}`，`RVALUE[R1] = ∅`；`AVALUE[t] = {R0}`（`a` 仍位于 `{a}`）。\n\n- **处理 `(2) u = a - c`**：\n  `R0` 存放的 `t` 在 `(3)` 还需使用，故 `getreg()` 选取空闲寄存器 `R1`：\n  ```text\n  LD  R1, a\n  SUB R1, c\n  ```\n  状态更新：`RVALUE[R0] = {t}`，`RVALUE[R1] = {u}`；`AVALUE[t] = {R0}`，`AVALUE[u] = {R1}`。\n\n- **处理 `(3) v = t + u`**：\n  `t` 位于 `R0`，且在 `(3)` 之后为 `(死, ^)`！命中 **`getreg()` 就地复用规则**，直接用 `R0` 接收 `v`：\n  ```text\n  ADD R0, R1\n  ```\n  状态更新：`RVALUE[R0] = {v}`，`RVALUE[R1] = {u}`；`AVALUE[v] = {R0}`，`AVALUE[u] = {R1}`，`AVALUE[t] = ∅`。\n\n- **处理 `(4) d = v + u`**：\n  `v` 位于 `R0` 且在 `(4)` 之后已死，再次就地复用 `R0` 存放 `d`：\n  ```text\n  ADD R0, R1\n  ```\n  状态更新：`RVALUE[R0] = {d}`，`RVALUE[R1] = {u}`；`AVALUE[d] = {R0}`，`AVALUE[v] = ∅`。\n\n- **基本块出口收尾**：\n  变量 `d` 在基本块出口依然活跃且当前仅在 `R0` 中，发射写回指令：\n  ```text\n  ST  d, R0\n  ```\n  最终 `AVALUE[d] = {d, R0}`，全程仅用 2 个物理寄存器、7 条指令即零溢出完成生成！',
    keyPoints: [
      '逆序准确标出 (4)->(1) 每条语句之后的活跃性与 Next-Use 行号',
      '正确利用空闲寄存器 R0, R1 完成 (1)、(2) 并实时更新 RVALUE 与 AVALUE',
      '在 (3) 与 (4) 处正确应用“死左操作数就地复用 R0”策略，避免无谓寄存器溢出',
      '在基本块末尾补全活跃变量 d 的 ST d, R0 写回指令',
    ],
  },
  {
    id: 'comp-12-q05',
    course: 'compiler',
    chapterSlug: '12-codegen',
    chapterTitle: CHAPTER_TITLES['12-codegen'],
    source: '讲义思考题',
    category: '目标代码生成与待命信息',
    kind: 'open',
    question:
      '简述目标代码生成器的三大核心任务，并说明【待命信息（Next Use）】与【活跃性（Liveness）】在逆序扫描基本块时如何协同决定寄存器的提前释放与原地复用。',
    relatedKnowledge: [
      {
        title: '后端代码生成核心架构',
        summary:
          '目标代码生成把与机器无关的三地址 IR 转化为受物理寄存器数量、指令集寻址模式及流水线延迟约束的机器汇编序列。',
        linkLabel: '复习第 12 章',
        linkHref: '/compiler/12-codegen/',
      },
    ],
    thinkingGuide: [
      '列出三大核心任务：指令选择、寄存器分配（与指派）、指令调度。',
      '解释活跃性（块出口或后续是否仍会读取）与待命信息（具体将在哪一条指令再次被读取）的联系。',
      '说明为何必须“逆序扫描”基本块，以及该信息如何使死亡变量的寄存器得以被立刻回收或原地复用。',
    ],
    referenceAnswer:
      '### 1. 目标代码生成器的三大核心任务\n1. **指令选择（Instruction Selection）**：将三地址中间代码等价映射为目标 CPU 指令集中的高效机器指令序列（如树覆盖 / 最大贪心覆盖）；\n2. **寄存器分配与指派（Register Allocation & Assignment）**：决定哪些程序变量常驻物理寄存器，并将数量有限的物理寄存器指派给变量，尽量避免昂贵的内存访存；\n3. **指令调度（Instruction Scheduling）**：在不改变数据依赖的前提下重排机器指令顺序，减少流水线停顿与数据冒险。\n\n### 2. 待命信息与活跃性的协同作用\n- **逆序扫描原理**：因为“未来是否还会被读取”取决于后面的指令，所以编译器必须从基本块末尾向开头**逆序扫描**，把基本块出口的全局活跃变量信息向块内回传。\n- **协同机制**：某条指令执行后，如果一个变量既处于“非活跃（Dead）”状态且块内无后续待命引用（No Next-Use），就说明存放该变量的数值生命周期已经彻底终结；寄存器分配器（`getreg()`）据此即可**立即免除写回内存操作而直接将其所占寄存器释放或就地覆写给左部目标变量**，极大提升了有限物理寄存器的利用率；反之，若多个变量均活跃，则借助“下一次待命行号距离最远”作为启发式优先淘汰依据。',
    keyPoints: [
      '准确概括指令选择、寄存器分配、指令调度三大核心任务',
      '说明“未来被谁用”决定了必须逆序扫描基本块以推算活跃性与待命行号',
      '阐述无后续待命且非活跃变量的寄存器可免写回并立刻原地复用的核心收益',
    ],
  },
  {
    id: 'comp-12-q06',
    course: 'compiler',
    chapterSlug: '12-codegen',
    chapterTitle: CHAPTER_TITLES['12-codegen'],
    source: '讲义思考题',
    category: 'RVALUE/AVALUE 与 getreg 策略',
    kind: 'open',
    question:
      '在基本块局部寄存器分配中，【寄存器描述表（RVALUE）】与【地址描述表（AVALUE）】各自记录什么映射信息？当为三地址指令 `x = y op z` 调用 `getreg()` 寻找存放结果 `x` 的寄存器时，编译器应遵循怎样的分配优先级和溢出淘汰策略？',
    relatedKnowledge: [
      {
        title: '双表协同与 getreg() 启发式规则',
        summary:
          '`RVALUE` 回答“物理寄存器里装着谁”，`AVALUE` 回答“变量去哪儿找”；二者同步更新使目标代码生成器避免冗余加载与无意义保存。',
        linkLabel: '复习第 12 章',
        linkHref: '/compiler/12-codegen/',
      },
    ],
    thinkingGuide: [
      '准确定义 `RVALUE[R]`（以物理寄存器为键）和 `AVALUE[v]`（以程序变量为键）所存储的集合。',
      '按 1（复用死左操作数寄存器）-> 2（分配空闲寄存器）-> 3（存在内存副本可免 Store 直接替换 / 选择最晚被使用变量做 Spill 写回）的顺序梳理 `getreg()` 逻辑。',
    ],
    referenceAnswer:
      '### 1. 双描述表的核心职责\n- **`RVALUE[R]`（寄存器描述表）**：以物理寄存器 `R` 为索引，记录当前该寄存器中保存着哪些程序变量的值（由于复写指令的存在，一个寄存器可同时代表多个等价变量）；\n- **`AVALUE[v]`（地址描述表）**：以程序变量 `v` 为索引，记录当前能从哪些位置找到变量 `v` 的最新有效值（可以是某个或某几个寄存器，也可以包含其自身的内存栈地址）。\n\n### 2. `getreg()` 的分配优先级与溢出淘汰策略\n针对待生成指令 `x = y op z`，`getreg()` 按以下优先级为结果 `x` 挑选物理寄存器 `L`：\n1. **优先级一（就地复用）**：若 `y` 当前已位于某物理寄存器 $R_y$ 中，且 $R_y$ 中仅存有 `y`（或其余等价变量也不再需要），同时 `y` 在本指令之后不再活跃且无后续待命引用（或 `y` 就是 `x` 本身），则**直接返回 $R_y$**，原地计算并覆写结果；\n2. **优先级二（挑选空闲）**：否则，若当前存在未被任何变量占用的空闲物理寄存器，**直接分配一个空闲寄存器**；\n3. **优先级三（淘汰与启发式溢出 Spill）**：若所有寄存器均已占满，则从已有寄存器中挑选牺牲品 $R$：\n   - 优先选择其内部保存的所有变量在 `AVALUE` 中**均已存在有效内存副本**或**后续均不再活跃**的寄存器（可直接覆盖而无需发射 `ST` 指令）；\n   - 若找不到此类零代价寄存器，则依据**最远待命原则**（挑选未来最晚才被使用、或者静态权重最小的变量所在寄存器），将其仍存活的变数通过 `ST` 指令写回内存并更新双表，随后腾出该寄存器分配给 `x`（若 `x` 本身无后续寄存器需求，在特殊体系结构下也可直接写回内存）。',
    keyPoints: [
      '准确阐述 RVALUE（寄存器 -> 变量集）与 AVALUE（变量 -> 寄存器/内存位置集）的映射关系',
      '按“就地复用死操作数 -> 选取空闲寄存器 -> 零代价替换/最远待命溢出 Spill”列出完整分配优先级',
      '说明溢出前须检查内存副本与活跃性以决定是否需要生成 ST 写回指令',
    ],
  },
];
