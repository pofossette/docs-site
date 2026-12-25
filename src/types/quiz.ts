export type CourseId = 'compiler' | 'se-req' | 'ai-intro';

export type QuestionKind = 'single' | 'multi' | 'open';

export type OpenMasteryStatus = 'unstarted' | 'needs-review' | 'mastered';

export interface RelatedKnowledgeItem {
  /** 关联知识点或参考材料标题 */
  title: string;
  /** 精炼知识回顾（支持 KaTeX 行内/块级公式与代码块） */
  summary: string;
  /** 站内精讲或速查页面跳转按钮文案 */
  linkLabel?: string;
  /** 站内路由（必须为带 base 前缀的相对站点路径，如 /compiler/03-lexical/） */
  linkHref?: string;
}

export interface CodeBlockSpec {
  lang?: string;
  code: string;
}

export interface QuestionBase {
  /** 稳定唯一编号，如 "comp-ch03-001" / "sereq-ch01-001" */
  id: string;
  course: CourseId;
  chapterSlug: string;
  chapterTitle: string;
  /** 来源分类，如 "课后题库" / "课件随堂测试" / "讲义思考题" / "经典综合大题" / "课程精讲自测" / "复习精要自测" / "实战案例分析" */
  source: string;
  /** 知识点细分标签 */
  category: string;
  /** 题干文本（支持轻量 Markdown、围栏代码块、表格与 KaTeX 公式） */
  question: string;
  /** 可选附带代码片段或伪代码 */
  codeBlock?: CodeBlockSpec;
  /** 关联参考材料与前置知识（开放题必填，客观题可选） */
  relatedKnowledge?: RelatedKnowledgeItem[];
}

export interface SingleChoiceQuestion extends QuestionBase {
  kind: 'single';
  options: string[];
  /** 0-indexed 正确选项下标 */
  answer: number;
  explanation: string;
}

export interface MultiChoiceQuestion extends QuestionBase {
  kind: 'multi';
  options: string[];
  /** 0-indexed 正确选项下标数组 */
  answers: number[];
  explanation: string;
}

export interface OpenQuestion extends QuestionBase {
  kind: 'open';
  relatedKnowledge: RelatedKnowledgeItem[];
  /** 解题切入思路（分步引导） */
  thinkingGuide: string[];
  /** 完整参考答案与推导过程 */
  referenceAnswer: string;
  /** 核心得分点列表 */
  keyPoints?: string[];
}

export type QuizQuestion =
  | SingleChoiceQuestion
  | MultiChoiceQuestion
  | OpenQuestion;

export interface ChapterMeta {
  slug: string;
  title: string;
}

export interface ObjectiveProgress {
  kind: 'single' | 'multi';
  selected: number[];
  submitted: boolean;
  isCorrect: boolean;
  updatedAt: number;
}

export interface OpenProgress {
  kind: 'open';
  draft: string;
  status: OpenMasteryStatus;
  updatedAt: number;
}

export type QuestionProgress = ObjectiveProgress | OpenProgress;

export type CourseProgressMap = Record<string, QuestionProgress>;

export type StatusFilter = 'all' | 'unstarted' | 'needs-review' | 'mastered';

export interface QuizFilterState {
  chapterSlug: string; // 'all' | specific chapterSlug
  kind: 'all' | QuestionKind;
  source: string; // 'all' | specific source
  status: StatusFilter;
  search: string;
}
