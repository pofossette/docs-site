import type { ChapterMeta, QuizQuestion } from '../types/quiz';

export const COMPILER_PART1_CHAPTER_META: ChapterMeta[] = [
  { slug: '01-intro', title: '01. 引子与直觉建立' },
  { slug: '02-pipeline', title: '02. 编译器流水线全景' },
  { slug: '03-lexical', title: '03. 词法分析与自动机' },
  { slug: '04-grammar-intro', title: '04. 形式文法与语法树' },
];

const CHAPTER_TITLE_MAP: Record<string, string> = Object.fromEntries(
  COMPILER_PART1_CHAPTER_META.map((item) => [item.slug, item.title])
);

export const compilerQuestionsPart1: QuizQuestion[] = [
  // ============================================================================
  // 第 01 章：01. 引子与直觉建立
  // ============================================================================
  {
    id: 'comp-01-q01',
    course: 'compiler',
    chapterSlug: '01-intro',
    chapterTitle: CHAPTER_TITLE_MAP['01-intro'],
    source: '课程精讲自测',
    category: '核心概念自测',
    kind: 'single',
    question: '关于提前编译（AOT）与即时编译（JIT）的权衡，下列哪一项陈述是真正准确的？',
    options: [
      'JIT 编译器在所有场景下的整体执行性能必然低于 AOT 编译器，因为 JIT 占用了运行时的 CPU 和内存来进行动态编译。',
      '现代 JIT 能够基于运行时实际收集到的类型与分支偏好（Profile）进行激进的推测性内联优化，在某些高度多态的动态代码段上甚至可能超越无特征采样的通用 AOT 编译代码。',
      'AOT 编译产生的二进制文件具有完全的机器架构通用性，在 x86 机器上编译的 ELF 二进制文件无需修改即可在 ARM64 处理器上直接运行。',
      '解释型语言完全不包含任何编译行为，解释器直接把由字符组成的文本文件送入 CPU 的运算器（ALU）进行物理高低电平运算。',
    ],
    answer: 1,
    explanation:
      '选项 B 正确：现代 JIT（如 Java HotSpot C2、V8 TurboFan）能够获取运行时真实的分支概率和类层次数据，进行激进的投机内联（Speculative Inlining）。若猜想成立则消除间接跳转，若猜想失效则通过反优化安全退回。选项 A 忽视了运行时 Profile 带来的超线性收益；选项 C 中 AOT 生成的是物理机器指令，与 CPU 架构强绑定；选项 D 中 CPU 无法直接读懂源码字符，解释器仍需内部解析或解释字节码。',
    relatedKnowledge: [
      {
        title: '编译、解释与 JIT 混合执行机制',
        summary:
          'AOT 编译在运行前完成全部机器码生成，启动快但缺乏运行时行为画像；JIT 在运行时对热点代码动态编译优化，兼顾跨平台字节码分发与峰值吞吐。',
        linkLabel: '复习第 01 讲',
        linkHref: '/compiler/01-intro/',
      },
    ],
  },
  {
    id: 'comp-01-q02',
    course: 'compiler',
    chapterSlug: '01-intro',
    chapterTitle: CHAPTER_TITLE_MAP['01-intro'],
    source: '课件随堂测试',
    category: '编译与解释的本质区别',
    kind: 'single',
    question:
      '某语言翻译场景示意图如下：译者先通读整本英文说明书，将其完整翻译并装订成一本独立的中文书，然后再将这本完整的中文书交给读者从头阅读与照做。\n\n这种工作模式对应计算机语言处理中的（ ）。',
    options: ['编译', '解释'],
    answer: 0,
    explanation:
      '选项 A（编译）正确：编译程序的工作方式是先把整段源程序完整翻译成等价的目标代码（例如独立的可执行机器码文件），再脱离编译器直接运行目标程序；这与“先成书、后阅读”的两阶段分离模式完全一致。',
    relatedKnowledge: [
      {
        title: '编译 vs 解释执行模型',
        summary:
          '编译输出独立的目标程序后再执行，运行速度高；解释边翻译边执行，不产生独立的机器码目标文件。',
        linkLabel: '查看第 01 讲',
        linkHref: '/compiler/01-intro/',
      },
    ],
  },
  {
    id: 'comp-01-q03',
    course: 'compiler',
    chapterSlug: '01-intro',
    chapterTitle: CHAPTER_TITLE_MAP['01-intro'],
    source: '课件随堂测试',
    category: '编译与解释的本质区别',
    kind: 'single',
    question:
      '某语言翻译场景示意图如下：演讲者用英文口头逐句发言，同声口译员一边聆听一边逐句即时口译成中文转述给听众，听众当场听懂并反应，全程不事先形成完整的书面中文译稿。\n\n这种工作模式对应计算机语言处理中的（ ）。',
    options: ['编译', '解释'],
    answer: 1,
    explanation:
      '选项 B（解释）正确：解释程序按照源程序的控制流动态读取语句，逐句翻译并立即执行对应动作，不保留独立的完整目标代码产物，正对应“边听边逐句口译执行”的模式。',
    relatedKnowledge: [
      {
        title: '编译 vs 解释执行模型',
        summary:
          '解释执行将“翻译”与“运行”交织在同一运行周期内，交互性强、便于跨平台与调试，但重复执行循环体时存在反复解析的额外开销。',
        linkLabel: '查看第 01 讲',
        linkHref: '/compiler/01-intro/',
      },
    ],
  },
  {
    id: 'comp-01-q04',
    course: 'compiler',
    chapterSlug: '01-intro',
    chapterTitle: CHAPTER_TITLE_MAP['01-intro'],
    source: '课件随堂测试',
    category: '语言翻译技术的应用场景',
    kind: 'open',
    question:
      '除了高级程序设计语言编译器之外，语言翻译与形式变换技术还在哪些计算机技术领域中有着广泛应用？请至少列举 3 类典型系统，并说明各自“输入语言 -> 解析/变换 -> 执行目标”的对应机制。',
    relatedKnowledge: [
      {
        title: '编译技术的泛化应用',
        summary:
          '凡是将符合特定语法规则的文本或命令流解析为结构化表示并转化为目标执行动作的系统，均本质上使用了词法分析、语法分析与语义变换技术。',
        linkLabel: '复习第 01 讲',
        linkHref: '/compiler/01-intro/',
      },
      {
        title: '核心概念速查',
        summary:
          '涵盖翻译器（Translator）、编译器（Compiler）、解释器（Interpreter）及特定领域语言（DSL）处理流程的对比梳理。',
        linkLabel: '查看概念汇总',
        linkHref: '/compiler/review/02-concepts/',
      },
    ],
    thinkingGuide: [
      '第一步：从计算机系统常见“命令/查询/协议”三层切入，不要局限于 C/Java 编译器本身。',
      '第二步：针对每一类举例，明确写出“用户输入的文本长什么样”、“系统内部怎么拆解与变换”、“最终驱动什么动作”。',
      '第三步：补充典型实例（如 Shell 命令 `ls -l`、SQL 查询 `SELECT * FROM student`、HTTP 请求 `GET /index.html`），让答案具备工程说服力。',
    ],
    referenceAnswer:
      '语言翻译与变换技术广泛渗透在操作系统、数据库与网络通信等核心基础设施中，典型应用包括：\n\n' +
      '1. **操作系统：Shell 命令解释器**（如 Bash / Zsh）\n' +
      '   - **处理机制**：对用户输入的命令行字符串执行词法切分、语法解析与变量/通配符展开，进而直接调度系统调用执行进程。\n' +
      '   - **实例**：输入 `ls -l` 时，Shell 需要识别命令名 `ls` 与参数选项 `-l`，查找对应可执行文件并传递参数启动执行。\n\n' +
      '2. **数据库系统：查询语言处理器**（如 SQL、XQuery）\n' +
      '   - **处理机制**：将声明式查询语句解析为抽象语法树与关系代数表达式，再经过查询重写与代价优化转换为数据库引擎可执行的物理查询执行计划。\n' +
      '   - **实例**：输入 `SELECT * FROM student` 时，数据库首先检查表名与列名合法性，随后变换为索引扫描或全表扫描算子序列执行。\n\n' +
      '3. **网络通信与分布式系统：协议报文解析器**（如 HTTP、SOAP）\n' +
      '   - **处理机制**：依据 RFC/Schema 规定的严格语法格式对字节或文本消息进行扫描解析，提取请求方法、路径、首部字段与载荷数据，变换为内部请求结构体。\n' +
      '   - **实例**：服务器收到 `GET /api/items HTTP/1.1` 时，按行界符和分隔符精确切分请求行与请求头，触发路由与业务逻辑。\n\n' +
      '4. **其他常见拓展场景**：文档排版系统（LaTeX、Markdown 转 HTML/PDF）、硬件描述语言综合（Verilog 转门级网表）与正则表达式引擎等。',
    keyPoints: [
      '操作系统 Shell 命令解释器（命令与参数解析并解释执行，如 `ls -l`）',
      '数据库查询语言如 SQL / XQuery（语法解析并优化转换为物理执行计划）',
      '网络协议如 HTTP / SOAP（依协议文法解析消息并提取请求、首部与数据）',
    ],
  },
  {
    id: 'comp-01-q05',
    course: 'compiler',
    chapterSlug: '01-intro',
    chapterTitle: CHAPTER_TITLE_MAP['01-intro'],
    source: '课件随堂测试',
    category: '目标代码形态',
    kind: 'single',
    question: '在编译器或汇编系统输出的目标代码形态中，无需再经过汇编或链接重定位即可直接加载运行的目标代码是（ ）。',
    options: ['汇编指令代码', '可重新定位指令代码', '绝对指令代码'],
    answer: 2,
    explanation:
      '选项 C 正确：绝对指令代码（Absolute Machine Code）中的所有指令操作码和内存地址都已固化为物理/绝对地址，可直接装入内存特定位置运行。选项 A（汇编指令代码）仍为助记符文本，需经汇编器翻译；选项 B（可重新定位指令代码）保留了未决外部符号和相对偏移，必须经链接器重定位合并后方可运行。',
    relatedKnowledge: [
      {
        title: '从源码到可执行程序的工具链',
        summary:
          '预处理器 -> 编译器 -> 汇编器（产可重定位目标文件 `.o`）-> 链接器（解析外部引用并重定位为可执行文件）-> 加载器。',
        linkLabel: '查看第 01 讲',
        linkHref: '/compiler/01-intro/',
      },
    ],
  },
  {
    id: 'comp-01-q06',
    course: 'compiler',
    chapterSlug: '01-intro',
    chapterTitle: CHAPTER_TITLE_MAP['01-intro'],
    source: '课件随堂测试',
    category: '语法与语义的界定',
    kind: 'single',
    question: '下面关于高级程序设计语言的规定中，属于“语义（Semantics）”定义的是（ ）。',
    options: [
      '表达式中圆括号必须配对出现',
      '类的声明必须以关键字 class 开头',
      '关于函数调用时参数传递方法的描述',
      '函数体必须用 return 语句结尾',
    ],
    answer: 2,
    explanation:
      '选项 C 正确：参数传递方式（如按值传递、按引用传递）直接规定了函数调用时实参与形参之间的数据流动以及函数内部修改是否影响外部状态，属于决定程序“运行含义”的语义定义。选项 A、B、D 均是对源代码合法字符和书写格式的约束，属于语法（Syntax）定义范畴。',
    relatedKnowledge: [
      {
        title: '语言的语法、语义与语用',
        summary:
          '语法决定程序“写得像不像合法句子”；语义赋予合法结构确定的静态约束与运行时计算含义；语用关注语言在工程实践与开发者交互中的有效运用。',
        linkLabel: '查看第 01 讲',
        linkHref: '/compiler/01-intro/',
      },
    ],
  },
  {
    id: 'comp-01-q07',
    course: 'compiler',
    chapterSlug: '01-intro',
    chapterTitle: CHAPTER_TITLE_MAP['01-intro'],
    source: '课件随堂测试',
    category: '静态作用域与名字可见性',
    kind: 'single',
    question:
      '阅读下面这段采用经典静态作用域（词法作用域）规则的 Pascal 程序，在过程 `P2` 的代码体中能够直接调用过程 `P1` 吗？',
    codeBlock: {
      lang: 'pascal',
      code: `program main;
var A, B: real;

  procedure P1;
  var B: boolean;
  begin
  end;

  procedure P2;
  var A: integer;
  begin
  end;

begin
end.`,
    },
    options: ['可以', '不可以', '说不清（取决于运行时谁先被调用）'],
    answer: 0,
    explanation:
      '选项 A（可以）正确：在 Pascal 静态作用域规则下，过程 `P1` 与 `P2` 均声明在主程序 `main` 的同一外层作用域内，且 `P1` 的声明位置位于 `P2` 之前。按照编译期名字查找规则，`P2` 内部可见外层 `main` 中已声明的名字 `P1`，因此可以直接调用 `P1`（反之若在 `P1` 中直接调用尚未声明的 `P2`，在未写 `forward` 前向声明的情况下则不合法）。',
    relatedKnowledge: [
      {
        title: '静态作用域与符号表层次查找',
        summary:
          '静态作用域由程序的嵌套书写结构在编译期静态决定；内层过程可以访问外层在先声明的同级或上层过程及变量，而局部同名声明会遮蔽（Shadow）外层同名变量。',
        linkLabel: '查看概念汇总',
        linkHref: '/compiler/review/02-concepts/',
      },
    ],
  },
  {
    id: 'comp-01-q08',
    course: 'compiler',
    chapterSlug: '01-intro',
    chapterTitle: CHAPTER_TITLE_MAP['01-intro'],
    source: '课件随堂测试',
    category: '标识符与名字',
    kind: 'single',
    question: '在编译原理中，关于“标识符（Identifier）”与“名字（Name）”的区别，下面说法正确的是（ ）。',
    options: [
      '标识符是语义概念，名字是语法概念',
      '标识符是语法概念，名字是语义概念',
    ],
    answer: 1,
    explanation:
      '选项 B 正确：标识符（Identifier）是纯语法/词法层面的概念，只是一串符合拼写规范（如字母开头、后接字母或数字）的字符序列，本身不关心所指代的实体；名字（Name）则是语义概念，指标识符在具体作用域中绑定了程序实体（变量、函数、类型等）及其属性后的语义指代。',
  },
  {
    id: 'comp-01-q09',
    course: 'compiler',
    chapterSlug: '01-intro',
    chapterTitle: CHAPTER_TITLE_MAP['01-intro'],
    source: '课件随堂测试',
    category: '名字绑定时机',
    kind: 'single',
    question: '关于高级语言中的“名字绑定（Binding）”，下列说法错误的是（ ）。',
    options: [
      '名字的绑定是指将标识符与所代表的程序数据或代码进行关联',
      '名字的绑定总是发生在编译过程中',
      '名字的绑定可以发生在运行过程中',
    ],
    answer: 1,
    explanation:
      '选项 B 陈述错误（本题选 B）：名字绑定按照绑定时机可分为静态绑定与动态绑定。静态绑定通常在编译期或链接加载期完成，而动态绑定（如面向对象虚函数分派、动态类型语言的变量绑定、局部变量在运行栈帧上的物理地址分配）则发生在程序运行过程中，并非所有绑定都发生在编译阶段。',
  },
  {
    id: 'comp-01-q10',
    course: 'compiler',
    chapterSlug: '01-intro',
    chapterTitle: CHAPTER_TITLE_MAP['01-intro'],
    source: '课件随堂测试',
    category: '静态绑定与动态绑定',
    kind: 'open',
    question:
      '请对比解释什么是名字的“静态绑定（Static Binding）”与“动态绑定（Dynamic Binding）”，说明二者的绑定时机差异，并分别列举至少 2 个具体的语言特性实例。',
    relatedKnowledge: [
      {
        title: '绑定（Binding）与语言设计权衡',
        summary:
          '绑定越早（静态），编译器能做的静态类型检查和激进优化越多，运行效率越高；绑定越晚（动态），语言的抽象与多态表达能力越灵活。',
        linkLabel: '复习第 01 讲',
        linkHref: '/compiler/01-intro/',
      },
      {
        title: '高频易错概念对比',
        summary:
          '重点区分标识符 vs 名字、静态绑定 vs 动态绑定、左值 vs 右值及静态作用域 vs 动态作用域。',
        linkLabel: '查看易错坑总结',
        linkHref: '/compiler/review/04-pitfalls/',
      },
    ],
    thinkingGuide: [
      '第一步：明确“绑定”的定义——建立程序实体与属性（类型、地址、目标代码）之间关联的时刻。',
      '第二步：用时间轴切分两类绑定：编译/链接期确定且运行期不变为静态绑定；运行期间确定或可变为动态绑定。',
      '第三步：分别举出典型实例——静态绑定侧重变量类型声明、普通函数调用与类型定义；动态绑定侧重虚函数多态、动态类型赋值与栈帧局部存储地址。',
    ],
    referenceAnswer:
      '### 1. 核心定义与时机差异\n' +
      '- **静态绑定（Static Binding）**：发生在程序**运行之前**（通常在编译期或链接加载期），一旦建立在程序整个运行期间不再改变。它使编译器得以执行严格的类型检查并生成直接寻址或直接跳转指令。\n' +
      '- **动态绑定（Dynamic Binding）**：发生在程序**运行过程中**，且在执行的不同时刻或不同调用上下文中可能发生变化，从而赋予语言极高的灵活性与可扩展性。\n\n' +
      '### 2. 典型实例对比\n' +
      '- **静态绑定实例**：\n' +
      '  1. C/C++/Java 中的**变量声明与类型绑定**（如 `int count;` 在编译期即确定类型）；\n' +
      '  2. **普通函数/静态方法调用绑定与函数重载解析**（编译期根据函数签名唯一确定调用目标）；\n' +
      '  3. **常量定义与结构体/类类型定义**（成员偏移量与内存布局在编译期固定）；\n' +
      '  4. 全局/静态变量的虚拟内存偏移绑定。\n' +
      '- **动态绑定实例**：\n' +
      '  1. 面向对象语言中的**多态与虚函数分派**（如 C++ `virtual` 方法或 Java 实例方法重写，需在运行时根据对象的实际动态类型查虚方法表 vtable 决定调用版本）；\n' +
      '  2. Python、JavaScript 等**动态类型语言中的变量类型绑定**（变量 `x` 先绑定整数后可再绑定字符串）；\n' +
      '  3. **递归/局部变量的实际运行地址绑定**（每次进入函数时才在运行时栈帧上确定具体内存地址）。',
    keyPoints: [
      '静态绑定发生在运行前（编译/加载期）且运行期不变；动态绑定发生在运行时且可变化',
      '静态绑定实例：变量声明、普通函数定义与重载、类型定义',
      '动态绑定实例：面向对象多态与虚函数、动态类型变量、局部变量栈地址',
    ],
  },
  {
    id: 'comp-01-q11',
    course: 'compiler',
    chapterSlug: '01-intro',
    chapterTitle: CHAPTER_TITLE_MAP['01-intro'],
    source: '课件随堂测试',
    category: '左值与右值',
    kind: 'single',
    question: '在 C 语言中，下列选项只具有右值（rvalue）、不具有左值（lvalue）的是（ ）。',
    options: [
      '普通变量 `a`',
      '数组下标变量 `arr[i]`',
      '表达式 `a + 5`',
      '指针变量 `p`',
      '解引用表达式 `*p`（`p` 为合法指针变量）',
    ],
    answer: 2,
    explanation:
      '选项 C 正确：`a + 5` 是算术求值产生的临时右值，通常保存在 CPU 寄存器或匿名临时空间中，不对应持久的可定位存储单元，因此不能置于赋值号左侧（`a + 5 = 10` 非法）也不能取地址。选项 A、B、D、E 均指向具体的内存对象：其中 `*p` 放在等号右侧时读取 `p` 所指内存的内容（右值），放在等号左侧时定位到该内存单元并写入（左值）。',
  },
  {
    id: 'comp-01-q12',
    course: 'compiler',
    chapterSlug: '01-intro',
    chapterTitle: CHAPTER_TITLE_MAP['01-intro'],
    source: '讲义思考题',
    category: '编译 vs 解释与语言处理全貌',
    kind: 'open',
    question:
      '从翻译与执行模型出发，试阐述编译程序（Compiler）与解释程序（Interpreter）在工作方式与性能特征上的本质区别，说明完整编译流程包含的逻辑阶段与贯穿全程的两大支撑模块，并解释现代虚拟执行环境（如字节码 + JIT）如何结合编译与解释的优势。',
    relatedKnowledge: [
      {
        title: '语言处理系统基础架构',
        summary:
          '编译先生成目标代码再执行，解释逐句读取立即求值；完整编译流程横跨词法、语法、语义、中间代码、优化与目标代码生成，伴随符号表与出错处理。',
        linkLabel: '复习第 01 讲',
        linkHref: '/compiler/01-intro/',
      },
      {
        title: '编译器六大核心阶段总览',
        summary:
          '理解各阶段职责边界有助于看清为什么解释器通常只走到 AST 或字节码阶段便直接解释执行。',
        linkLabel: '查看第 02 讲',
        linkHref: '/compiler/02-pipeline/',
      },
    ],
    thinkingGuide: [
      '第一步：对比二者核心边界——是否生成独立于翻译器的目标代码文件、运行期编译器是否还在场。',
      '第二步：梳理标准编译过程的分析-综合阶段序列，并强调贯穿始终的“符号表管理”与“出错处理”。',
      '第三步：结合混合模式（AOT 编译为中间字节码 -> 解释器快速启动 -> JIT 针对热点编译优化为原生机器码）收束工程权衡。',
    ],
    referenceAnswer:
      '### 1. 编译程序与解释程序的本质区别\n' +
      '- **编译程序**：在程序运行之前，将高级语言源程序作为一个整体一次性翻译成等价的低级目标代码（机器代码或汇编代码），运行阶段仅执行目标代码，编译程序不再参与运行。**特点**：运行效率高、无需在用户端携带源码，但目标码绑定特定平台且调试周期略长。\n' +
      '- **解释程序**：作为运行时执行引擎，读取源程序（或字节码）按动态控制流逐条分析翻译并立即执行对应语义操作，不产生独立的机器码目标文件。**特点**：启动迅速、调试与跨平台移植极强，但每次执行（尤其是循环体）都需付出动态分派与解码开销。\n\n' +
      '### 2. 编译全过程的六大翻译阶段与两大贯穿模块\n' +
      '一个完整的现代编译流程包含六个核心翻译阶段与两大全程支撑模块：\n' +
      '1. **词法分析** -> 2. **语法分析** -> 3. **语义分析与类型检查** -> 4. **中间代码生成** -> 5. **代码优化** -> 6. **目标代码生成**；\n' +
      '7. **符号表管理**（贯穿前中后端，记录标识符的作用域、类型、存储偏移等属性）与 **8. 出错处理**（在词法、语法、语义各阶段发现、定位并恢复错误）。\n' +
      '（传统纯解释器往往只需执行前三个分析阶段构造 AST 或线性字节码后便由虚拟机循环解释执行，跳过繁重的全局优化与物理代码生成。）\n\n' +
      '### 3. 混合模式的协同（字节码 + JIT）\n' +
      '如 Java JVM / V8 等系统先用前端编译器把源码**编译**为平台无关字节码以实现“一次编译、到处运行”，运行时先用**解释器**保证毫秒级冷启动，同时采集执行热点（Profile），再启动 **JIT 编译器**将热点方法动态优化编译为原生机器码，兼顾了移植性、启动速度与峰值性能。',
    keyPoints: [
      '编译整体翻译生成目标程序再执行；解释逐句翻译并立即执行，不保留独立目标码',
      '清晰列出词法、语法、语义、中间代码生成、代码优化、目标代码生成六阶段及符号表、出错处理两大贯穿模块',
      '阐明字节码分发 + 解释启动 + 热点 JIT 编译的现代融合架构优势',
    ],
  },
  {
    id: 'comp-01-q13',
    course: 'compiler',
    chapterSlug: '01-intro',
    chapterTitle: CHAPTER_TITLE_MAP['01-intro'],
    source: '讲义思考题',
    category: '语言形式要素与存储布局',
    kind: 'open',
    question:
      '在高级程序设计语言的规范设计与底层编译实现之间：(1) 语言形式定义的“语法（Syntax）、语义（Semantics）、语用（Pragmatics）”三要素分别界定了什么边界？(2) 编译器在语义分析与目标存储分配时，为什么必须精确掌握基本类型与构造类型（数组、结构体、指针）的字节大小、取值范围和内存对齐（Alignment）规则？',
    relatedKnowledge: [
      {
        title: '语言抽象与机器映射',
        summary:
          '高级语言通过语法与语义向程序员屏蔽硬件细节，而编译器必须将抽象数据类型重新映射为字节偏移、对齐约束与寻址指令。',
        linkLabel: '复习第 01 讲',
        linkHref: '/compiler/01-intro/',
      },
      {
        title: '快速知识总览',
        summary:
          '回顾编译前端如何利用类型宽度（Width）和对齐边界计算数组下标与结构体成员偏移。',
        linkLabel: '查看速览总结',
        linkHref: '/compiler/review/01-quick-summary/',
      },
    ],
    thinkingGuide: [
      '第一步：明确语法管形式规则、语义管合法约束与计算含义、语用管人在特定上下文中的工程使用。',
      '第二步：从“类型宽度计算偏移”和“硬件访存效率/硬件异常”两个维度解释为什么编译器不能忽视对齐与大小。',
    ],
    referenceAnswer:
      '### (1) 语言形式定义三要素的边界\n' +
      '- **语法（Syntax）**：规定组成合法程序的所有书写形式与符号结构规则（如关键字拼写、表达式括号配对、语句以分号结尾），通常由正则表达式和上下文无关文法精确形式化，决定程序“形式上是否合法”。\n' +
      '- **语义（Semantics）**：赋予合法语法结构确定的含义与上下文约束，包括**静态语义**（如变量必须先声明后使用、赋值左右类型兼容）和**动态语义**（如参数传值/传址、运算符执行行为与副作用）。\n' +
      '- **语用（Pragmatics）**：描述语言使用者在特定环境与工程背景下对语言特征的实际运用意图、编程惯用法与可读/可维护性约束。\n\n' +
      '### (2) 数据类型与存储布局对编译器的必要性\n' +
      '1. **确定数据表达精度与合法性检查**：基本类型（整型、浮点、字符、布尔）的位宽与有/无符号定义决定了常量溢出边界和类型提升/隐式转换规则。\n' +
      '2. **计算构造类型的寻址偏移**：\n' +
      '   - **数组**：需依据元素宽度 $w$ 和行/列主序生成基址加变址计算公式（如一维地址 $\\text{base} + i \\times w$）；\n' +
      '   - **结构体（记录）**：需按成员各自对齐要求计算成员偏移并插入填充字节（Padding）；\n' +
      '   - **指针**：其所指对象类型的大小直接决定指针算术（如 `p + 1` 步进多少字节）与解引用加载指令宽度（如 1B/4B/8B）。\n' +
      '3. **满足目标硬件内存对齐要求**：许多体系结构（如 RISC-V、ARM）要求 $k$ 字节数据存放在 $k$ 的整数倍地址上，否则会引发总线异常或性能显著下降，因此编译器必须在分配栈帧与结构体布局时严格执行对齐约束。',
    keyPoints: [
      '准确区分语法（结构形式）、语义（静/动态含义与类型规则）、语用（工程使用环境）',
      '说明基本类型位宽与取值范围影响类型转换与指令选择',
      '阐明数组寻址步长、指针算术步进与结构体字节对齐/填充的计算依赖',
    ],
  },
  {
    id: 'comp-01-q14',
    course: 'compiler',
    chapterSlug: '01-intro',
    chapterTitle: CHAPTER_TITLE_MAP['01-intro'],
    source: '讲义思考题',
    category: '控制流结构与二义消除',
    kind: 'open',
    question:
      '高级程序设计语言通常提供顺序、条件选择（`if-else`、`switch`）和循环（`while`、`for`）等结构化控制流。(1) 当嵌套条件语句出现“悬挂 else（Dangling Else）”歧义时，编译器如何通过文法改写或消歧约定确定其唯一归属？(2) 在翻译阶段，编译器一般采用什么基本策略将结构化控制流映射为底层扁平的条件/无条件跳转指令？',
    relatedKnowledge: [
      {
        title: '控制流结构与悬挂 else 消歧',
        summary:
          '结构化控制流保障单入口单出口特性；面对 `if E1 then if E2 then S1 else S2`，所有现代主流语言均按“最近未匹配 if 优先”绑定。',
        linkLabel: '复习第 01 讲',
        linkHref: '/compiler/01-intro/',
      },
      {
        title: '文法二义性与语法树控制',
        summary:
          '可通过区分“已匹配语句（Matched）”与“开放语句（Open）”的无二义文法改写，或在移进-归约分析中设置“移进优先于归约”消除悬挂 else 冲突。',
        linkLabel: '复习第 04 讲',
        linkHref: '/compiler/04-grammar-intro/',
      },
    ],
    thinkingGuide: [
      '第一步：写出经典的悬挂 else 场景 `if E1 then if E2 then S1 else S2`，指出两种可能归属与语言标准约定的“就近匹配”原则。',
      '第二步：给出消除二义性的两种工业手法（无二义文法拆分或分析器冲突消解约定）。',
      '第三步：简述控制流下沉翻译策略——使用标号（Label）、条件分支、无条件跳转及布尔表达式短路求值/拉链回填（Backpatching）。',
    ],
    referenceAnswer:
      '### (1) 悬挂 else（Dangling Else）的归属约定与消除策略\n' +
      '面对形如 `if E1 then if E2 then S1 else S2` 的嵌套结构，`else S2` 在自由文法下既可能与外层 `if` 匹配，也可能与内层 `if` 匹配。\n' +
      '- **语言语义约定（就近匹配规则）**：每个 `else` 总是与离它**最近且尚未配对的 `if`** 绑定（即绑定内层 `if E2`）。\n' +
      '- **编译器实现消除手段**：\n' +
      '  1. **文法改写**：将语句划分为“完全匹配语句（`matched_stmt`，所有内部 `if` 均有 `else`）”和“开放语句（`open_stmt`）”，禁止在 `then` 分支与 `else` 之间出现悬空的 `open_stmt`，从而彻底消除文法二义性；\n' +
      '  2. **分析冲突默认策略**：在 LR 分析器中面临移进 `else` 还是归约内层无 `else` 的 `if` 时，选择**移进优先于归约**，直接等价实现就近匹配。\n\n' +
      '### (2) 结构化控制流的底层跳转翻译策略\n' +
      '底层机器指令与三地址 IR 不存在高层的块嵌套结构，编译器采用**标号（Label）+ 条件跳转 + 无条件跳转**进行扁平化降维：\n' +
      '1. **顺序结构**：按源码顺序依次拼接指令流，构成基本块内部线性序列；\n' +
      '2. **条件选择（`if-else` / `switch`）**：对条件表达式执行真/假出口跳转（常用布尔短路求值：真跳入 `L_true`，假跳入 `L_false`），并在 `then` 末尾插入无条件跳转 `goto L_next` 跳过 `else` 块；对于密集 `switch`，编译器还会生成跳转表（Jump Table）或二分查找树；\n' +
      '3. **循环结构（`while` / `for`）**：构造循环头标号 `L_test` 与循环体标号 `L_body`、退出标号 `L_exit`，测试失败跳出 `L_exit`，循环体末尾通过 `goto L_test` 形成回边；工程上常在单遍翻译中采用**拉链-回填（Backpatching）**技术解决向前跳转目标标号未知的问题。',
    keyPoints: [
      '悬挂 else 按“就近绑定未配对 if”原则解析，可通过区分 matched/open 文法或移进优先策略消除',
      '结构化控制流依靠基本块、条件跳转、无条件跳转（回边）及标号回填下沉为线性指令',
    ],
  },

  // ============================================================================
  // 第 02 章：02. 编译器流水线全景
  // ============================================================================
  {
    id: 'comp-02-q01',
    course: 'compiler',
    chapterSlug: '02-pipeline',
    chapterTitle: CHAPTER_TITLE_MAP['02-pipeline'],
    source: '课程精讲自测',
    category: '工序设计与 IR 自测',
    kind: 'single',
    question: '关于现代编译器流水线与中间代码（IR）的设计，下列说法中最为准确的是？',
    options: [
      '中间代码（IR）必须设计得尽可能贴近特定硬件架构（如包含 x86 的具体物理寄存器名称），否则无法在后端生成高效机器码。',
      '将编译器严格划分为前端（Front-End）与后端（Back-End），并通过统一 IR 解耦，使得支持 $M$ 种源语言与 $N$ 款目标芯片的系统工程开发量从 $M \\times N$ 下降到 $M + N$。',
      '语法分析器（Parser）在生成语法树的同时，能够自动判定变量是否在内存中发生数组越界访问或空指针解引用等运行时错误。',
      '代码优化阶段只能在目标汇编指令生成之后进行，因为中间代码没有物理寄存器概念，无法进行任何有效的优化。',
    ],
    answer: 1,
    explanation:
      '选项 B 正确：这正是现代通用编译器基础设施（如 LLVM 与 GCC）统一工业界的核心架构设计思想。选项 A 错误，IR 必须保持平台无关才能跨芯片复用；选项 C 错误，数组越界或空指针解引用属于动态运行时行为或高阶静态语义分析范畴，纯语法分析只负责句法结构；选项 D 错误，大部分高阶优化（常量传播、公共子表达式消除、死代码消除、循环展开）都是在机器无关的 IR 层面完成的。',
    relatedKnowledge: [
      {
        title: '编译器前后端分离与 IR 解耦',
        summary:
          '统一中间表示（如 LLVM IR / 三地址码）是连接多前端与多后端的枢纽，大幅降低多语言多平台生态的维护复杂度。',
        linkLabel: '复习第 02 讲',
        linkHref: '/compiler/02-pipeline/',
      },
    ],
  },
  {
    id: 'comp-02-q02',
    course: 'compiler',
    chapterSlug: '02-pipeline',
    chapterTitle: CHAPTER_TITLE_MAP['02-pipeline'],
    source: '课件随堂测试',
    category: '前端与后端架构划分',
    kind: 'open',
    question:
      '请准确指出编译过程的五个核心翻译阶段（词法分析、语法分析、中间代码生成、代码优化、目标代码生成）与编译程序架构（编译前端 vs 编译后端）之间的对应关系，并阐述以中间代码（IR）为分界线的工程意义。',
    relatedKnowledge: [
      {
        title: '前端与后端职责划分',
        summary:
          '编译前端依赖源语言而独立于目标机器；编译后端依赖目标机器而独立于源语言。',
        linkLabel: '复习第 02 讲',
        linkHref: '/compiler/02-pipeline/',
      },
      {
        title: '编译流程图速览',
        summary:
          '查看从源程序字符流到目标机器代码的完整流程框图与阶段输入输出流向。',
        linkLabel: '查看流程图集',
        linkHref: '/compiler/review/03-flowcharts/',
      },
    ],
    thinkingGuide: [
      '第一步：明确“哪些阶段归属前端、哪些阶段归属后端”（需交代语义分析/中间代码生成的位置以及优化的两面性）。',
      '第二步：用“依赖源语言 vs 依赖目标机”解释这种划分的物理原因。',
      '第三步：点明统一 IR 带来的复用价值（$M \\times N \\to M + N$）。',
    ],
    referenceAnswer:
      '### 1. 编译阶段与前后端架构对应关系\n' +
      '| 编译逻辑阶段 | 所属程序架构 | 依赖特征 |\n' +
      '| :--- | :--- | :--- |\n' +
      '| **词法分析** | **编译前端（Front-End）** | 仅依赖源语言词法规则，与目标机器无关 |\n' +
      '| **语法分析**（及语义分析） | **编译前端（Front-End）** | 仅依赖源语言文法与类型规则，与目标机器无关 |\n' +
      '| **中间代码生成** | **编译前端（Front-End）**（衔接枢纽） | 将源语言语义降维为统一的平台无关 IR |\n' +
      '| **代码优化** | **中端 / 编译后端（Back-End）** | 机器无关优化在中端 IR 上完成，机器相关优化归入后端 |\n' +
      '| **目标代码生成** | **编译后端（Back-End）** | 强依赖目标机器指令集、寄存器与寻址模式，与源语言无关 |\n\n' +
      '（注：在经典两段式划分中，词法分析、语法分析、中间代码生成共同构成**编译前端**；代码优化与目标代码生成共同构成**编译后端**。）\n\n' +
      '### 2. 前后端解耦的工程意义\n' +
      '- **支持多语言与多硬件的线性扩展**：若有 $M$ 种高级源语言与 $N$ 种目标处理器架构，采用统一 IR 解耦后只需编写 $M$ 个前端和 $N$ 个后端，总工程量从 $M \\times N$ 降至 $M + N$。\n' +
      '- **支持跨平台迁移**：更换新芯片时只需重写/适配后端，前端（如 C++、Rust、Swift）的语法语义分析器可原封不动复用。',
    keyPoints: [
      '明确词法分析、语法分析、中间代码生成属于编译前端（源语言相关）',
      '明确代码优化（含后端优化）与目标代码生成属于编译后端（目标机相关）',
      '阐明通过统一 IR 解耦实现工程开发量由 M×N 降至 M+N 的复用价值',
    ],
  },
  {
    id: 'comp-02-q03',
    course: 'compiler',
    chapterSlug: '02-pipeline',
    chapterTitle: CHAPTER_TITLE_MAP['02-pipeline'],
    source: '讲义思考题',
    category: '阶段与遍的工程权衡',
    kind: 'open',
    question:
      '在编译程序总体设计中：(1) 如何严格区分“阶段（Phase）”与“遍（Pass）”这两个概念？(2) 单遍编译与多遍编译在内存占用、编译速度和代码优化能力上各有何优缺点？(3) 若源语言允许“先引用、后定义”（例如两个函数互相递归调用），单遍编译器会面临什么困难，通常有哪些解决策略？',
    relatedKnowledge: [
      {
        title: '逻辑阶段与物理遍（Pass）',
        summary:
          '阶段是编译任务的功能分解；遍是对源程序或等价中间表示从头到尾的一次完整物理扫描过程。',
        linkLabel: '复习第 02 讲',
        linkHref: '/compiler/02-pipeline/',
      },
      {
        title: '核心概念对比清单',
        summary:
          '厘清前端/后端、阶段/遍、语法制导翻译等高频混淆概念。',
        linkLabel: '查看概念汇总',
        linkHref: '/compiler/review/02-concepts/',
      },
    ],
    thinkingGuide: [
      '第一步：给出 Phase（逻辑概念）与 Pass（物理扫描过程）的严格定义，说明“多阶段可合为一遍，一阶段也可跨多遍”。',
      '第二步：对比单遍（快、省中间内存、仅局部窥孔优化）与多遍（可做全局数据流优化、模块解耦清晰、I/O 与时间开销略大）。',
      '第三步：针对“先用后定义”，从语言约束（前向声明如 `forward`/函数原型）与编译器回填机制（挂起未决引用待后续定义回填）两方面回答。',
    ],
    referenceAnswer:
      '### (1) 阶段（Phase）与遍（Pass）的区别\n' +
      '- **阶段（Phase）**是编译器逻辑功能上的划分，即完成源程序到目标程序转换所需的不同性质的任务（如词法、语法、语义、中间代码、优化、目标代码生成）。\n' +
      '- **遍（Pass）**是编译器物理执行结构上的划分，指在编译过程中对源程序（或其某种中间表示）从头至尾完整扫描一遍，并做相应加工产生新的中间结果的过程。\n' +
      '- **对应关系**：并非一一对应——既可以将前端多个逻辑阶段融合在**同一遍**中交叉执行（如语法制导的一遍式编译器），也可以将复杂阶段（如代码优化）拆分为**多遍**依次执行。\n\n' +
      '### (2) 单遍与多遍的权衡对比\n' +
      '- **单遍编译（Single-Pass）**：源程序只读一次，无需在磁盘或内存中持久化整棵大体积中间表示树，编译极快；但各阶段强耦合、难以实施全局跨基本块优化，且语法分析受限于向前视野。\n' +
      '- **多遍编译（Multi-Pass）**：模块边界清晰、前后可由不同团队维护、能收集全函数乃至全程序视图（如活性分析、循环不变代码外提、图着色寄存器分配）并生成高质量机器码；代价是编译耗时及中间数据存储占用增大。\n\n' +
      '### (3) “先使用、后定义”边界冲突的解决策略\n' +
      '单遍从左到右扫描到调用点时，被调用者（或跳转目标地址）尚未被解析进符号表：\n' +
      '1. **语言设计层面引入前向声明（Forward Declaration）**：要求程序员在调用前先写函数原型或 `forward` 声明（如 C 语言头文件声明、Pascal `forward`），让单遍前端提前登记符号签名；\n' +
      '2. **编译器实现层面采用回填技术（Backpatching / Fixup）**：扫描到未知引用时先在指令或符号表占位并挂入待回填链表，待后续扫描到真实定义时统一回头填入确定偏移或地址。',
    keyPoints: [
      '阶段是逻辑功能划分，遍是对程序/IR 的物理扫描次数，二者不是一一对应关系',
      '单遍速度快但优化受限、耦合度高；多遍支持复杂全局优化且模块化好但开销更大',
      '先用后定义可通过前向声明或指令/符号占位回填技术解决',
    ],
  },
  {
    id: 'comp-02-q04',
    course: 'compiler',
    chapterSlug: '02-pipeline',
    chapterTitle: CHAPTER_TITLE_MAP['02-pipeline'],
    source: '复习精要自测',
    category: '编译六阶段端到端追踪',
    kind: 'open',
    question:
      '假设变量 `position`、`initial`、`rate` 均已声明为浮点数（`float`）。请以赋值语句 `position = initial + rate * 60` 为例，依次追踪它经过词法分析、语法分析、语义分析、中间代码生成、代码优化与目标代码生成这六个阶段后的具体输出形式，并简述符号表在各阶段扮演的角色。',
    relatedKnowledge: [
      {
        title: '经典编译流水线全追踪',
        summary:
          '龙书经典示例 `position = initial + rate * 60` 直观展现了同一条赋值语句如何从字符流一步步演变为 AST、带 `inttofloat` 的三地址码、常量折叠后的精简 IR 乃至汇编机器指令。',
        linkLabel: '复习第 02 讲',
        linkHref: '/compiler/02-pipeline/',
      },
      {
        title: '核心速查与阶段映射',
        summary:
          '查看每个阶段输入输出格式、典型算法与对应错误信息汇总。',
        linkLabel: '查看速览总结',
        linkHref: '/compiler/review/01-quick-summary/',
      },
    ],
    thinkingGuide: [
      '第一步：词法分析输出 Token 流，注意识别出 `id`（挂接符号表索引）、赋值符 `=`、运算符 `+`/`*` 以及整型数字面量 `60`。',
      '第二步：语法分析按 `*` 优先级高于 `+`、赋值最低，构建正确的语法树结构。',
      '第三步：语义分析查符号表发现 `rate` 为 `float` 而 `60` 为 `int`，插入隐式类型转换节点 `inttofloat(60)`。',
      '第四步：中间代码生成拆解出带临时变量 `t1, t2, t3` 的四元式/三地址码序列；代码优化则把 `inttofloat(60)` 直接变为 `60.0` 并合并冗余临时变量；目标代码生成最终分配寄存器并输出浮点乘加汇编指令。',
    ],
    referenceAnswer:
      '以 `position = initial + rate * 60` 为例，六阶段的数据形态演变如下：\n\n' +
      '1. **词法分析（Lexical Analysis）**：过滤空格并识别出单词 Token 序列：\n' +
      '   `<id, 1> <=> <id, 2> <+> <id, 3> <*> <60>`（其中 `1, 2, 3` 分别指向符号表中 `position`、`initial`、`rate` 的表项）。\n' +
      '2. **语法分析（Syntax Analysis）**：依据算符优先级（`*` 高于 `+` 高于 `=`）构造抽象语法树（AST）：\n' +
      '```text\n' +
      '         =\n' +
      '       /   \\\n' +
      '  <id,1>    +\n' +
      '          /   \\\n' +
      '     <id,2>    *\n' +
      '             /   \\\n' +
      '        <id,3>   60\n' +
      '```\n' +
      '3. **语义分析（Semantic Analysis）**：查符号表确认三个变量均为 `float`，而 `60` 为整型常量，为保持浮点运算类型一致，在 AST 的 `60` 节点上方插入隐式类型转换算子 `inttofloat(60)`。\n' +
      '4. **中间代码生成（Intermediate Code Generation）**：将带类型转换的 AST 线性化为三地址码（Three-Address Code）：\n' +
      '```text\n' +
      't1 = inttofloat(60)\n' +
      't2 = id3 * t1\n' +
      't3 = id2 + t2\n' +
      'id1 = t3\n' +
      '```\n' +
      '5. **代码优化（Code Optimization）**：编译期发现 `inttofloat(60)` 为常量运算，直接折叠为浮点常数 `60.0`，并消除多余的中间临时变量传递：\n' +
      '```text\n' +
      't1 = id3 * 60.0\n' +
      'id1 = id2 + t1\n' +
      '```\n' +
      '6. **目标代码生成（Code Generation）**：完成指令选择与寄存器分配（假设使用浮点寄存器 `R1, R2`）：\n' +
      '```asm\n' +
      'LDF  R2, id3\n' +
      'MULF R2, R2, #60.0\n' +
      'LDF  R1, id2\n' +
      'ADDF R1, R1, R2\n' +
      'STF  id1, R1\n' +
      '```\n\n' +
      '**符号表的贯穿协同作用**：词法分析初次登记新出现的标识符；语义分析读取和补充它们的类型属性以决定插入 `inttofloat`；中间代码生成与优化阶段记录临时变量；目标代码生成依据符号表中的内存地址或偏移生成访存操作数。',
    keyPoints: [
      '词法输出 Token 二元式（如 <id, 1>），语法按 * 高于 + 构造抽象语法树',
      '语义分析查表发现 float 与 int 混算，插入 inttofloat(60)',
      'IR 生成四条三地址码，优化阶段做常量折叠成 60.0 并精简为两条',
      '目标代码生成分配寄存器并生成加载-浮点乘-加-回存指令，全程读写符号表',
    ],
  },

  // ============================================================================
  // 第 03 章：03. 词法分析与自动机
  // ============================================================================
  {
    id: 'comp-03-q01',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '课程精讲自测',
    category: '词法状态机自测',
    kind: 'single',
    question: '关于 Thompson 算法、子集构造法与 Hopcroft DFA 最小化算法，下列哪一项叙述是正确的？',
    options: [
      '由 Thompson 算法直接生成的 NFA 无法包含任何 $\\varepsilon$ 转移弧，因为计算机状态机无法执行零步跳转。',
      '在子集构造法中，如果某个状态子集 $I$ 中至少包含一个 NFA 的接受状态（终态），那么在生成的 DFA 中，该子集对应的状态也必然是 DFA 的接受状态（终态）。',
      'Hopcroft 划分算法在进行初始划分时，是将所有状态按照其能够接受的输入字符数目划分为不同集合。',
      '经过 Hopcroft 最小化后的最简 DFA，其状态转移表在任何输入字符下都不可能存在指向自身的状态自环。',
    ],
    answer: 1,
    explanation:
      '选项 B 正确：子集构造法的核心原理就是“状态叠加”。只要该子集内哪怕有一个 NFA 路径抵达了终态，就表明当前读入的输入前缀满足了正则语言的匹配条件，因此该 DFA 状态必须标记为终态。选项 A 错误，Thompson 算法大量使用 $\\varepsilon$ 弧进行选择与闭包连接；选项 C 错误，初始划分仅根据是否为终态划分为非终态组和终态组；选项 D 错误，最简 DFA 依然可以包含自环（例如某状态吃进字符后状态不变而跳回自身）。',
    relatedKnowledge: [
      {
        title: '正则编译核心三步曲',
        summary:
          'Regex -> Thompson NFA -> 子集构造法 DFA -> Hopcroft 最小化 DFA，构成 LEX/Flex 的核心理论链条。',
        linkLabel: '复习第 03 讲',
        linkHref: '/compiler/03-lexical/',
      },
      {
        title: '核心算法模板参考',
        summary:
          '查阅 ε-closure、move 与子集构造、Hopcroft 最小化划分的完整算法伪代码与手算步骤。',
        linkLabel: '查看算法参考',
        linkHref: '/compiler/algorithms-reference/',
      },
    ],
  },
  {
    id: 'comp-03-q02',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '复习精要自测',
    category: '最小化 DFA 状态数',
    kind: 'single',
    question: '正规式 $(a \\mid b)^* a b$ 转换并最小化后的 DFA 最少包含几个状态（不含死状态）？',
    options: [
      '3 个状态（初态兼前缀态 $S_0$、已读 $a$ 态 $S_1$、匹配 $ab$ 终态 $S_2$）',
      '2 个状态',
      '4 个状态',
      '5 个状态',
    ],
    answer: 0,
    explanation:
      '选项 A 正确：若直接套用未合并冗余闭包的子集构造，可能先枚举出 4 个 NFA 状态子集（例如初态 $A$、已匹配尾部 $a$ 态 $B$、闭环后继态 $C$、匹配 $ab$ 终态 $D$）；但在随后的 Hopcroft 划分最小化中，可以发现同为非终态的 $A$ 与 $C$ 在输入 $a$、$b$ 下的后继行为完全等价，故等价合并为同一状态，因此最简 DFA 恰好只需 3 个状态即可完全等价识别“以 $ab$ 结尾的 $(a \\mid b)^*$ 串”。',
    relatedKnowledge: [
      {
        title: '经典综合大题演练',
        summary:
          '正规式 $(a \\mid b)^* a b$ 是期末手算 Thompson + 子集构造 + Hopcroft 最小化的最经典样题。',
        linkLabel: '查看经典大题库',
        linkHref: '/compiler/review/05-classic-problems/',
      },
    ],
  },
  {
    id: 'comp-03-q03',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '课件随堂测试',
    category: '形式语言与正规式基本概念',
    kind: 'multi',
    question: '在词法规则的形式化定义中，设 $\\Sigma$ 为字母表，空字 $\\varepsilon$ 是什么？（多选）',
    options: ['字符', '字（字符串）', '正规式'],
    answers: [1, 2],
    explanation:
      '选项 B、C 正确：$\\varepsilon$ 是长度为 $0$ 的空字符串，属于字母表 $\\Sigma$ 上的“字”（即 $\\varepsilon \\in \\Sigma^*$），但它本身并不是字母表 $\\Sigma$ 中的基础“字符”；同时，按正规式的归纳定义，$\\varepsilon$ 也是最基本的正规式之一，表示只包含空字的单元素正规集 $\\{\\varepsilon\\}$。',
  },
  {
    id: 'comp-03-q04',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '课件随堂测试',
    category: '空集与空字的区分',
    kind: 'multi',
    question: '在词法规则的形式化定义中，$\\varnothing$（空集）是什么？（多选）',
    options: ['集合', '字（字符串）', '正规式'],
    answers: [0, 2],
    explanation:
      '选项 A、C 正确：$\\varnothing$ 不含任何字符串，是一个特殊的语言“集合”（空语言），而本身不是某个具体的“字”；同时按正规式的归纳定义，$\\varnothing$ 也是一个基本正规式，它表示正规集 $\\varnothing$。注意务必区分 $\\varnothing$ 与 $\\{\\varepsilon\\}$：$\\{\\varepsilon\\}$ 含有 $1$ 个元素（即空字 $\\varepsilon$，对应正规式 $\\varepsilon$），而 $\\varnothing$ 含有 $0$ 个元素（连空字也不含，对应正规式 $\\varnothing$）。',
  },
  {
    id: 'comp-03-q05',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '课件随堂测试',
    category: '字符、字与正规式',
    kind: 'multi',
    question: '设 $\\Sigma$ 为字母表，对于单个符号 $a\\ (a \\in \\Sigma)$，它在形式定义中属于下列哪些身份？（多选）',
    options: ['字符', '字（字符串）', '正规式'],
    answers: [0, 1, 2],
    explanation:
      '选项 A、B、C 全选：$a \\in \\Sigma$ 首先是字母表 $\\Sigma$ 中的一个基本“字符”；长度为 $1$ 的单字符序列同时也是 $\\Sigma^*$ 中的一个合法“字”；此外根据正规式的递归基础定义，每一个字符 $a \\in \\Sigma$ 也都是基本“正规式”，表示单元素语言 $\\{a\\}$。',
  },
  {
    id: 'comp-03-q06',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '课件随堂测试',
    category: 'DFA 语言识别',
    kind: 'single',
    question: '设字母表 $\\Sigma = \\{a, b\\}$，下面描述的确定有限自动机 DFA $M$ 所识别的语言 $L(M)$ 是（ ）。',
    codeBlock: {
      lang: 'text',
      code: `DFA M = ({0, 1, 2, 3}, {a, b}, δ, 0, {3})
初态: 0      终态: {3}
状态转移函数 δ:
  0 --a--> 1,   0 --b--> 2
  1 --a--> 3,   1 --b--> 2
  2 --a--> 1,   2 --b--> 3
  3 --a--> 3,   3 --b--> 3`,
    },
    options: [
      '$L(M) = \\{\\text{以 } aa \\text{ 或 } bb \\text{ 开头的字}\\}$',
      '$L(M) = \\{\\text{含 } aa \\text{ 或 } bb \\text{ 的字}\\}$',
      '$L(M) = \\{\\text{以 } aa \\text{ 或 } bb \\text{ 结尾的字}\\}$',
    ],
    answer: 1,
    explanation:
      '选项 B 正确：分析各状态的语义可见——状态 $0$ 表示尚未读入任何字符；状态 $1$ 表示刚读入单个 $a$ 且尚未出现 $aa$ 或 $bb$；状态 $2$ 表示刚读入单个 $b$ 且尚未出现 $aa$ 或 $bb$；一旦在 $1$ 遇 $a$ 或在 $2$ 遇 $b$ 就会跃迁到终态 $3$，且状态 $3$ 对任意 $a, b$ 都有自环永久停留。因此只要串中任意位置出现 $aa$ 或 $bb$ 即被接受，对应语言为“含 $aa$ 或 $bb$ 的字”。',
  },
  {
    id: 'comp-03-q07',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '课件随堂测试',
    category: '特殊语言自动机',
    kind: 'single',
    question:
      '观察下面两个仅含单个状态 $q_0$、没有任何转移边的 DFA（其中 `->` 表示初态标识，`((q0))` 表示终态，`(q0)` 表示非终态）。哪一个 DFA 识别集合 $\\{\\varepsilon\\}$？',
    options: [
      'DFA A：`-> ((q0))`（$q_0$ 既是初态又是终态，无任何转移弧）',
      'DFA B：`-> (q0)`（$q_0$ 仅为初态而非终态，无任何转移弧）',
    ],
    answer: 0,
    explanation:
      '选项 A 正确：在 DFA A 中，$q_0$ 既是初态又是终态，当读入长度为 $0$ 的空字 $\\varepsilon$ 时，自动机停留在初态 $q_0 \\in F$，故成功识别 $\\varepsilon$；一旦输入任意非空字符则无路可走而拒绝，因此 $L(A) = \\{\\varepsilon\\}$。在 DFA B 中没有任何终态（$F = \\varnothing$），无论输入什么串（含 $\\varepsilon$）都无法停在终态，故它识别空集 $\\varnothing$。',
  },
  {
    id: 'comp-03-q08',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '课件随堂测试',
    category: 'NFA 语言识别',
    kind: 'single',
    question:
      '设字母表 $\\Sigma = \\{a, b\\}$，下面给出的（边上可标记连续多字符子串的）非确定有限自动机 NFA $M_1$ 所识别的语言 $L(M_1)$ 是（ ）。',
    codeBlock: {
      lang: 'text',
      code: `NFA M1:
初态: 0      终态: {1, 2}
状态转移:
  0 --(a|b)--> 0   (初态自环)
  0 --aa-----> 1   (指向终态 1)
  0 --bb-----> 2   (指向终态 2)
  1 --(a|b)--> 1   (终态 1 自环)
  2 --(a|b)--> 2   (终态 2 自环)`,
    },
    options: [
      '$L(M_1) = \\{\\text{以 } aa \\text{ 或 } bb \\text{ 开头的字}\\}$',
      '$L(M_1) = \\{\\text{含 } aa \\text{ 或 } bb \\text{ 的字}\\}$',
      '$L(M_1) = \\{\\text{以 } aa \\text{ 或 } bb \\text{ 结尾的字}\\}$',
    ],
    answer: 1,
    explanation:
      '选项 B 正确：初态 $0$ 的自环允许匹配任意 $(a \\mid b)^*$ 前缀，随后在非确定猜想的某个位置经 `aa` 跳入终态 $1$ 或经 `bb` 跳入终态 $2$，再通过终态自环消耗任意 $(a \\mid b)^*$ 后缀。等价于正规式 $(a \\mid b)^*(aa \\mid bb)(a \\mid b)^*$，直观表达了“包含子串 $aa$ 或 $bb$ 的字”，这与前题中 4 状态的 DFA $M$ 完全等价，也直观体现了 NFA 在语义刻画上的简洁性。',
  },
  {
    id: 'comp-03-q09',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '课件随堂测试',
    category: 'NFA 语言识别',
    kind: 'single',
    question: '设字母表 $\\Sigma = \\{a, b\\}$，下面给出的非确定有限自动机 NFA $M_2$ 所识别的语言 $L(M_2)$ 是（ ）。',
    codeBlock: {
      lang: 'text',
      code: `NFA M2:
初态: 0      终态: {2}
状态转移:
  0 --a--> 0   (初态自环)
  0 --a--> 1
  1 --b--> 1   (状态 1 自环)
  1 --b--> 2   (指向终态 2)`,
    },
    options: [
      '$L(M_2) = \\{a b^n \\mid n \\ge 1\\}$',
      '$L(M_2) = \\{a^n b^n \\mid n \\ge 1\\}$',
      '$L(M_2) = \\{a^m b^n \\mid m, n \\ge 1\\}$',
    ],
    answer: 2,
    explanation:
      '选项 C 正确：从初态 $0$ 出发可沿 `0 --a--> 0` 吸收 $0$ 个或多个 $a$，并在读取最后一个 $a$ 时沿 `0 --a--> 1` 跃迁至状态 $1$，从而保证 $a$ 的个数 $m \\ge 1$；同理状态 $1$ 沿 `1 --b--> 1` 吸收 $0$ 个或多个 $b$ 后必须经 `1 --b--> 2` 到达终态 $2$，保证 $b$ 的个数 $n \\ge 1$，且 $m$ 与 $n$ 相互独立。因此 $L(M_2) = \\{a^m b^n \\mid m, n \\ge 1\\}$（注意有限自动机无法识别需要无限计数的 $\\{a^n b^n\\}$）。',
  },
  {
    id: 'comp-03-q10',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '课件随堂测试',
    category: 'DFA 状态可区分性',
    kind: 'single',
    question: '在 DFA 状态最小化理论中，两个状态 $s$ 和 $t$ 是“可区分的（Distinguishable）”，精确定义为（ ）。',
    options: [
      '对于任意字 $\\alpha$，要么 $s$ 读出 $\\alpha$ 停止于终态而 $t$ 读出 $\\alpha$ 停止于非终态，要么 $t$ 读出 $\\alpha$ 停止于终态而 $s$ 读出 $\\alpha$ 停止于非终态',
      '存在一个字 $\\alpha$，要么 $s$ 读出 $\\alpha$ 停止于终态而 $t$ 读出 $\\alpha$ 停止于非终态，要么 $t$ 读出 $\\alpha$ 停止于终态而 $s$ 读出 $\\alpha$ 停止于非终态',
    ],
    answer: 1,
    explanation:
      '选项 B 正确：判断两状态能否区分，只需**存在至少一个**测试串 $\\alpha \\in \\Sigma^*$（包括空字 $\\varepsilon$），使得分别从 $s$ 和 $t$ 出发读完 $\\alpha$ 后一个处于接受态而另一个处于非接受态，就证明二者语义行为不同、不可合并。与之对偶，“等价状态”才要求对**所有**串 $\\alpha$ 均产生相同的接受性判定。',
  },
  {
    id: 'comp-03-q11',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '课件随堂测试',
    category: 'DFA 最小化初始划分',
    kind: 'single',
    question: '按照状态等价与可区分性原则，使用划分法（Hopcroft 算法）对 DFA 的状态集合 $S$ 进行第一次划分时，正确的初始分法是（ ）。',
    options: ['初态和非初态', '终态和非终态', '初态、终态、其他状态'],
    answer: 1,
    explanation:
      '选项 B 正确：依据长度为 $0$ 的区分串 $\\varepsilon$，所有终态在读入 $\\varepsilon$ 后都停在终态，而所有非终态在读入 $\\varepsilon$ 后都停在非终态，故终态与非终态天然可区分，因此初始划分必然是“终态集合 $F$”与“非终态集合 $S \\setminus F$”。不应人为拆开初态，因为初态与其他非终态或终态在等价类中可以合并（合并后新等价类仍担任初态）。',
  },
  {
    id: 'comp-03-q12',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '经典综合大题',
    category: '正规式转最简 DFA 全流程',
    kind: 'open',
    question:
      '已知词法正规式 $r = (a \\mid b)^* a b$，请完成以下全流程构造与推导：\n(1) 利用 Thompson 结构归纳法构造与其等价的 NFA，标注各节点编号与转移弧；\n(2) 应用子集构造法（Subset Construction）将该 NFA 确定化为 DFA，写出每个子集的 $\\varepsilon\\text{-closure}$ 与 $\\text{move}$ 计算过程并列出 DFA 状态转移表；\n(3) 使用 Hopcroft 划分算法对生成的 DFA 进行最小化，说明划分迭代过程并给出最终状态数。',
    relatedKnowledge: [
      {
        title: '经典综合大题模板',
        summary:
          '覆盖 Thompson 构造、$\\varepsilon$-闭包、子集构造和 Hopcroft 最小化分步检验的完整规范解答。',
        linkLabel: '查看经典大题库',
        linkHref: '/compiler/review/05-classic-problems/',
      },
      {
        title: '子集构造与 Hopcroft 伪代码',
        summary:
          '系统复习计算 $\\varepsilon\\text{-closure}(T)$、$\\text{move}(T, a)$ 与拆分等价类的标准流程。',
        linkLabel: '查看算法参考',
        linkHref: '/compiler/algorithms-reference/',
      },
    ],
    thinkingGuide: [
      '第一步：按语法树自底向上构造 Thompson NFA（`a`、`b` -> `a|b` -> `(a|b)*` -> 串联 `ab`），注意新引入的辅助节点编号和 `ε` 边方向。',
      '第二步：从初始状态的 `ε-closure` 起步做 BFS，对每个未标记子集分别计算输入 `a` 和 `b` 的 `move` 与 `ε-closure`，核对是否与已有子集完全相等，并标记包含 NFA 终态 9 的子集为 DFA 终态。',
      '第三步：使用 Hopcroft 初始划分 `P0 = {非终态组, 终态组}`，逐字符检验组内状态在输入字符下是否落在同一父组，若分裂直至不再变化即得到最简 DFA。',
    ],
    referenceAnswer:
      '### 第一步：Thompson 算法构造 NFA\n' +
      '按正规式 $r = (a \\mid b)^* a b$ 的语法树由内向外拼接：\n' +
      '1. 基础单元 $a$：$1 \\xrightarrow{a} 2$；基础单元 $b$：$3 \\xrightarrow{b} 4$；\n' +
      '2. 选择 $(a \\mid b)$：引入新初态 $0$ 和新汇合态 $5$，连接 $0 \\xrightarrow{\\varepsilon} 1$，$0 \\xrightarrow{\\varepsilon} 3$，$2 \\xrightarrow{\\varepsilon} 5$，$4 \\xrightarrow{\\varepsilon} 5$；\n' +
      '3. 闭包 $(a \\mid b)^*$：引入新初态 $6$ 和新态 $7$，连接 $6 \\xrightarrow{\\varepsilon} 0$，$5 \\xrightarrow{\\varepsilon} 0$，$5 \\xrightarrow{\\varepsilon} 7$，$6 \\xrightarrow{\\varepsilon} 7$；\n' +
      '4. 连接尾部 $a b$：顺接 $7 \\xrightarrow{a} 8 \\xrightarrow{b} 9$。其中状态 $6$ 为 NFA 初态，状态 $9$ 为唯一终态。\n\n' +
      '### 第二步：子集构造法确定化为 DFA\n' +
      '记 $\\varepsilon\\text{-closure}(T)$ 为从状态集 $T$ 仅沿 $\\varepsilon$ 弧可达的全部状态集合：\n' +
      '- **初态 $S_0$**：\n' +
      '  $$S_0 = \\varepsilon\\text{-closure}(\\{6\\}) = \\{0, 1, 3, 6, 7\\}$$\n' +
      '- **计算 $S_0$ 的转移**：\n' +
      '  - $\\text{move}(S_0, a) = \\{2, 8\\} \\implies S_1 = \\varepsilon\\text{-closure}(\\{2, 8\\}) = \\{0, 1, 2, 3, 5, 7, 8\\}$\n' +
      '  - $\\text{move}(S_0, b) = \\{4\\} \\implies S_2\' = \\varepsilon\\text{-closure}(\\{4\\}) = \\{0, 1, 3, 4, 5, 7\\}$（若按精确集合严格区分可记为新子集 $C$；先按精确集合记录以备最小化检验）\n' +
      '- 若将 $\\{0, 1, 3, 4, 5, 7\\}$ 记为状态 $C$：\n' +
      '  - $\\text{move}(C, a) = \\{2, 8\\} \\implies \\varepsilon\\text{-closure}(\\{2, 8\\}) = S_1$\n' +
      '  - $\\text{move}(C, b) = \\{4\\} \\implies \\varepsilon\\text{-closure}(\\{4\\}) = C$\n' +
      '- **计算 $S_1$ 的转移**：\n' +
      '  - $\\text{move}(S_1, a) = \\{2, 8\\} \\implies \\varepsilon\\text{-closure}(\\{2, 8\\}) = S_1$\n' +
      '  - $\\text{move}(S_1, b) = \\{4, 9\\} \\implies S_2 = \\varepsilon\\text{-closure}(\\{4, 9\\}) = \\{0, 1, 3, 4, 5, 7, 9\\}$（包含终态 $9$，为 DFA 终态）\n' +
      '- **计算 $S_2$ 的转移**：\n' +
      '  - $\\text{move}(S_2, a) = \\{2, 8\\} \\implies \\varepsilon\\text{-closure}(\\{2, 8\\}) = S_1$\n' +
      '  - $\\text{move}(S_2, b) = \\{4\\} \\implies \\varepsilon\\text{-closure}(\\{4\\}) = C$\n\n' +
      'DFA 状态转换表如下：\n\n' +
      '| DFA 状态 | NFA 状态子集 | 输入 $a$ | 输入 $b$ | 是否终态 |\n' +
      '| :---: | :--- | :---: | :---: | :---: |\n' +
      '| **$S_0$** (初态) | $\\{0, 1, 3, 6, 7\\}$ | $S_1$ | $C$ | 否 |\n' +
      '| **$S_1$** | $\\{0, 1, 2, 3, 5, 7, 8\\}$ | $S_1$ | $S_2$ | 否 |\n' +
      '| **$C$** | $\\{0, 1, 3, 4, 5, 7\\}$ | $S_1$ | $C$ | 否 |\n' +
      '| **$S_2$** (终态) | $\\{0, 1, 3, 4, 5, 7, 9\\}$ | $S_1$ | $C$ | **是** |\n\n' +
      '### 第三步：Hopcroft 状态数最小化\n' +
      '1. **初始划分（按是否为终态）**：\n' +
      '   $$P_0 = \\{ G_1, G_2 \\} = \\{ \\{S_0, S_1, C\\}, \\{S_2\\} \\}$$\n' +
      '2. **检验非终态组 $G_1 = \\{S_0, S_1, C\\}$**：\n' +
      '   - 对输入字符 $a$：$\\delta(S_0, a) = S_1 \\in G_1$，$\\delta(S_1, a) = S_1 \\in G_1$，$\\delta(C, a) = S_1 \\in G_1$，全部落入 $G_1$，不可区分；\n' +
      '   - 对输入字符 $b$：$\\delta(S_0, b) = C \\in G_1$，$\\delta(C, b) = C \\in G_1$，而 $\\delta(S_1, b) = S_2 \\in G_2$！目标组不同，因此将 $S_1$ 从 $G_1$ 中分裂出来：\n' +
      '     $$P_1 = \\{ \\{S_0, C\\}, \\{S_1\\}, \\{S_2\\} \\}$$\n' +
      '3. **继续检验 $\\{S_0, C\\}$**：\n' +
      '   - 输入 $a$ 均跳至 $S_1$（同组 $\\{S_1\\}$）；输入 $b$ 均跳至 $C$（同组 $\\{S_0, C\\}$），转移行为完全一致，划分不再分裂。\n' +
      '4. **最终结论**：将等价状态 $S_0$ 与 $C$ 合并记为 $S_{0C}$（初态），最终得到 **3 个状态**的最简 DFA：\n' +
      '   - 初态 $S_{0C}$：$a \\to S_1$，$b \\to S_{0C}$\n' +
      '   - 状态 $S_1$：$a \\to S_1$，$b \\to S_2$\n' +
      '   - 终态 $S_2$：$a \\to S_1$，$b \\to S_{0C}$',
    keyPoints: [
      'Thompson 算法正确构造 10 个状态（0~9）的 NFA 且满足单初态 6、单终态 9',
      '子集构造法完整列出各步 ε-closure 与 move 结果并得出正确转移矩阵',
      'Hopcroft 划分从终态/非终态起步，用字符 b 将 S1 分离并将等价的 S0 与 C 合并为 3 个最简状态',
    ],
  },
  {
    id: 'comp-03-q13',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '讲义思考题',
    category: '词法分析器与状态转换图',
    kind: 'open',
    question:
      '在词法分析器设计中：(1) 词法分析器从输入字符流中提取单词并输出 `(种别码, 属性值)` 二元式 Token，采取这种二元式格式有什么工程意义？(2) 使用状态转换图（Transition Diagram）描述词法规则时，终态上的星号（`*`）标记代表什么特殊操作，为何不可或缺？',
    relatedKnowledge: [
      {
        title: 'Token 二元式与状态转换图基础',
        summary:
          '词法分析负责跳过空白与注释、切分单词符号并传给语法分析器；终态的星号（`*`）指示输入指针回退一个超前预读字符。',
        linkLabel: '复习第 03 讲',
        linkHref: '/compiler/03-lexical/',
      },
      {
        title: '双缓冲区与超前扫描',
        summary:
          '理解输入缓冲区的“前瞻指针（forward）”和“开始指针（lexemeBegin）”是如何协同完成退回操作的。',
        linkLabel: '查看概念汇总',
        linkHref: '/compiler/review/02-concepts/',
      },
    ],
    thinkingGuide: [
      '第一步：说明词法分析的职责（过滤空白注释、识别单词、报词法错、与符号表交互），重点解释“种别码供语法分析、属性值供语义/代码生成区分具体个体”。',
      '第二步：阐述状态转换图的节点/边含义，并以识别标识符遇到后面紧跟 `;` 或 `+` 为例解释为何必须多读一个字符才能确定边界，从而必须用 `*` 退回。',
    ],
    referenceAnswer:
      '### (1) 词法分析核心职责与 Token 二元式意义\n' +
      '- **主要职责**：自左向右扫描源程序字符流，过滤空格、制表符、换行与注释；按词法规则切分单词；记录行号列号以便出错定位；把标识符和常量登记或查验于符号表/常量表。\n' +
      '- **二元式 `(种别码, 属性值)` 的意义**：\n' +
      '  - **种别码（Token Type）**向语法分析器暴露统一的抽象符号类别（如关键字 `IF`、标识符 `ID`、整数常量 `NUM`、算符 `RELOP`），使语法规则不必关心具体变量叫 `count` 还是 `total`；\n' +
      '  - **属性值（Attribute Value）**为后续语义分析和代码生成保留个体信息（例如标识符在符号表中的指针索引、整常数的数值或关系算符的具体子类型 `<` / `<=`）。\n\n' +
      '### (2) 状态转换图及终态星号（`*`）的作用\n' +
      '状态转换图由状态节点（初态标引入箭头、终态画双圆圈）和标有字符/字符类的有向边构成。\n' +
      '- **星号（`*`）含义**：表示**输入指示器回退一个字符**（Retract），将刚刚超前读入的界符退回输入缓冲区，不纳入当前单词的词素（Lexeme）中。\n' +
      '- **不可或缺的原因**：在识别变长单词（如标识符 `abc+1` 中的 `abc`，或数字 `123;`) 时，状态机读完最后一个字母或数字后并不知道单词已经结束，必须继续预读下一个字符（`+` 或 `;`），发现它不再属于当前单词成分后才能进入接受态；若不通过 `*` 退回该界符，下次调用词法分析器就会漏读 `+` 或 `;` 导致语法错误。',
    keyPoints: [
      '词法分析过滤空白注释并输出 (种别码, 属性值) 解耦语法类别与语义实体',
      '星号 (*) 标记代表将多预读的一个界符退回输入缓冲区，确保后续词法扫描不错漏字符',
    ],
  },
  {
    id: 'comp-03-q14',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '讲义思考题',
    category: '标识符与常数状态图设计',
    kind: 'open',
    question:
      '请说明如何构造识别“常见标识符（字母开头、后跟字母或数字）”与“无符号数（支持整数、小数及科学计数法指数，如 `12`、`3.14`、`2.5E-3`）”的状态转换图，并分析：(1) 识别标识符后如何高效区分关键字？(2) 在识别无符号数的状态图中，哪些状态可设为终态、哪些中间状态绝对不能设为终态（以防止 `12.` 或 `12E+` 被错误接受）？',
    relatedKnowledge: [
      {
        title: '手写词法扫描器状态图构造',
        summary:
          '科学计数法无符号数的状态图必须严格区分接受态（整型位、小数位、指数位）与非接受过渡态（小数点后缺数字、E/符号后缺数字）。',
        linkLabel: '复习第 03 讲',
        linkHref: '/compiler/03-lexical/',
      },
      {
        title: '易错点与词法陷阱',
        summary:
          '关注科学计数法非法后缀拦截与关键字优先查表策略。',
        linkLabel: '查看易错坑总结',
        linkHref: '/compiler/review/04-pitfalls/',
      },
    ],
    thinkingGuide: [
      '第一步：描述标识符状态图（初态 -> 吃 letter -> 自环 letter|digit -> 遇 other 进终态 `*`），随后说明如何用关键字预置表将 `if`/`while` 等保留字从普通标识符中分流。',
      '第二步：逐层画出/描述无符号数的状态转移链（整数数字 -> 可选小数点+数字 -> 可选 `E|e` + 可选 `+|-` + 指数数字），精确指明每条分支上的合法终态与非法的悬空过渡态。',
    ],
    referenceAnswer:
      '### (1) 标识符状态转换图与关键字区分\n' +
      '- **状态图结构**：初态 $0 \\xrightarrow{\\text{letter}} 1$；状态 $1$ 自环 $1 \\xrightarrow{\\text{letter} \\mid \\text{digit}} 1$；遇到非字母数字字符 `other` 时跳转至终态 `2*`（退回超前字符 `other`）。\n' +
      '- **关键字区分策略**：不把每个关键字硬编码成状态图分支（那样会使状态图急剧膨胀），而是将语言全部关键字**预先登记在关键字表（或直接以特定标志预装入符号表）**中；当状态图进入 `2*` 截获整个词素后，先查关键字表，命中则返回对应关键字种别码，否则归为普通标识符 `ID`。\n\n' +
      '### (2) 无符号实数的状态图设计与合法终态控制\n' +
      '```text\n' +
      '0 --digit--> (1) --other--> ((7*))        [纯整数分支]\n' +
      '             (1) --"."----> (2) --digit--> (3) --other--> ((8*))  [小数分支]\n' +
      '             (1) --"E|e"--> (4) --"+|-"--> (5) --digit--> (6) --other--> ((9*)) [指数分支]\n' +
      '             (3) --"E|e"--> (4),          (4) --digit--> (6),   (1/3/6) --digit--> 自环\n' +
      '```\n' +
      '- **可通往终态（或可收束）的位置**：仅在读完**整数部分数字**（状态 1 遇非 `.`/`E` 界符）、**小数点后至少 1 位数字**（状态 3 遇非 `E` 界符）以及**指数部分至少 1 位数字**（状态 6 遇界符）之后，才能转移至带 `*` 的合法终态并退回界符。\n' +
      '- **绝不可设为终态的过渡状态**：小数点刚读入后的状态 2（防止 `12.` 被接受）、读入 `E/e` 后的状态 4（防止 `12E` 被接受）和读入指数符号 `+`/`-` 后的状态 5（防止 `12E+` 被接受）；若在这些中间状态遇到非法后续字符，必须进入错误处理（或按前瞻最长有效前缀策略做容错回退，如将 `12.x` 回退为整数 `12` 与 `.`）。',
    keyPoints: [
      '标识符统一走 letter(letter|digit)* 后查预先建好的保留字表区分关键字',
      '无符号数仅整数、完整小数和完整指数的 digit 后才允许转入带 * 的终态',
      '小数点后、E/e 后和正负号后属于过渡态，不可接受悬空串如 12. 或 12E+',
    ],
  },
  {
    id: 'comp-03-q15',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '讲义思考题',
    category: '正规式代数定律与 DFA 五元组',
    kind: 'open',
    question:
      '(1) 列举正规式（Regular Expression）的核心代数恒等式，并据此化简 $(a \\mid \\varepsilon)^*$ 与 $\\varnothing^*$；(2) 写出确定有限自动机（DFA）的形式化五元组定义 $M = (S, \\Sigma, \\delta, s_0, F)$，并严格定义什么是字符串 $w$ 被 DFA $M$ 接受及语言 $L(M)$。',
    relatedKnowledge: [
      {
        title: '正规式与正规集代数性质',
        summary:
          '掌握选择交换律/结合律、连接对选择的分配律以及幂等/吸收等闭包规则（如 $r^* = (r \\mid \\varepsilon)^*$、$\\varnothing^* = \\varepsilon$）。',
        linkLabel: '复习第 03 讲',
        linkHref: '/compiler/03-lexical/',
      },
    ],
    thinkingGuide: [
      '第一步：按选择 `|`、连接、闭包 `*` 和特殊元 `ε`、`∅` 分类列出标准代数定律。',
      '第二步：用闭包包含零次重复的性质推出 $(a \\mid \\varepsilon)^* = a^*$ 与 $\\varnothing^* = \\varepsilon$（空集的 0 次幂是 $\\{\\varepsilon\\}$）。',
      '第三步：逐个写出五元组每个符号的集合/函数域与值域要求，再用拓展迁移函数 $\\hat{\\delta}(s_0, w) \\in F$ 定义 $L(M)$。',
    ],
    referenceAnswer:
      '### (1) 正规式核心代数定律与化简\n' +
      '- **选择与连接基本律**：\n' +
      '  - $r \\mid s = s \\mid r$（交换律）；$(r \\mid s) \\mid t = r \\mid (s \\mid t)$（结合律）；$(rs)t = r(st)$（连接结合律）；\n' +
      '  - $r(s \\mid t) = rs \\mid rt$，$(s \\mid t)r = sr \\mid tr$（连接对选择的分配律）；$r \\mid r = r$（幂等律）。\n' +
      '- **单位元与零元**：$\\varepsilon r = r \\varepsilon = r$；$\\varnothing r = r \\varnothing = \\varnothing$；$r \\mid \\varnothing = r$。\n' +
      '- **闭包（Kleene Star）恒等式**：$r^* = r^* r^* = (r^*)^*$；$r^* = \\varepsilon \\mid r r^*$；$(r \\mid \\varepsilon)^* = r^*$；$\\varepsilon^* = \\varepsilon$；$\\varnothing^* = \\varepsilon$。\n' +
      '- **题设化简结果**：\n' +
      '  - $(a \\mid \\varepsilon)^* = a^*$（因闭包已天然包含 $0$ 次重复即 $\\varepsilon$）；\n' +
      '  - $\\varnothing^* = \\varepsilon$（因 $L(\\varnothing)^* = \\varnothing^0 \\cup \\varnothing^1 \\cup \\cdots = \\{\\varepsilon\\} \\cup \\varnothing = \\{\\varepsilon\\}$，对应正规式 $\\varepsilon$）。\n\n' +
      '### (2) DFA 形式化五元组与语言识别\n' +
      '确定有限自动机定义为五元组 $M = (S, \\Sigma, \\delta, s_0, F)$：\n' +
      '1. $S$：有限非空的状态集合；\n' +
      '2. $\\Sigma$：有限输入字母表（不包含 $\\varepsilon$）；\n' +
      '3. $\\delta$：单值状态转换函数，$\\delta: S \\times \\Sigma \\to S$（或部分函数）；\n' +
      '4. $s_0 \\in S$：唯一的初始状态；\n' +
      '5. $F \\subseteq S$：接受状态（终态）集合。\n\n' +
      '通过递归定义拓展转换函数 $\\hat{\\delta}(s, \\varepsilon) = s$ 且 $\\hat{\\delta}(s, wa) = \\delta(\\hat{\\delta}(s, w), a)$，当且仅当 $\\hat{\\delta}(s_0, w) \\in F$ 时称 DFA $M$ 接受字符串 $w$；$M$ 所识别的语言为 $L(M) = \\{w \\in \\Sigma^* \\mid \\hat{\\delta}(s_0, w) \\in F\\}$。',
    keyPoints: [
      '准确写出连接分配律、单位元 ε、零元 ∅ 及闭包恒等式',
      '正确化简 (a | ε)* = a* 与 ∅* = ε（对应语言 {ε}）',
      '完整给出 DFA 五元组定义及通过拓展转换函数定义 L(M)',
    ],
  },
  {
    id: 'comp-03-q16',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '讲义思考题',
    category: 'DFA 的确定性特质',
    kind: 'open',
    question:
      '为什么说确定有限自动机（DFA）具备“确定性”？请从转移函数的单值映射约束、对 $\\varepsilon$ 边的禁止以及模拟运行时间复杂度三个方面说明，并解释当未补全的 DFA 转移表中出现空缺表项时（即某状态面对某输入无出边），理论补全方法与词法器工程处理有何区别？',
    relatedKnowledge: [
      {
        title: 'DFA vs NFA 确定性对比',
        summary:
          'DFA 消除了转移二义性与空步跳跃，任意时刻的下一个状态完全由当前状态与当前输入字符唯一决定。',
        linkLabel: '复习第 03 讲',
        linkHref: '/compiler/03-lexical/',
      },
    ],
    thinkingGuide: [
      '第一步：明确“确定性”的三大数学表征——无 ε-转移、同一字符至多一条出边、唯一初态。',
      '第二步：解释单路径执行带来的 $O(n)$ 线性时间复杂度，无需搜索回溯栈。',
      '第三步：空缺表项的处理——理论上补入显式死状态（Sink/Dead State）使其成为全函数；工程词法分析中遇到未定义字符往往表示已抵达最大有效词素边界，需要回退并输出之前记录的最后接受 Token 或报词法错。',
    ],
    referenceAnswer:
      '### 1. DFA 确定性的三个核心维度\n' +
      '- **转移函数的单值性**：对于任意状态 $s \\in S$ 与任意输入字符 $a \\in \\Sigma$，转移目标 $\\delta(s, a)$ 至多存在一个唯一确定的后继状态，不会同时产生多个分支；同时初态 $s_0$ 也是唯一的。\n' +
      '- **严禁 $\\varepsilon$-转移**：DFA 不允许不消耗任何输入字符就发生静默状态跳转，每推进一次状态迁移必消耗且只消耗一个输入字符。\n' +
      '- **线性运行复杂度**：在给定长度 $n$ 的输入串上模拟执行 DFA 只需维持单个当前状态变量查表推进，完全不需要回溯或并行追踪状态集，时间复杂度为严格的 $O(n)$。\n\n' +
      '### 2. 转移表空缺表项（缺失迁移）的处理\n' +
      '- **形式化理论补全**：引入一个非终态的**死状态（Dead/Error State）$d$**，将所有未定义的表项都指向 $d$，并令 $d$ 对 $\\Sigma$ 中的所有字符自环（$\\delta(d, a) = d$），从而将部分函数补全为完备全函数（Total Function）。\n' +
      '- **词法分析工程处理**：在词法扫描器（如 `yylex`）中并不需要把死状态画满整张表；一旦遇到空缺表项或跳入死状态，意味着当前词素扩展终止，驱动器立即停止前瞻，回退到最近一次经过的终态执行对应 Token 返回操作（若从未经过任何终态则触发词法错误报告与错误恢复）。',
    keyPoints: [
      '单值映射、无 ε 弧、唯一初态保证单路径 O(|w|) 线性扫描无回溯',
      '理论上引入自环死状态补全为全函数；工程词法器藉此判停并回退最近接受态或报错',
    ],
  },
  {
    id: 'comp-03-q17',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '讲义思考题',
    category: 'NFA 与 ε-closure / move 运算',
    kind: 'open',
    question:
      '与 DFA 相比，非确定有限自动机（NFA）放宽了哪些限制？在将 NFA 确定化的过程中，核心集合运算 $\\varepsilon\\text{-closure}(T)$ 和 $\\text{move}(T, a)$ 的精确定义是什么？在计算子集状态的迁移后继时，为什么必须执行复合运算 $\\varepsilon\\text{-closure}(\\text{move}(T, a))$ 而不能仅算 $\\text{move}(T, a)$？',
    relatedKnowledge: [
      {
        title: 'NFA 基础与集合运算公式',
        summary:
          '理解 $\\varepsilon\\text{-closure}$ 的反身性（$T \\subseteq \\varepsilon\\text{-closure}(T)$）与 $\\text{move}(T, a)$ 的单步输入推进机制。',
        linkLabel: '查看算法参考',
        linkHref: '/compiler/algorithms-reference/',
      },
    ],
    thinkingGuide: [
      '第一步：对比 NFA 放宽的 3 处限制（ε 转移、同字符多出边、可允许多初态）。',
      '第二步：用集合公式清晰写出 $\\varepsilon\\text{-closure}(T)$（0 步或多步 ε 可达，含 $T$ 自身）与 $\\text{move}(T, a)$（仅沿标 $a$ 的边走 1 步可达）。',
      '第三步：解释原因——通过字符 $a$ 抵达新状态后，NFA 还可以继续不消耗字符沿下游 $\\varepsilon$ 边滑向后续状态，必须立刻闭合才不会漏掉可达路径。',
    ],
    referenceAnswer:
      '### 1. NFA 相对 DFA 放宽的三项限制\n' +
      '1. **允许 $\\varepsilon$-转移**：状态之间可以通过标记为空串 $\\varepsilon$ 的弧零代价直接跳转；\n' +
      '2. **允许同符号多路转移**：转移函数映射到状态幂集 $\\delta: S \\times (\\Sigma \\cup \\{\\varepsilon\\}) \\to \\mathcal{P}(S)$，同一状态遇同一输入字符可以有 $0$ 条、$1$ 条或多条去向；\n' +
      '3. **允许多个初态**：广义定义下的 NFA 初始状态可以是状态集合 $S_0 \\subseteq S$。\n\n' +
      '### 2. $\\varepsilon\\text{-closure}(T)$ 与 $\\text{move}(T, a)$ 的严格定义\n' +
      '- **$\\varepsilon\\text{-closure}(T)$（$\\varepsilon$-闭包）**：从状态子集 $T$ 中的任一状态出发，仅通过**零条或多条** $\\varepsilon$ 转移弧能够到达的所有 NFA 状态构成的集合（注意它包含 $T$ 本身，通常用栈或 DFS/BFS 求解）：\n' +
      '  $$\\varepsilon\\text{-closure}(T) = \\{ q \\in S \\mid \\exists p \\in T,\\ p \\xrightarrow{\\varepsilon^*} q \\}$$\n' +
      '- **$\\text{move}(T, a)$**：从状态子集 $T$ 中的状态出发，通过**恰好一条**标记为输入字符 $a$ 的转移弧直接到达的所有状态集合：\n' +
      '  $$\\text{move}(T, a) = \\bigcup_{p \\in T} \\delta(p, a)$$\n\n' +
      '### 3. 为什么必须执行 $\\varepsilon\\text{-closure}(\\text{move}(T, a))$？\n' +
      '因为状态集 $T$ 本身已经过 $\\varepsilon$ 闭包，涵盖了读入 $a$ 之前所有零步可达的状态；当消耗输入字符 $a$ 进入 $\\text{move}(T, a)$ 后，新落入的状态尾部往往还连有后续的 $\\varepsilon$ 转移链（如 Thompson 构造中的汇聚态或循环回跳边）。只有再套一层 $\\varepsilon\\text{-closure}$，才能把读完 $a$ 之后可免费滑入的全部可能状态（包含可能隐藏在 $\\varepsilon$ 弧之后的终态！）完整收拢到新 DFA 状态中。',
    keyPoints: [
      'NFA 允许 ε-转移、同字符多分支转移及多初态',
      '精确写出 ε-closure(T)（含 T 自身、零或多步 ε）与 move(T, a)（单步 a 转移）的定义',
      '说明在 move 后必须再求 ε-closure 以捕获消耗字符后沿后续 ε 链可达的所有状态',
    ],
  },
  {
    id: 'comp-03-q18',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '讲义思考题',
    category: '子集构造法原理与复杂度',
    kind: 'open',
    question:
      '请梳理子集构造法（Subset Construction）将任意 NFA $N$ 转换为等价 DFA $D$ 的算法流程，并回答：(1) 如何指定 DFA 的初态与接受态集合？(2) 为什么该算法在有限步内必定终止？(3) 若 NFA 共有 $n$ 个状态，最坏情况下生成的 DFA 可能多达多少个状态？',
    relatedKnowledge: [
      {
        title: '子集构造法工作表法（Worklist）',
        summary:
          '维护已发现子集表 Dstates 与未标记队列，逐个展开字符表迁移直至没有新子集加入。',
        linkLabel: '查看算法参考',
        linkHref: '/compiler/algorithms-reference/',
      },
    ],
    thinkingGuide: [
      '第一步：按“初始化 Dstates -> 循环取未标记状态 T -> 遍历字母表求 U = ε-closure(move(T, a)) -> 查重入表并记边”写出标准化流程。',
      '第二步：指出初态是初始集 ε-闭包，终态是所有与 NFA 终态集交集非空的 DFA 子集状态。',
      '第三步：运用集合论上界说明幂集 $|\\mathcal{P}(S)| = 2^n$ 为有限常数，分析最坏指数级膨胀（如识别“倒数第 $k$ 个字符为 $a$”需要 $2^k$ 个状态）。',
    ],
    referenceAnswer:
      '### 1. 子集构造法核心算法流程\n' +
      '1. **初始化**：将 $D_0 = \\varepsilon\\text{-closure}(S_0)$ 放入状态表 `Dstates`，标记为“未处理”；\n' +
      '2. **迭代扩展**：当 `Dstates` 中仍存在未处理状态子集 $T$ 时：\n' +
      '   - 标记 $T$ 为“已处理”；\n' +
      '   - 对输入字母表 $\\Sigma$ 中的每一个字符 $a$：\n' +
      '     - 计算 $U = \\varepsilon\\text{-closure}(\\text{move}(T, a))$；\n' +
      '     - 若 $U$ 非空且尚未出现在 `Dstates` 中，将其作为“未处理”新状态加入 `Dstates`；\n' +
      '     - 在 DFA 转移表中记录 $\\text{Dtran}[T, a] = U$。\n' +
      '3. **终止输出**：当 `Dstates` 中所有子集均已处理完毕，算法结束并输出 DFA。\n\n' +
      '### 2. 关键问题解析\n' +
      '- **(1) 初态与终态判定**：\n' +
      '  - **DFA 初态**：$D_0 = \\varepsilon\\text{-closure}(S_0)$；\n' +
      '  - **DFA 终态**：凡是内部包含至少一个 NFA 接受状态（即 $T \\cap F_N \\neq \\varnothing$）的 DFA 状态子集 $T$，均标记为 DFA 的终态。\n' +
      '- **(2) 必定终止的保证**：NFA 状态集 $S_N$ 有限（设 $|S_N| = n$），因此其幂集 $\\mathcal{P}(S_N)$ 至多有 $2^n$ 个互不相同的子集；算法每次只向 `Dstates` 添加尚未出现过的非空子集，故内层加边循环最多运行 $2^n - 1$ 次就会收敛终止。\n' +
      '- **(3) 最坏状态数上界**：理论上最多可达 **$2^n$ 个状态**（例如识别“倒数第 $k$ 个字符为 $a$”的语言，NFA 只需 $k+1$ 个状态，而等价最简 DFA 必须记住最近 $k$ 步历史从而严格需要 $2^k$ 个状态）；不过在实际编程语言的词法规则中，绝大多数子集都无法从初态到达，实际状态数往往与 NFA 同量级。',
    keyPoints: [
      '以 ε-closure(S0) 为起点、Worklist 迭代求 ε-closure(move(T, a)) 并查重入表',
      '与 NFA 终态集交集非空的 DFA 子集均为终态',
      '因幂集大小为有限上界 2^n 故必终止，最坏状态数可达指数级 2^n',
    ],
  },
  {
    id: 'comp-03-q19',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '讲义思考题',
    category: 'Thompson 构造法与结构特性',
    kind: 'open',
    question:
      '请阐述 Thompson 结构归纳法是如何从基础原子（$\\varepsilon$ 与单字符 $a$）出发，按语法结构规则构造并、连接与闭包对应的 NFA 子图的，并总结由 Thompson 算法构造出的 NFA 严格满足哪些结构性质与状态数量上界？',
    relatedKnowledge: [
      {
        title: 'Thompson 归纳构造模板',
        summary:
          '每一段子正则式都被封装为严格“一进一出”的 NFA 积木块，从而能够无干扰地层层嵌套拼接。',
        linkLabel: '复习第 03 讲',
        linkHref: '/compiler/03-lexical/',
      },
    ],
    thinkingGuide: [
      '第一步：按基础情况（ε、a）和归纳规则（r|s、rs、r*）逐条给出节点与 ε 边拼接方式（尤其指出 rs 中合并前一段终态与后一段初态，r* 的回边与跳过边）。',
      '第二步：归纳总结 4 条经典结构不变量（单初态无入边、单终态无出边、出度 ≤ 2、状态数 ≤ 2|r|）。',
    ],
    referenceAnswer:
      '### 1. Thompson 归纳构造规则\n' +
      '算法按正规式语法树自底向上为每个子表达式构造局部 NFA $N(r)$：\n' +
      '- **基础规则**：\n' +
      '  - 对 $\\varepsilon$：构建新初态 $i$ 与新终态 $f$，连边 $i \\xrightarrow{\\varepsilon} f$；\n' +
      '  - 对 $a \\in \\Sigma$：构建新初态 $i$ 与新终态 $f$，连边 $i \\xrightarrow{a} f$。\n' +
      '- **选择 $r \\mid s$**：新建公共初态 $i$ 与公共终态 $f$，连出 $i \\xrightarrow{\\varepsilon} i_r$、$i \\xrightarrow{\\varepsilon} i_s$，并连入 $f_r \\xrightarrow{\\varepsilon} f$、$f_s \\xrightarrow{\\varepsilon} f$。\n' +
      '- **连接 $rs$**：将 $N(r)$ 的终态 $f_r$ 与 $N(s)$ 的初态 $i_s$ **合并为同一节点**（保留 $i_r$ 为新初态，$f_s$ 为新终态）。\n' +
      '- **闭包 $r^*$**：新建初态 $i$ 与终态 $f$，添加四条 $\\varepsilon$ 边：$i \\xrightarrow{\\varepsilon} i_r$（进入循环）、$f_r \\xrightarrow{\\varepsilon} f$（退出循环）、$f_r \\xrightarrow{\\varepsilon} i_r$（重复回边）以及 $i \\xrightarrow{\\varepsilon} f$（零次跳过边）。\n\n' +
      '### 2. Thompson NFA 的核心结构特性与上界\n' +
      '1. **严格单初态与单终态**：每个 $N(r)$ 恰有 $1$ 个初态（且入度为 $0$）和 $1$ 个终态（且出度为 $0$），避免组合时产生意外回环污染；\n' +
      '2. **出度受限**：每个状态最多有 $2$ 条出边（要么是一条带字符标号的非空出边，要么是 $1$ 或 $2$ 条 $\\varepsilon$ 出边）；\n' +
      '3. **线性状态数上界**：每遇到 $1$ 个字符或运算符最多新增 $2$ 个状态（连接运算甚至会合并消除 $1$ 个状态），因此 $N(r)$ 的状态总数严格满足 $|S| \\le 2 \\cdot |r|$（与正规式长度呈线性关系，结构非常规整）。',
    keyPoints: [
      '准确描述 ε、a、r|s、rs（终初合一点）和 r*（四条 ε 弧）的归纳拼装规则',
      '单初态（无入边）、单终态（无出边）、每节点出度至多为 2',
      '状态数至多为正规式长度（符号加运算符数）的 2 倍',
    ],
  },
  {
    id: 'comp-03-q20',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '讲义思考题',
    category: '有限自动机转正规式',
    kind: 'open',
    question:
      '如何利用“状态消去法（State Elimination）”将一个有限自动机反向转换为等价的正规式？请说明：(1) 对初态与终态进行规范预处理的必要步骤；(2) 消去某个中间状态 $q_k$ 时，任意前驱 $q_i$ 到后继 $q_j$ 的边权更新公式；(3) 为什么实际应用中需要合并平行边并尽量先消去度数小的节点？',
    relatedKnowledge: [
      {
        title: '有限自动机与正规式的双向等价',
        summary:
          'Thompson 法完成 Regex → NFA，子集构造完成 NFA → DFA，而状态消去法完成 FA → Regex，从而闭环证明两者表达能力完全等价（Kleene 定理）。',
        linkLabel: '复习第 03 讲',
        linkHref: '/compiler/03-lexical/',
      },
    ],
    thinkingGuide: [
      '第一步：强调预处理（构造无入边的超级初态 $s_{new}$ 和无出边的超级终态 $f_{new}$，并把同起点终点的平行边合并为 $R_1 \\mid R_2$）。',
      '第二步：写出核心消去替换式 $R_{ij}^{\\text{new}} = R_{ij} \\mid R_{ik} (R_{kk})^* R_{kj}$，注意别漏掉原有的直连边 $R_{ij}$ 与 $q_k$ 的自环 $R_{kk}^*$。',
      '第三步：说明化简表达式与节点消除顺序对减小膨胀的重要性。',
    ],
    referenceAnswer:
      '### (1) 图结构规范预处理\n' +
      '在消去中间状态之前，将自动机转换为只含“无入边唯一初态”和“无出边唯一终态”的广义 NFA（GNFA）：\n' +
      '1. 引入新初态 $s_{\\text{new}}$，向原初态集中的每个状态引出一条 $\\varepsilon$ 边；\n' +
      '2. 引入新终态 $f_{\\text{new}}$，从原终态集中的每个状态引出一条 $\\varepsilon$ 边指向 $f_{\\text{new}}$；\n' +
      '3. 若任意两点之间存在多条同向平行边（标记为 $r_1, r_2$），合并为单条边标记为 $r_1 \\mid r_2$。\n\n' +
      '### (2) 消去中间状态 $q_k$ 的核心边权更新公式\n' +
      '逐一挑选除 $s_{\\text{new}}$ 和 $f_{\\text{new}}$ 外的中间状态 $q_k$ 进行消除。对于任意能经 $q_k$ 联通的节点对 $(q_i, q_j)$（其中 $q_i \\to q_k$ 边权为 $R_{ik}$，$q_k$ 自环为 $R_{kk}$，$q_k \\to q_j$ 边权为 $R_{kj}$，原直连边为 $R_{ij}$；若缺边则视为 $\\varnothing$）：\n' +
      '$$R_{ij}^{\\prime} = R_{ij} \\mid R_{ik} \\left(R_{kk}\\right)^* R_{kj}$$\n' +
      '（若某条涉及路径为 $\\varnothing$，利用 $\\varnothing \\cdot r = \\varnothing$ 与 $\\varnothing^* = \\varepsilon$ 简化即可。）删除状态 $q_k$ 及其相连边，重复直至图中仅剩 $s_{\\text{new}}$ 与 $f_{\\text{new}}$，两者之间边上的复合表达式即为所求等价正规式。\n\n' +
      '### (3) 平行边合并与消去顺序的意义\n' +
      '每轮消去都把已有正规式再做选择与连接拼接，表达式长度可能随步骤指数增长；每次更新后立即合并平行边并利用代数定律（如 $\\varepsilon r = r$、$r \\mid \\varnothing = r$）化简，同时优先消去入度与出度乘积最小的节点，可以最大程度抑制公式膨胀，得到最紧凑的正规式。',
    keyPoints: [
      '添加无入边超初态 s_new 与无出边超终态 f_new（分别用 ε 弧衔接原初终态）',
      '给出正确状态消去更新公式 R\'_ij = R_ij | R_ik (R_kk)* R_kj',
      '消去前后合并平行边并做正规式代数化简以防公式膨胀',
    ],
  },
  {
    id: 'comp-03-q21',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '讲义思考题',
    category: 'LEX 三段结构与内部机理',
    kind: 'open',
    question:
      '词法分析程序自动生成工具 LEX / Flex 大幅提升了编译器开发效率。请详细说明：(1) LEX 源文件（`.l`）的三段式结构及各部分职能；(2) LEX 编译器内部是如何把多条带动作的正则模式编译成一个高性能 C 语言扫描函数 `yylex()` 的？',
    relatedKnowledge: [
      {
        title: 'LEX/Flex 工具链流水线',
        summary:
          'LEX 将正则规则集合合并成统一 NFA，再确定化并最小化生成二维状态跳转数组与驱动代码 `yylex()`。',
        linkLabel: '复习第 03 讲',
        linkHref: '/compiler/03-lexical/',
      },
      {
        title: '词法构建流程图',
        summary:
          '直观对照从 `.l` 规则文件到可编译 C 文件 `lex.yy.c` 的转换流水线。',
        linkLabel: '查看流程图集',
        linkHref: '/compiler/review/03-flowcharts/',
      },
    ],
    thinkingGuide: [
      '第一步：按 `%%` 分隔符写出 LEX 三段名（定义段、规则与动作段、用户代码段），点出 `%{ ... %}` 与正则宏定义的作用。',
      '第二步：顺着“单条正则转 NFA -> 新初态 ε 合并成大 NFA（保留各自终态绑定的 C 动作编号）-> 子集构造确定化 -> 最小化（合并等效状态但保留同一规则优先级判定）-> 生成表驱动 `yylex()`”完整梳理内部管道。',
    ],
    referenceAnswer:
      '### (1) LEX 的三段式源文件结构\n' +
      'LEX 源程序以连续两个百分号 `%%` 作为段落分隔符：\n' +
      '```text\n' +
      '声明与定义段   （%{ C声明/头文件 %} 以及正则名字定义，如 digit [0-9]）\n' +
      '%%\n' +
      '识别规则与动作段（若干 "正规式模式  { 匹配后执行的 C 语言动作代码 }"）\n' +
      '%%\n' +
      '用户辅助代码段 （供动作调用的自定义 C 函数及 main/yywrap 等例程）\n' +
      '```\n\n' +
      '### (2) LEX 内部编译实现机理\n' +
      '1. **单规则转 NFA**：展开定义段宏，利用 Thompson 算法将每条规则 $P_i$ 转换为各自的 NFA $N(P_i)$，并在其唯一终态上绑定对应的规则序号 $i$ 及语义动作 $A_i$；\n' +
      '2. **联合为统一 NFA**：新建全局总初态 $s_0$，从 $s_0$ 向每一个 $N(P_i)$ 的初态连出 $\\varepsilon$ 边，组成可并行匹配所有词法规则的联合 NFA（注意不要合并各分规则的终态，以区分究竟命中了哪条动作）；\n' +
      '3. **子集构造确定化**：对该联合 NFA 执行子集构造法得到等价 DFA；若某个 DFA 状态子集同时包含多条规则的终态，则依据规则声明先后顺序绑定优先级最高的那条规则；\n' +
      '4. **DFA 状态最小化**：在严格区分“对应不同规则动作的终态”的前提下（即初始划分须把绑定不同动作的终态各自划入不同初始组），运行类 Hopcroft 划分最小化状态数；\n' +
      '5. **表驱动代码生成**：将最简 DFA 的状态转移矩阵、字符等价类压缩表与各终态对应的 C `switch-case` 动作块写入 `lex.yy.c`，由通用驱动循环 `yylex()` 运行扫描。',
    keyPoints: [
      '精准列出声明定义段、%%、规则动作段、%%、用户 C 代码段三段结构',
      '说明联合 NFA（新初态 ε 连接各模式 NFA 并各自保留动作标号）-> 子集构造 -> 最小化（按动作区分终态组）-> 生成状态转移表与 yylex() 的完整机理',
    ],
  },
  {
    id: 'comp-03-q22',
    course: 'compiler',
    chapterSlug: '03-lexical',
    chapterTitle: CHAPTER_TITLE_MAP['03-lexical'],
    source: '讲义思考题',
    category: '最长匹配与优先匹配',
    kind: 'open',
    question:
      '在使用 LEX 或手写 DFA 扫描输入流时，经常会同时命中多条词法规则（例如输入 `if8` 的前缀 `if` 匹配关键字 `if`，但整个串匹配标识符；输入 `if` 本身既匹配关键字 `if` 又匹配标识符；输入 `>=` 的首字符 `>` 匹配大于号）。请说明 LEX 是遵循哪两条规则消除匹配冲突的？为落实第一条规则，运行时驱动器在发现当前字符无路可走时应如何执行状态回溯？',
    relatedKnowledge: [
      {
        title: 'LEX 冲突消歧两条铁律',
        summary:
          '第一优先“最长前缀原则（Longest Match）”；长度相同时第二优先“顺序靠前原则（Rule Priority）”。',
        linkLabel: '复习第 03 讲',
        linkHref: '/compiler/03-lexical/',
      },
      {
        title: '高频词法陷阱剖析',
        summary:
          '理解为什么必须记录“最近一次经过的接受态及输入位置”，从而避免遇到 `>=` 或 `12.e+x` 时错误停机。',
        linkLabel: '查看易错坑总结',
        linkHref: '/compiler/review/04-pitfalls/',
      },
    ],
    thinkingGuide: [
      '第一步：明确并解释“最长匹配优先（Longest Match）”与“先写规则优先（First Rule Priority）”这两条消歧规则及各自解决的案例（`if8`、`>=` vs `if`）。',
      '第二步：描述运行时 DFA 驱动器的“贪心前瞻 + 历史接受位置回退”机制（`lastAcceptState` 与 `lastAcceptPos`）。',
    ],
    referenceAnswer:
      '### 1. LEX 的两条核心消歧原则\n' +
      '1. **最长前缀优先（Longest Match / Maximal Munch）**：总是选择能够从当前起始位置匹配出**最长词素**的那条规则。例如对输入 `if8`，匹配关键字 `if` 长度为 $2$，而匹配标识符 `[a-z][a-z0-9]*` 长度为 $3$，故必须整体识别为标识符 `if8`；同理 `>=` 优先匹配双字符关系算符而非拆成 `>` 与 `=`。\n' +
      '2. **规则顺序优先（优先匹配在前的规则）**：当多条规则匹配到的最长前缀长度**完全相等**时，选择在 `.l` 文件规则段中**声明位置最靠前**的那一条规则。因此关键字规则（如 `if`）必须写在通用标识符规则之前，才能让独立的 `if` 命中关键字而非标识符。\n\n' +
      '### 2. 实现“最长匹配”的 DFA 运行时回退机制\n' +
      '为了找到最长匹配前缀，DFA 在经过一个接受态时**不能立即停机**（否则 `if8` 读到 `f` 就会提前按 `if` 截断），而必须贪心继续向前试探：\n' +
      '1. 在扫描循环中，每当进入某个接受态，便用两个变量记录：`lastAcceptState = currentState` 与 `lastAcceptPos = forwardPtr`（记下最新合法终态及对应的输入指针位置）；\n' +
      '2. 继续读取字符向下转移，直到下一字符没有转移（进入死状态/错误）或到达输入末尾 `EOF`；\n' +
      '3. 若此前曾经过接受态（`lastAcceptState != NONE`），将前瞻指针 `forwardPtr` **精确回退**到 `lastAcceptPos`，截取 `[lexemeBegin, lastAcceptPos]` 作为最终词素并执行 `lastAcceptState` 绑定的高优先级动作；若从未经过任何接受态，则报告词法错误并按单字符跳过/恢复。',
    keyPoints: [
      '第一原则最长前缀匹配优先（解决 if8、>= 等前缀重叠）；第二原则同长度时按规则书写顺序靠前优先（解决关键字 vs 标识符）',
      '驱动器在经过接受态时记录 lastAcceptState 与位置并继续贪心探测，遇死状态再回退至最近接受点',
    ],
  },

  // ============================================================================
  // 第 04 章：04. 形式文法与语法树
  // ============================================================================
  {
    id: 'comp-04-q01',
    course: 'compiler',
    chapterSlug: '04-grammar-intro',
    chapterTitle: CHAPTER_TITLE_MAP['04-grammar-intro'],
    source: '课程精讲自测',
    category: '形式文法核心自测',
    kind: 'single',
    question:
      '关于正规语言（Regular Language）与上下文无关语言（Context-Free Language, CFL）的本质区别，为什么有限自动机无法识别像 $L = \\{ a^n b^n \\mid n \\ge 1 \\}$ 这类对称嵌套语言而必须引入下推自动机（PDA）与上下文无关文法（CFG）？',
    options: [
      '正规语言能识别任意深度的对称嵌套结构（如 $a^n b^n$），但因为正规式语法不支持“或”逻辑运算，所以无法处理分支选择结构。',
      '有限自动机（DFA / NFA）仅有有限个状态寄存器、缺乏外部无限记忆栈机制，根据泵引理在面对任意深度 $n$ 的对称嵌套匹配时必然发生状态回绕从而丢失计数；而下推自动机（PDA）与 CFG 通过引入无限后进先出（LIFO）栈克服了这一缺陷。',
      '任何上下文无关文法（CFG）都可以直接用简单的正则表达式（Regex）等价表达，只是词法分析器缓冲区长度受限才划分出语法分析阶段。',
      '上下文无关文法只允许自底向上分析、有限自动机只能自顶向下扫描，且二义性文法是指非终结符个数超过了终结符个数的文法。',
    ],
    answer: 1,
    explanation:
      '选项 B 正确：依据泵引理（Pumping Lemma），有限自动机仅有固定常数的有限个状态，无法精确记录任意增长的正整数计数 $n$；而下推自动机（PDA）配备了容量无限的后进先出（LIFO）栈，每读一个 $a$ 入栈、读一个 $b$ 出栈即可精确匹配 $a^n b^n$，其对应的形式文法正是上下文无关文法（CFG）。选项 A 错误，正规式完全支持选择运算 `|`，且绝对不能识别 $a^n b^n$；选项 C 错误，Chomsky 2 型文法（CFG）表达能力严格包含 3 型（正规文法）；选项 D 错误，二义性文法的定义是存在某句子拥有两棵或以上不同的语法分析树，与分析方向或符号个数无关。',
    relatedKnowledge: [
      {
        title: 'Chomsky 谱系与自动机存储模型',
        summary:
          '3 型（正规文法）↔ 有限自动机（无外置存储）；2 型（CFG）↔ 下推自动机（后进先出栈）；1 型 ↔ 线性有界自动机；0 型 ↔ 图灵机。',
        linkLabel: '复习第 04 讲',
        linkHref: '/compiler/04-grammar-intro/',
      },
      {
        title: '高频易错概念辨析',
        summary:
          '区分泵引理局限性、上下文无关性与二义性的精确数学定义。',
        linkLabel: '查看易错坑总结',
        linkHref: '/compiler/review/04-pitfalls/',
      },
    ],
  },
  {
    id: 'comp-04-q02',
    course: 'compiler',
    chapterSlug: '04-grammar-intro',
    chapterTitle: CHAPTER_TITLE_MAP['04-grammar-intro'],
    source: '课件随堂测试',
    category: '句型与句子推导证明',
    kind: 'open',
    question:
      '已知表达式文法 $G(E)$ 如下：\n\n$$E \\to i \\mid E + E \\mid E * E \\mid (E)$$\n\n试证明字符串 `(i*i+i)` 是文法 $G(E)$ 的一个合法句子，分别写出一个最左推导序列和一个最右推导序列；进一步说明该文法是否具有二义性并给出依据。',
    relatedKnowledge: [
      {
        title: '句型、句子与推导顺序',
        summary:
          '从开始符号 $S$ 经 $0$ 步或多步推导得到的串称为句型，仅由终结符组成的句型才是文法的句子。',
        linkLabel: '复习第 04 讲',
        linkHref: '/compiler/04-grammar-intro/',
      },
    ],
    thinkingGuide: [
      '第一步：明确“证明某串是句子”需同时满足两条：由开始符号 $E$ 可多步推导出该串（$E \\Rightarrow^+ (i*i+i)$），且该串全部由终结符组成。',
      '第二步：写最左推导（每次严格替换当前句型中最左边的非终结符）与最右推导（每次严格替换最右边的非终结符）。',
      '第三步：检查是否存在第二种不同嵌套方式推导出 `(i*i+i)`（如先展开 `*` 再展开 `+` vs 先展开 `+` 再展开 `*`），从而判定二义性。',
    ],
    referenceAnswer:
      '### 1. 合法句子证明（推导序列）\n' +
      '- **最左推导序列**（每步严格替换最左非终结符）：\n' +
      '  $$E \\Rightarrow (E) \\Rightarrow (E + E) \\Rightarrow (E * E + E) \\Rightarrow (i * E + E) \\Rightarrow (i * i + E) \\Rightarrow (i * i + i)$$\n' +
      '- **最右推导（规范推导）序列**（每步严格替换最右非终结符）：\n' +
      '  $$E \\Rightarrow (E) \\Rightarrow (E + E) \\Rightarrow (E + i) \\Rightarrow (E * E + i) \\Rightarrow (E * i + i) \\Rightarrow (i * i + i)$$\n' +
      '由于我们有 $E \\Rightarrow^+ (i*i+i)$，且串 `(i*i+i)` 全部由文法终结符集 $V_T = \\{i, +, *, (, )\\}$ 中的终结符构成（不含任何非终结符 $E$），根据定义 $(i*i+i) \\in L(G(E))$，故它是文法 $G(E)$ 的一个合法句子。\n\n' +
      '### 2. 文法二义性判定\n' +
      '**该文法具有二义性**。对于同一个句子 `(i*i+i)`，除了上述对应 `(i*i)+i` 结合结构的最左推导外，还存在另一条对应 `i*(i+i)` 结合结构的**不同最左推导**：\n' +
      '$$E \\Rightarrow (E) \\Rightarrow (E * E) \\Rightarrow (i * E) \\Rightarrow (i * E + E) \\Rightarrow (i * i + E) \\Rightarrow (i * i + i)$$\n' +
      '两条不同的最左推导对应两棵不同结构的语法分析树（一个先算乘法、一个先算加法），因此 $G(E)$ 是二义性文法。',
    keyPoints: [
      '从开始符号 E 正确写出到达 (i*i+i) 的最左推导与最右推导序列',
      '点明 (i*i+i) 全由终结符构成且可从 E 导出，满足句子的严格定义',
      '通过 (i*i)+i 与 i*(i+i) 两种不同最左推导/语法树说明该文法具有二义性',
    ],
  },
  {
    id: 'comp-04-q03',
    course: 'compiler',
    chapterSlug: '04-grammar-intro',
    chapterTitle: CHAPTER_TITLE_MAP['04-grammar-intro'],
    source: '课件随堂测试',
    category: '自底向上可归约串',
    kind: 'single',
    question: '在自底向上的语法分析中，以下哪一项准确对应了句法意义上的“可归约串”？',
    options: ['任意连续出现的单词序列', '短语（在规范归约中具体为句柄）'],
    answer: 1,
    explanation:
      '选项 B 正确：任意连续出现的单词序列并不一定构成合法的语法单位（例如 `a + *` 或横跨两棵独立子树的碎片）；只有能由某一个非终结符推导出、构成完整句法单元的子串才是“短语”，可以进行有意义的归约操作（而规范归约每一步精准归约的则是句型的句柄，即最左直接短语）。',
  },
  {
    id: 'comp-04-q04',
    course: 'compiler',
    chapterSlug: '04-grammar-intro',
    chapterTitle: CHAPTER_TITLE_MAP['04-grammar-intro'],
    source: '课件随堂测试',
    category: '短语与直接短语辨析',
    kind: 'open',
    question:
      '考虑表达式文法 $G(E)$：\n\n$$E \\to T \\mid E + T$$\n$$T \\to F \\mid T * F$$\n$$F \\to (E) \\mid i$$\n\n对于该文法的句型 `i_1 * i_2 + i_3`（下标仅用于区分同形位置），请找出：\n(1) 该句型的全部短语；\n(2) 该句型的全部直接短语与句柄；\n(3) 分别写出支撑每个短语判定的对应推导式。',
    relatedKnowledge: [
      {
        title: '短语、直接短语与句柄判定准则',
        summary:
          '先画出该句型的语法分析树，则：任一内部节点为根的子树边缘串都是短语；高度恰好为 2 的极小子树边缘串是直接短语；最左侧的直接短语是句柄。',
        linkLabel: '复习第 04 讲',
        linkHref: '/compiler/04-grammar-intro/',
      },
    ],
    thinkingGuide: [
      '第一步：根据规则构造 `i_1 * i_2 + i_3` 的唯一语法树（根节点 $E$ 分出 $E + T$，左侧 $E \\to T \\to T * F \\to F * F \\to i_1 * i_2$，右侧 $T \\to F \\to i_3$）。',
      '第二步：逐个枚举所有高度 $\\ge 2$ 的子树，列出其叶边缘子串作为全部短语，注意不要漏掉跨乘号的组合 `i_1 * i_2` 和整串自身 `i_1 * i_2 + i_3`。',
      '第三步：筛选只有一步直接产生式（树高为 2）的子树边缘得到直接短语，取最左边的一个作为句柄。',
    ],
    referenceAnswer:
      '### 1. 构造句型 `i_1 * i_2 + i_3` 的语法分析树\n' +
      '```text\n' +
      '          E\n' +
      '       /  |  \\\n' +
      '      E   +   T\n' +
      '      |       |\n' +
      '      T       F\n' +
      '    / | \\     |\n' +
      '   T  *  F    i_3\n' +
      '   |     |\n' +
      '   F     i_2\n' +
      '   |\n' +
      '  i_1\n' +
      '```\n\n' +
      '### 2. 全部短语及对应推导依据\n' +
      '按树中所有非叶子子树自底向上枚举，共有 **5 个** 不同的短语：\n' +
      '1. **`i_1`**：由 $E \\Rightarrow^* F * i_2 + i_3$ 且 $F \\Rightarrow i_1$（亦可相对于左侧 $T$ 或左侧 $E$）；\n' +
      '2. **`i_2`**：由 $E \\Rightarrow^* i_1 * F + i_3$ 且 $F \\Rightarrow i_2$；\n' +
      '3. **`i_3`**：由 $E \\Rightarrow^* i_1 * i_2 + F$ 且 $F \\Rightarrow i_3$（亦可相对于右侧 $T$）；\n' +
      '4. **`i_1 * i_2`**：由 $E \\Rightarrow^* T + i_3$ 且 $T \\Rightarrow^* i_1 * i_2$（亦可由 $E \\Rightarrow E + T \\Rightarrow^* E + i_3$ 且 $E \\Rightarrow^* i_1 * i_2$）；\n' +
      '5. **`i_1 * i_2 + i_3`**：由 $E \\Rightarrow E$ 且 $E \\Rightarrow^+ i_1 * i_2 + i_3$。\n\n' +
      '### 3. 直接短语与句柄\n' +
      '- **全部直接短语**：仅对应一步直接产生式 $F \\to i$（高度为 2 的极小子树）的叶子边缘，即 **`i_1`**、**`i_2`**、**`i_3`**。\n' +
      '  （注意 `i_1 * i_2` 的生成需要经过多层推导而非单条 $T \\to i_1 * i_2$，因此它是短语但**不是**直接短语。）\n' +
      '- **句柄**：句型中最左侧的直接短语，即 **`i_1`**。',
    keyPoints: [
      '完整找出 5 个短语：i_1, i_2, i_3, i_1 * i_2, i_1 * i_2 + i_3',
      '正确找出 3 个直接短语：i_1, i_2, i_3，并明确句柄是最左直接短语 i_1',
      '能写出每个短语相对于特定非终结符的推导关系 S =>* αAδ 且 A =>+ β',
    ],
  },
  {
    id: 'comp-04-q05',
    course: 'compiler',
    chapterSlug: '04-grammar-intro',
    chapterTitle: CHAPTER_TITLE_MAP['04-grammar-intro'],
    source: '课件随堂测试',
    category: '算符优先分析与语法树',
    kind: 'single',
    question: '判断正误：“对于一个上下文无关文法的句子来说，它的算符优先分析（Operator-Precedence Parsing）过程得到的结果就是严格对应的语法分析树。”',
    options: ['正确', '错误'],
    answer: 1,
    explanation:
      '选项 B（错误）正确：算符优先分析并不是严格按照“句柄”进行规范归约，而是每次按终结符算符之间的优先关系寻找“最左素短语”进行归约；在实际归约过程中，它往往忽略单产生式链（如 $E \\to T \\to F$），只关心非终结符之间的运算优先级骨架，因此得到的分析树往往与严格文法推导出来的语法树形状不同（缺少链式中间节点），甚至有可能将某些不符合原句法的错误串归约通过。',
  },
  {
    id: 'comp-04-q06',
    course: 'compiler',
    chapterSlug: '04-grammar-intro',
    chapterTitle: CHAPTER_TITLE_MAP['04-grammar-intro'],
    source: '经典综合大题',
    category: '语法树、短语、直接短语与句柄',
    kind: 'open',
    question:
      '给定表达式文法 $G[E]$：\n\n$$E \\to E + T \\mid T$$\n$$T \\to T * F \\mid F$$\n$$F \\to (E) \\mid i$$\n\n试证明 $i_1 * (i_2 + i_3)$ 是合法句子，并针对该文法的句型 `E + T * (i_2 + i_3)` 完成以下四项分析：\n(1) 写出到达该句型的推导序列并画出语法分析树；\n(2) 指出该句型的所有短语；\n(3) 指出该句型的所有直接短语（简单短语），并解释为什么句首的 `E` 不是直接短语；\n(4) 指出该句型的句柄。',
    relatedKnowledge: [
      {
        title: '句型语法树与句柄秒杀法',
        summary:
          '句型中保留的非终结符叶子（如本例句首的 `E` 与中间的 `T`）是树叶而非内部非叶子子树根节点，切忌误判为直接短语！',
        linkLabel: '查看经典大题库',
        linkHref: '/compiler/review/05-classic-problems/',
      },
      {
        title: '易错坑：句型残留非终结符',
        summary:
          '短语和直接短语必须对应“展开过的子树”，未被展开的叶子非终结符自身绝对不是短语或直接短语。',
        linkLabel: '查看易错坑总结',
        linkHref: '/compiler/review/04-pitfalls/',
      },
    ],
    thinkingGuide: [
      '第一步：先用规范推导写出 `i_1 * (i_2 + i_3)` 的证明序列，以及从 `E` 推导到未完全终结化句型 `E + T * (i_2 + i_3)` 的推导步骤。',
      '第二步：画出 `E + T * (i_2 + i_3)` 的语法树，注意左侧分支 `E` 与乘号左侧分支 `T` 直接停留在树叶层，不再往下展开！',
      '第三步：逐个扫描所有“非叶子内部子树”列出 6 个不同短语，再筛选只有一步产生式直达叶子的高度为 2 的子树得出直接短语和句柄。',
    ],
    referenceAnswer:
      '### 0. 句子合法性证明\n' +
      '从开始符号 $E$ 出发推导 $i_1 * (i_2 + i_3)$：\n' +
      '$$E \\Rightarrow T \\Rightarrow T * F \\Rightarrow F * F \\Rightarrow i_1 * F \\Rightarrow i_1 * (E) \\Rightarrow i_1 * (E + T) \\Rightarrow i_1 * (T + T) \\Rightarrow i_1 * (F + T) \\Rightarrow i_1 * (i_2 + T) \\Rightarrow i_1 * (i_2 + F) \\Rightarrow i_1 * (i_2 + i_3)$$\n' +
      '全串均为终结符，故 $i_1 * (i_2 + i_3) \\in L(G[E])$ 是合法句子。\n\n' +
      '### (1) 句型 `E + T * (i_2 + i_3)` 的推导与语法分析树\n' +
      '推导路径：\n' +
      '$$E \\Rightarrow E + T \\Rightarrow E + T * F \\Rightarrow E + T * (E) \\Rightarrow E + T * (E + T) \\Rightarrow E + T * (T + T) \\Rightarrow E + T * (F + T) \\Rightarrow E + T * (i_2 + T) \\Rightarrow E + T * (i_2 + F) \\Rightarrow E + T * (i_2 + i_3)$$\n\n' +
      '语法分析树如下：\n' +
      '```text\n' +
      '         E0\n' +
      '      /  |  \\\n' +
      '    E1   +   T1\n' +
      '          /  |  \\\n' +
      '         T2  *   F1\n' +
      '               / | \\\n' +
      '              (  E2  )\n' +
      '               / | \\\n' +
      '              E3 + T3\n' +
      '              |    |\n' +
      '              T4   F3\n' +
      '              |    |\n' +
      '              F2   i_3\n' +
      '              |\n' +
      '             i_2\n' +
      '```\n\n' +
      '### (2) 所有短语（全部非叶子子树边缘串）\n' +
      '- 以 $F_2$（以及 $T_4, E_3$）为根的子树边缘串：`i_2`\n' +
      '- 以 $F_3$（以及 $T_3$）为根的子树边缘串：`i_3`\n' +
      '- 以 $E_2$ 为根的子树边缘串：`i_2 + i_3`\n' +
      '- 以 $F_1$ 为根的子树边缘串：`(i_2 + i_3)`\n' +
      '- 以 $T_1$ 为根的子树边缘串：`T * (i_2 + i_3)`\n' +
      '- 以树根 $E_0$ 为根的子树边缘串：`E + T * (i_2 + i_3)`\n' +
      '故全部不同短语集合为：`{ i_2, i_3, i_2 + i_3, (i_2 + i_3), T * (i_2 + i_3), E + T * (i_2 + i_3) }`（共 6 个）。\n\n' +
      '### (3) 所有直接短语及对 `E` 的辨析\n' +
      '寻找树高恰好为 2（只经一步产生式直接推导出叶子节点）的子树：\n' +
      '- $F_2 \\to i_2$ $\\implies$ **`i_2` 是直接短语**；\n' +
      '- $F_3 \\to i_3$ $\\implies$ **`i_3` 是直接短语**。\n' +
      '- **为什么句首的 `E`（即节点 $E_1$）不是直接短语？**\n' +
      '  观察根节点 $E_0$，其直接子节点是 `E1 + T1`，说明产生式右部是完整的 `E + T`，而不是单独的 `E`；节点 $E_1$ 在当前句型中只是一个**未被展开的叶子节点**，文法中不存在也不存在对应子树能把某非终结符展开成叶串 `E`（且 `E1` 自身不是一棵高度 $\\ge 2$ 的子树）。同理，乘法左侧的 `T`（$T_2$）也不是短语或直接短语。\n\n' +
      '### (4) 该句型的句柄\n' +
      '句柄为句型中**最左侧的直接短语**。在直接短语集合 `{ i_2, i_3 }` 中处于最左的是 `i_2`，故**句柄为 `i_2`**。',
    keyPoints: [
      '正确证明 i_1 * (i_2 + i_3) 并画出 E + T * (i_2 + i_3) 的规范语法分析树（E1 与 T2 止于叶层）',
      '全部 6 个短语：i_2, i_3, i_2 + i_3, (i_2 + i_3), T * (i_2 + i_3), E + T * (i_2 + i_3)',
      '全部 2 个直接短语：i_2, i_3；能清晰阐明为何未展开的叶符号 E 和 T 不是短语/直接短语',
      '准确确定唯一句柄为最左直接短语 i_2',
    ],
  },
  {
    id: 'comp-04-q07',
    course: 'compiler',
    chapterSlug: '04-grammar-intro',
    chapterTitle: CHAPTER_TITLE_MAP['04-grammar-intro'],
    source: '讲义思考题',
    category: '形式文法四元组与语言概念',
    kind: 'open',
    question:
      '(1) 写出形式文法四元组 $G = (V_N, V_T, P, S)$ 各个分量的精确定义与数学约束；(2) 结合直接推导、最左推导与最右推导，严格辨析“句型（Sentential Form）”、“句子（Sentence）”和“文法产生的语言 $L(G)$”三者之间的包含与边界关系。',
    relatedKnowledge: [
      {
        title: '形式文法四元组与推导体系',
        summary:
          '掌握 $V_N \\cap V_T = \\varnothing$、规范推导（最右推导）与归约的互逆关系，以及 $L(G)$ 的集合定义。',
        linkLabel: '复习第 04 讲',
        linkHref: '/compiler/04-grammar-intro/',
      },
      {
        title: '核心概念对比',
        summary:
          '快速对比句型 vs 句子、最左推导 vs 最右推导、Chomsky 四类文法的产生式限制。',
        linkLabel: '查看概念汇总',
        linkHref: '/compiler/review/02-concepts/',
      },
    ],
    thinkingGuide: [
      '第一步：列举四元组各集合是非空有限还是不交，重点标明 $V_N \\cap V_T = \\varnothing$、$S \\in V_N$ 及产生式左部必含至少一个非终结符。',
      '第二步：用符号集 $(V_N \\cup V_T)^*$ 与 $V_T^*$ 精准区分句型和句子（包含 $0$ 步推导 $S \\Rightarrow^* S$ 也是句型，而句子必须全部是终结符）。',
      '第三步：定义最左推导和最右推导（规范推导），说明二者仅在推导替换次序上不同，最终生成的语言集 $L(G)$ 完全等价。',
    ],
    referenceAnswer:
      '### (1) 形式文法四元组 $G = (V_N, V_T, P, S)$\n' +
      '- **$V_N$（非终结符集）**：非空有限的语法变量集合，代表不同层级的语法范畴（如 `<表达式>`、`<语句>`）；\n' +
      '- **$V_T$（终结符集）**：非空有限的基本符号集合（即词法分析输出的 Token 类别），满足 $V_N \\cap V_T = \\varnothing$，且令文法词汇表 $V = V_N \\cup V_T$；\n' +
      '- **$P$（产生式规则集）**：非空有限的重写规则 $\\alpha \\to \\beta$ 集合，其中一般要求 $\\alpha \\in V^+$ 至少含有一个非终结符，而 $\\beta \\in V^*$（在上下文无关文法中进一步要求左部只能是单个非终结符 $A \\in V_N$）；\n' +
      '- **$S$（开始符号）**：唯一指定的目标非终结符，$S \\in V_N$，代表整个程序或文法的最高层语法单元。\n\n' +
      '### (2) 推导、句型、句子与语言\n' +
      '- **最左推导 vs 最右推导**：在每次直接推导 $\\gamma A \\delta \\Rightarrow \\gamma \\beta \\delta$ 中，总是优先替换当前串中最左边的非终结符称为**最左推导**（与自顶向下 LL 分析对应）；总是优先替换最右边的非终结符称为**最右推导**，也称**规范推导**（其逆过程正是自底向上 LR 的规范归约）。\n' +
      '- **句型（Sentential Form）**：若 $S \\Rightarrow^* \\alpha$ 且 $\\alpha \\in (V_N \\cup V_T)^*$，则称 $\\alpha$ 是文法 $G$ 的一个句型（句型中**允许混杂非终结符与终结符**，包含开始符号 $S$ 自身与空串）。\n' +
      '- **句子（Sentence）**：若 $S \\Rightarrow^* w$ 且 $w \\in V_T^*$（即**完全不含任何非终结符**、纯由终结符构成的句型），则称 $w$ 为文法 $G$ 的一个句子。可见“句子必是句型，但句型不一定是句子”。\n' +
      '- **文法的语言 $L(G)$**：由 $G$ 所能推导出的全体句子构成的集合：\n' +
      '  $$L(G) = \\{ w \\in V_T^* \\mid S \\Rightarrow^+ w \\ \\text{或}\\ S \\Rightarrow^* w \\}$$',
    keyPoints: [
      '明确 V_N ∩ V_T = ∅、S ∈ V_N 及产生式 P 的左/右部集合约束',
      '辨析句型（∈ (V_N ∪ V_T)*）与句子（∈ V_T*，句子的真包含于句型）及 L(G) 定义',
      '说明最左推导对应自顶向下、最右推导（规范推导）逆过程对应自底向上规范归约',
    ],
  },
  {
    id: 'comp-04-q08',
    course: 'compiler',
    chapterSlug: '04-grammar-intro',
    chapterTitle: CHAPTER_TITLE_MAP['04-grammar-intro'],
    source: '讲义思考题',
    category: '语法树与文法二义性消解',
    kind: 'open',
    question:
      '(1) 语法分析树与最左/最右推导之间有什么精确的等价对应关系？(2) 什么是“二义性文法（Ambiguous Grammar）”？从可计算性理论来看，一般上下文无关文法的二义性判定问题是否可解？(3) 工程实践中通常通过什么策略消除表达式优先级/结合性冲突或“悬挂 else”等典型二义性？',
    relatedKnowledge: [
      {
        title: '语法树与二义性消除技巧',
        summary:
          '二义性的消除通常通过“分层引入新非终结符（强迫优先级与结合方向）”或“在分析器表生成时显式声明优先级结合性”两类方案实现。',
        linkLabel: '复习第 04 讲',
        linkHref: '/compiler/04-grammar-intro/',
      },
    ],
    thinkingGuide: [
      '第一步：说明语法树隐藏了推导步骤中的替换先后顺序，每棵语法树都唯一对应一条最左推导与一条最右推导。',
      '第二步：用“存在某句拥有至少两棵不同语法树（等价于两条不同最左或两条不同最右推导）”严格定义二义性，并点明“一般 CFG 二义性是算法不可判定的（Undecidable）”。',
      '第三步：给出分层文法改写（`E -> E+T | T, T -> T*F | F, F -> (E) | i` 固定优先级和左结合性）与悬挂 `else` 改写/算符优先级声明方案。',
    ],
    referenceAnswer:
      '### (1) 语法分析树与推导顺序的对应关系\n' +
      '语法分析树（Parse Tree）是对推导过程的图形化抽象：它抹去了“同一树中不同兄弟分支谁先展开、谁后展开”的时间次序差异，只保留从句法根到叶子序列的归属层级结构。因此，**任何一棵确定的语法分析树，都恰好唯一对应一条最左推导序列和一条最右推导序列**。\n\n' +
      '### (2) 二义性文法定义与理论可判定性\n' +
      '- **定义**：如果一个文法中存在至少一个句子，能够为它构造出**两棵或两棵以上不同结构的语法分析树**（等价表述为：该句子存在两条不同的最左推导，或存在两条不同的最右推导），则称该文法是**二义的（Ambiguous）**。\n' +
      '- **可判定性结论**：请注意，二义性是**文法**的属性而非语言的属性（存在少量“固有二义语言”，但大多数实用二义语言都能找到等价的无二义文法）。从计算理论来说，**不存在通用算法能在有限步内对任意给定的上下文无关文法判定其是否具有二义性**（该判定问题是**不可判定的 / Undecidable**）。\n\n' +
      '### (3) 常见工程消歧策略\n' +
      '1. **按优先级与结合性对非终结符分层（重写文法）**：\n' +
      '   - 优先级越高距离树叶越近（如将 $E \\to E+E \\mid E*E$ 拆分为 $E, T, F$ 三层，使 $*$ 绑定于 $T$ 而 $+$ 绑定于 $E$）；\n' +
      '   - 用**左递归**产生式（$E \\to E + T$）强制左结合，用**右递归**强制右结合（如赋值 `=` 或幂运算 `^`）。\n' +
      '2. **划分语义子范畴消除悬挂 `else`**：将条件语句严格拆分为“完全配对语句（`Matched`）”和“悬空语句（`Open`）”，强制所有 `else` 只能嵌套在已配对块外层从而保证就近绑定。\n' +
      '3. **利用分析器消歧指令（不改写文法）**：在 Yacc/Bison 等 LR 工具中保持简洁的二义表达式文法，而通过 `%left`、`%right`、`%nonassoc` 与规则先后约定直接指导分析表在冲突格中消解分支。',
    keyPoints: [
      '一棵语法树唯一对应一条最左推导和一条最右推导；有 ≥2 棵不同语法树的句子即判定文法二义',
      '强调一般 CFG 的二义性判定在理论上是不可判定的（Undecidable）',
      '掌握非终结符分层+左/右递归（改写优先级结合性）、Matched/Open 拆分及分析器优先级声明等消歧方案',
    ],
  },
  {
    id: 'comp-04-q09',
    course: 'compiler',
    chapterSlug: '04-grammar-intro',
    chapterTitle: CHAPTER_TITLE_MAP['04-grammar-intro'],
    source: '讲义思考题',
    category: '短语、直接短语与句柄准则',
    kind: 'open',
    question:
      '在自底向上的语法分析中：(1) 写出相对于某非终结符的“短语”、相对于某产生式的“直接短语（简单短语）”以及“句柄（Handle）”的形式化定义；(2) 如何依靠构造好的语法分析树，用“子树几何观察法”零失误找出一个句型的全部短语、全部直接短语和句柄？(3) 为什么对于无二义文法的规范句型，其句柄必然是唯一的？',
    relatedKnowledge: [
      {
        title: '语法树几何判别黄金准则',
        summary:
          '所有非叶子子树（高度≥2）边缘串 = 全部短语；高度恰为 2 的子树边缘串 = 全部直接短语；最左侧高度为 2 的子树边缘串 = 句柄。',
        linkLabel: '复习第 04 讲',
        linkHref: '/compiler/04-grammar-intro/',
      },
      {
        title: '规范句型分析易错点',
        summary:
          '区分“直接短语”与普通“短语”的高度限制，防止误把多层子树或句型中未展开的叶子非终结符算成直接短语。',
        linkLabel: '查看易错坑总结',
        linkHref: '/compiler/review/04-pitfalls/',
      },
    ],
    thinkingGuide: [
      '第一步：严格写下短语（$S \\Rightarrow^* \\alpha A \\delta$ 且 $A \\Rightarrow^+ \\beta$）、直接短语（$A \\Rightarrow \\beta$ 一步直接导出）和句柄（规范句型的最左直接短语）定义。',
      '第二步：用树高和叶节点结构翻译几何准则，特别提醒两个极易失分点（单个叶子不是短语；嵌套子树只对应普通短语而非直接短语）。',
      '第三步：由“无二义文法 $\\implies$ 唯一最右（规范）推导 $\\implies$ 唯一逆向归约步骤”说明句柄的唯一性。',
    ],
    referenceAnswer:
      '### (1) 严格形式化定义\n' +
      '令 $G$ 为文法，$S$ 为开始符号，假定 $\\alpha \\beta \\delta$ 是文法 $G$ 的一个句型：\n' +
      '- **短语（Phrase）**：若有 $S \\Rightarrow^* \\alpha A \\delta$ 且 $A \\Rightarrow^+ \\beta$（至少一步非空推导），则称 $\\beta$ 是句型 $\\alpha \\beta \\delta$ 相对于非终结符 $A$ 的短语；\n' +
      '- **直接短语（Direct / Simple Phrase）**：若有 $S \\Rightarrow^* \\alpha A \\delta$ 且直接存在产生式规则 $A \\to \\beta$（即仅经过**一步**直接推导 $A \\Rightarrow \\beta$），则称 $\\beta$ 是句型 $\\alpha \\beta \\delta$ 相对于规则 $A \\to \\beta$ 的直接短语；\n' +
      '- **句柄（Handle）**：一个句型最左边的直接短语称为该句型的句柄（严格而言，在最右推导中恰好处于最左侧、将要被逆向归约为其父节点非终结符的那个产生式右部）。\n\n' +
      '### (2) 语法树几何判别黄金准则\n' +
      '针对该句型画出语法分析树后：\n' +
      '1. **找全部短语**：找出树中**所有非叶子节点为根的子树**（即高度 $\\ge 2$ 的每棵子树），每棵子树最底端的叶子节点自左向右连成的符号串都是一个短语（注意去重；树根本身对应的整串句型也必是短语）；\n' +
      '2. **找全部直接短语**：找出所有**高度恰好为 $2$ 的极小子树**（即某个非终结符父节点的全部直接孩子都处于树叶位置，不再向下分支），其叶串就是直接短语；\n' +
      '3. **找句柄**：在上述高度为 $2$ 的极小子树中，选取在树叶从左到右排列上**位置最靠左的那一棵**，其叶串即为唯一句柄。\n\n' +
      '### (3) 句柄唯一性的原因\n' +
      '如果文法 $G$ 是无二义的，那么任何合法句子（及作为最右推导中间步骤的规范句型）所对应的语法分析树都是**唯一确定**的。对应唯一语法树的规范推导（最右推导）序列也唯一，每一步最右推导展开的都是唯一的极小子树，因此沿逆向执行规范归约时，当前句型中该被优先替换的句柄在位置与归约规则上都**必然唯一**。',
    keyPoints: [
      '准确写出短语（A =>+ β）、直接短语（A -> β 一步直达）及句柄的定义',
      '熟练表述“全部非叶子子树找短语、高度为 2 子树找直接短语、最左直接短语为句柄”的几何准则',
      '说明无二义文法规范推导的唯一性保障了规范句型句柄的唯一性',
    ],
  },
  {
    id: 'comp-04-q10',
    course: 'compiler',
    chapterSlug: '04-grammar-intro',
    chapterTitle: CHAPTER_TITLE_MAP['04-grammar-intro'],
    source: '讲义思考题',
    category: '自底向上两大核心冲突',
    kind: 'open',
    question:
      '自底向上移进-归约（Shift-Reduce）语法分析器在工作时，可能会面临哪两类核心冲突？请分别说明它们产生的根本原因、在 LR 分析自动机分析表中的具体表象，以及编译器工程（如 Yacc / Bison）中的常见消解策略。',
    relatedKnowledge: [
      {
        title: '自底向上分析两大冲突',
        summary:
          '移进-归约冲突（Shift-Reduce）与归约-归约冲突（Reduce-Reduce）反映了当前栈顶前缀与有限向前看信息不足以唯一确定句柄边界。',
        linkLabel: '复习第 04 讲',
        linkHref: '/compiler/04-grammar-intro/',
      },
      {
        title: 'LR 分析表冲突排查',
        summary:
          '可结合第 06 讲自底向上 LR 分析项目集闭包与分析表构造，进一步追踪同一状态内出现重叠动作的根因。',
        linkLabel: '预习第 06 讲 LR 分析',
        linkHref: '/compiler/06-bottom-up/',
      },
    ],
    thinkingGuide: [
      '第一步：给出两类冲突的准确名称——移进-归约冲突与归约-归约冲突。',
      '第二步：用“当前栈顶既像可归约句柄又像更长产生式前缀”解释 SR 冲突（举悬挂 `else` 为例），用“同一栈顶符号序列对应两条不同规则右部且无法用 Follow 集区分”解释 RR 冲突。',
      '第三步：描述自动机状态项（`A -> α·` 与 `B -> α·aβ` 同处一状态）及 LR 动作表同一单元格出现多重动作的表象，最后给出工程消解办法。',
    ],
    referenceAnswer:
      '### 1. 两大核心冲突的成因与自动机表象\n' +
      '1. **移进-归约冲突（Shift-Reduce Conflict, S/R 冲突）**\n' +
      '   - **产生原因**：分析器栈顶已经构成了某条产生式 $A \\to \\alpha$ 的完整右部，面临当前输入字符 $a$ 时，分析器既可以选择**立即将 $\\alpha$ 归约为 $A$**，也可以选择**先将 $a$ 移进栈中**以期凑成另一条更长的右部（例如“悬挂 `else`”遇 `else` 时，是立刻归约内层 `if` 还是把 `else` 移进配对）。\n' +
      '   - **表象**：在 LR 状态项目集中同时存在归约项目 $[A \\to \\alpha\\cdot]$（且向前看符号 $a$ 允许归约）与移进项目 $[B \\to \\beta \\cdot a \\gamma]$，导致 ACTION 表同一单元格 `[state, a]` 同时填入移进动作 `s_k` 与归约动作 `r_j`。\n' +
      '2. **归约-归约冲突（Reduce-Reduce Conflict, R/R 冲突）**\n' +
      '   - **产生原因**：分析器栈顶已形成的串同时匹配了两条不同产生式（$A \\to \\alpha$ 与 $B \\to \\beta$）的完整右部，且在当前有限向前看字符 $a$ 下两者的合法后续集发生重叠，使得分析器无法判定究竟应当归约为非终结符 $A$ 还是 $B$（例如无区分修饰的两类声明或同形空产生式共存）。\n' +
      '   - **表象**：在同一项目集内同时存在两个不同的可归约项目 $[A \\to \\alpha\\cdot]$ 与 $[B \\to \\beta\\cdot]$，导致 ACTION 表同一单元格出现两个归约指令 `r_j / r_k`（该冲突通常比 S/R 冲突更危险，往往暴露出文法结构本身存在歧义或冗余）。\n\n' +
      '### 2. 常见消解策略\n' +
      '- **改写消除二义性或延后决策**：重构重叠左因子、拆分歧义非终结符或增加向前看符号数（如 LR(1)/LALR(1) 替代 SLR(1) 利用精确 Lookahead 消除伪归约冲突）；\n' +
      '- **显式算符优先级与结合性规则**：在分析生成器（Yacc/Bison）中使用 `%left` / `%right` 声明解决表达式和悬挂 `else` 的 S/R 冲突；\n' +
      '- **工具默认仲裁规则**：Yacc/Bison 遇 S/R 冲突默认**优先选择移进（Shift）**，遇 R/R 冲突默认选择**在文法中声明靠前的产生式**（工程中应尽量消除所有未预期 R/R 冲突）。',
    keyPoints: [
      '清晰界定移进-归约冲突（SR：既能归约又可移进后续字符）与归约-归约冲突（RR：可按两条不同规则归约且前瞻集重叠）',
      '说明在 LR 自动机项目集与 ACTION 表单元格中的多重动作表象',
      '列举改写文法、增大精确向前看（LR(1)）、设置算符优先级结合性及工具默认仲裁等消除方案',
    ],
  },
];
