import React, { useMemo, useState } from 'react';
import CytoscapeCanvas from './CytoscapeCanvas';

interface PhaseInfo {
  id: string;
  /** 节点显示名 */
  label: string;
  /** 面板标题 */
  title: string;
  english: string;
  category: '需求开发' | '需求管理' | '基线';
  purpose: string;
  people: string[];
  methods: string[];
  inputs: string[];
  outputs: string[];
  pitfalls?: string[];
}

const PHASES: PhaseInfo[] = [
  {
    id: 'elicit',
    label: '1. 需求获取\n(Elicitation)',
    title: '需求获取',
    english: 'Requirements Elicitation',
    category: '需求开发',
    purpose:
      '确定待开发软件系统的用户类；通过与用户的交流、对现有系统的观察及对任务的分析，开发、捕获和修订用户的需求，把现实世界的业务痛点转化为可供分析的原始需求材料。',
    people: ['需求分析员 / 需求工程师', '各类用户（按用户类划分）', '客户与出资方', '领域专家'],
    methods: [
      '面对面用户访谈',
      '现场观察现有系统与业务流程',
      '任务分析与场景推演',
      '联合应用开发工作坊（JAD）',
      '问卷调查',
    ],
    inputs: ['商业目标与项目愿景', '组织规范、行业法规', '现有系统及其文档'],
    outputs: ['用户访谈纪要与观察手记', '按用户类整理的原始需求清单'],
    pitfalls: ['用户往往说不清楚自己真正想要什么', '不同用户类诉求相互冲突', '需求随沟通持续演变，难以一次收集完毕'],
  },
  {
    id: 'analysis',
    label: '2. 需求分析\n(Analysis)',
    title: '需求分析',
    english: 'Requirements Analysis',
    category: '需求开发',
    purpose:
      '分析用户的需求信息，按软件需求的类型分类并过滤掉非需求信息；为最终用户所看到的系统建立逻辑模型（需求模型），尽可能多地捕获现实世界语义，并确定非功能性需求与约束条件。',
    people: ['系统分析员 / 需求工程师', '领域专家', '用户代表（澄清歧义、确认模型）'],
    methods: [
      '结构化分析（数据流图 DFD、数据字典）',
      '面向对象分析（用例模型）',
      '系统边界界定（关联图）',
      '需求分类与优先级定级',
      '冲突协商与折中',
    ],
    inputs: ['原始需求记录', '业务规则条目'],
    outputs: ['系统关联图与数据流图', '用例模型', '决策表 / 决策树', '非功能需求与约束清单'],
    pitfalls: ['口头需求碎片化、歧义多', '用户类之间需求冲突需要仲裁', '非功能需求容易被遗漏'],
  },
  {
    id: 'spec',
    label: '3. 形成需求规格\n(Specification)',
    title: '形成需求规格',
    english: 'Software Requirements Specification',
    category: '需求开发',
    purpose:
      '根据收集的需求信息和逻辑模型，生成需求模型构件精确的形式化描述，编写作为用户和开发者之间协约的软件需求规格说明（SRS）及其文档。',
    people: ['需求工程师 / 分析员（执笔）', '用户方（协约一方）', '开发方（协约另一方）'],
    methods: ['标准化规格模板（如 IEEE 830）', '数据字典精确定义', '形式化 / 半形式化描述语言'],
    inputs: ['分析阶段的需求模型与图表', '质量属性要求'],
    outputs: ['软件需求规格说明书（SRS）', '数据字典（DD）'],
    pitfalls: ['自然语言描述易产生二义性', '规格粒度难以把握：过粗无法指导开发，过细侵入设计'],
  },
  {
    id: 'valid',
    label: '4. 需求验证\n(Validation)',
    title: '需求验证（确认）',
    english: 'Requirements Validation',
    category: '需求开发',
    purpose:
      '评审软件需求规格说明；通过符号执行、模拟或快速原型等途径，分析需求规格说明的正确性和可行性，确认文档真实、完整、准确地反映了客户与业务需求。',
    people: ['评审小组（用户代表、开发人员、测试人员）', '需求工程师（答疑与修订）'],
    methods: ['正式同行评审 / 审查（Inspection）', '文档走查', '符号执行与模拟', '快速原型体验验证'],
    inputs: ['SRS 初稿', '验证检查清单'],
    outputs: ['评审缺陷清单与修订记录', '各方签字确认的需求基线'],
    pitfalls: ['评审流于形式，缺陷遗留到开发期代价成倍放大', '正确性与可行性难以仅靠纸面确认'],
  },
  {
    id: 'baseline',
    label: '需求基线冻结\n(Baseline)',
    title: '需求基线',
    english: 'Requirements Baseline',
    category: '基线',
    purpose:
      '需求验证通过后，SRS 被冻结为受控需求基线：此后任何新增、删除、修改都必须走正式变更流程。基线是后续设计、开发、测试与需求管理的共同基准。',
    people: ['用户方与开发方（共同签署确认）', '项目管理人员（纳入配置管理）'],
    methods: ['评审签署冻结', '纳入配置管理（基线化）'],
    inputs: ['经评审通过的 SRS'],
    outputs: ['受控需求基线'],
  },
  {
    id: 'change',
    label: '变更控制',
    title: '需求变更控制',
    english: 'Change Control',
    category: '需求管理',
    purpose:
      '当需求发生变更时，对软件需求规格说明及需求变更实施管理：所有变更诉求必须提交正式变更请求（CR），经影响分析后由变更控制委员会裁决，严禁绕开流程私改需求。',
    people: ['变更控制委员会（CCB）', '变更提出者', '项目经理与影响分析人员'],
    methods: ['变更请求（CR）流程', '变更影响分析', 'CCB 评审裁决', '批准后重打基线'],
    inputs: ['变更请求（CR）'],
    outputs: ['CCB 裁决结论', '更新后的需求基线'],
  },
  {
    id: 'version',
    label: '版本控制',
    title: '版本控制',
    english: 'Version Control',
    category: '需求管理',
    purpose:
      '为每一版需求文档与每一条需求项赋予全局唯一的版本标识，确保跨部门团队始终基于同一版本的需求开展工作，不会误用过时文档。',
    people: ['配置管理人员', '全体需求使用者（开发、测试、用户方）'],
    methods: ['语义化版本标识（如 SRS v1.0、REQ-xxx v1.2）', '配置管理工具'],
    inputs: ['需求文档与需求项的历次修订'],
    outputs: ['带唯一版本号的需求制品'],
  },
  {
    id: 'trace',
    label: '需求跟踪',
    title: '需求跟踪',
    english: 'Requirements Traceability',
    category: '需求管理',
    purpose:
      '维护从商业目标到需求规格，再到设计、源代码与测试用例的双向可追溯链条，使每条需求的来龙去脉可查，并支撑变更的波及范围分析。',
    people: ['需求工程师（维护跟踪链）', '开发与测试人员（沿链实现与验证）'],
    methods: ['需求跟踪矩阵（RTM）', '正向 / 逆向双向追溯'],
    inputs: ['基线化需求项', '设计、代码与测试制品的关联关系'],
    outputs: ['需求跟踪矩阵（RTM）', '变更波及范围清单'],
  },
  {
    id: 'status',
    label: '状态跟踪',
    title: '需求状态跟踪',
    english: 'Status Tracking',
    category: '需求管理',
    purpose:
      '实时监控每项需求在其生命周期中的状态演变（已建议 → 已批准 → 已实现 → 已验证），为项目进度度量与量化管控提供依据。',
    people: ['项目经理（依据状态管控进度）', '需求工程师（维护状态记录）'],
    methods: ['需求生命周期状态机', '状态统计与进度度量报表'],
    inputs: ['各需求项的实现与验证进展'],
    outputs: ['需求状态分布与进度报告'],
  },
];

