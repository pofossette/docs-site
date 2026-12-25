import type { ChapterMeta, CourseId, QuizQuestion } from '../types/quiz';
import { compilerQuestions } from './compilerQuestions.ts';
import { seReqQuestions } from './seReqQuestions.ts';
import { aiIntroQuestions, AI_INTRO_CHAPTER_META } from './aiIntroQuestions.ts';

export const COURSE_CHAPTER_META: Record<CourseId, ChapterMeta[]> = {
  compiler: [
    { slug: '01-intro', title: '01. 引子与直觉建立' },
    { slug: '02-pipeline', title: '02. 编译器的流水线全景' },
    { slug: '03-lexical', title: '03. 词法分析' },
    { slug: '04-grammar-intro', title: '04. 语法分析前置篇' },
    { slug: '05-top-down', title: '05. 自顶向下分析' },
    { slug: '06-bottom-up', title: '06. 自底向上分析' },
    { slug: '07-semantics', title: '07. 语义分析与语法制导翻译' },
    { slug: '08-control-flow', title: '08. 中间代码与控制流翻译' },
    { slug: '09-runtime', title: '09. 运行时存储组织' },
    { slug: '10-dataflow', title: '10. 全局数据流分析' },
    { slug: '11-optimization', title: '11. 机器无关优化' },
    { slug: '12-codegen', title: '12. 目标代码生成与寄存器分配' },
  ],
  'se-req': [
    { slug: '01-intro', title: '01. 软件需求概述与工程基础' },
    { slug: '02-user-view', title: '02. 用户视角与客户权利义务' },
    { slug: '03-process-framework', title: '03. 需求工程过程框架与活动' },
    { slug: '04-elicitation', title: '04. 需求获取技术与场景分析' },
    { slug: '05-analysis-boundary', title: '05. 需求分析任务与关联图边界' },
    { slug: '06-modeling', title: '06. 需求建模方法与技术' },
    { slug: '07-srs-spec', title: '07. 需求文档编制与 SRS 规范' },
    { slug: '08-quality-attributes', title: '08. 软件质量属性与架构折中' },
    { slug: '09-prototyping', title: '09. 通过原型来减少风险' },
    { slug: '10-prioritization', title: '10. 确定需求的优先级别' },
    { slug: '11-verification', title: '11. 需求确认验证与规范评审' },
    { slug: '12-management-practice', title: '12. 需求管理实践与状态跟踪' },
    { slug: '13-change-management', title: '13. 需求变更管理与影响分析' },
    { slug: '14-traceability', title: '14. 需求跟踪能力与全链路矩阵' },
    { slug: '15-summary', title: '15. 需求工程总结与知识体系' },
  ],
  'ai-intro': AI_INTRO_CHAPTER_META,
};

export function getCourseQuestions(course: CourseId): QuizQuestion[] {
  if (course === 'compiler') return compilerQuestions;
  if (course === 'se-req') return seReqQuestions;
  return aiIntroQuestions;
}

export function getChapterQuestions(
  course: CourseId,
  chapterSlug: string
): QuizQuestion[] {
  return getCourseQuestions(course).filter((q) => q.chapterSlug === chapterSlug);
}