const CATEGORY_STYLE: Record<PhaseInfo['category'], { badge: string }> = {
  需求开发: { badge: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200' },
  需求管理: { badge: 'bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-200' },
  基线: { badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200' },
};

function buildElements() {
  const nodes = PHASES.map((p) => {
    if (p.id === 'baseline') {
      return { id: p.id, label: p.label, type: 'datastore' };
    }
    if (p.category === '需求管理') {
      return { id: p.id, label: p.label, bgColor: '#9333ea', textColor: '#ffffff', borderColor: '#7c3aed' };
    }
    return { id: p.id, label: p.label, type: 'process' };
  });

  const edges = [
    { id: 'e1', source: 'elicit', target: 'analysis', label: '原始需求' },
    { id: 'e2', source: 'analysis', target: 'spec', label: '需求模型' },
    { id: 'e3', source: 'spec', target: 'valid', label: 'SRS 初稿' },
    { id: 'e4', source: 'valid', target: 'baseline', label: '评审通过、签署冻结' },
    { id: 'e5', source: 'valid', target: 'analysis', label: '更正并减少误差', curveStyle: 'unbundled-bezier' },
    { id: 'e6', source: 'baseline', target: 'change' },
    { id: 'e7', source: 'baseline', target: 'version' },
    { id: 'e8', source: 'baseline', target: 'trace' },
    { id: 'e9', source: 'baseline', target: 'status' },
    { id: 'e10', source: 'change', target: 'baseline', label: 'CCB 批准重打基线', curveStyle: 'unbundled-bezier' },
  ];

  return { nodes, edges };
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="!mt-0 !mb-1.5 text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</h4>
      {children}
    </div>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="!m-0 list-disc space-y-1 !pl-5 text-sm text-gray-700 dark:text-gray-300">
      {items.map((item) => (
        <li key={item} className="!m-0">
          {item}
        </li>
      ))}
    </ul>
  );
}

export default function RePhaseExplorer() {
  const [selectedId, setSelectedId] = useState<string>('elicit');
  const [collapsed, setCollapsed] = useState(false);
  const elements = useMemo(buildElements, []);
  const phase = PHASES.find((p) => p.id === selectedId) ?? PHASES[0];

  const toggleButton = (className: string) => (
    <button
      type="button"
      onClick={() => setCollapsed((c) => !c)}
      aria-label={collapsed ? '展开阶段详情' : '收起阶段详情'}
      title={collapsed ? '展开阶段详情' : '收起阶段详情'}
      className={`inline-flex items-center justify-center rounded-md border border-gray-200 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200 ${className}`}
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`h-3.5 w-3.5 transition-transform ${collapsed ? 'rotate-180' : ''}`}
      >
        <path d="M10 3 5 8l5 5" />
      </svg>
    </button>
  );

  return (
    <div
      className={`not-content grid gap-4 ${collapsed ? 'lg:grid-cols-[minmax(0,1fr)_auto]' : 'lg:grid-cols-2'}`}
    >
      <div className="min-w-0">
        <CytoscapeCanvas
          elements={elements}
          layoutName="dagre"
          layout={{ name: 'dagre', rankDir: 'TB', rankSep: 36, nodeSep: 20 } as any}
          height="500px"
          activeNodes={[selectedId]}
          onNodeClick={(nodeId) => {
            if (PHASES.some((p) => p.id === nodeId)) setSelectedId(nodeId);
          }}
        />
        <p className="!mt-2 text-center text-xs text-gray-500 dark:text-gray-400">
          点击左侧流程图中的任意阶段节点，查看该阶段的关键信息
        </p>
      </div>

      {collapsed ? (
        <div className="flex min-w-0 items-center gap-2 self-start rounded-xl border border-gray-200 bg-white px-2 py-2 shadow-sm lg:w-11 lg:flex-col lg:py-3 dark:border-gray-700 dark:bg-gray-900">
          {toggleButton('h-7 w-7 shrink-0')}
          <span className="text-xs font-medium text-gray-500 lg:[writing-mode:vertical-rl] dark:text-gray-400">
            {phase.title}
          </span>
        </div>
      ) : (
      <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="!m-0 text-lg font-bold text-gray-900 dark:text-gray-50">{phase.title}</h3>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${CATEGORY_STYLE[phase.category].badge}`}
          >
            {phase.category}
          </span>
          <span className="ml-auto">{toggleButton('h-7 w-7')}</span>
        </div>
        <p className="!mt-1 !mb-4 text-sm text-gray-500 dark:text-gray-400">{phase.english}</p>

        <div className="space-y-4">
          <Section title="目的与动机">
            <p className="!m-0 text-sm leading-relaxed text-gray-700 dark:text-gray-300">{phase.purpose}</p>
          </Section>

          <Section title="涉及人员">
            <BulletList items={phase.people} />
          </Section>

          <Section title="核心方法与技术">
            <BulletList items={phase.methods} />
          </Section>

          <Section title="输入制品">
            <BulletList items={phase.inputs} />
          </Section>

          <Section title="输出制品">
            <BulletList items={phase.outputs} />
          </Section>

          {phase.pitfalls && (
            <Section title="常见困难">
              <BulletList items={phase.pitfalls} />
            </Section>
          )}
        </div>
      </div>
      )}
    </div>
  );
}
