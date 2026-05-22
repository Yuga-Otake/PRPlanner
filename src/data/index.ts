import prOverviewData from './questions/pr-overview.json'
import prPlanningData from './questions/pr-planning.json'
import prLawEthicsData from './questions/pr-law-ethics.json'
import secondExamData from './written/second-exam.json'
import thirdExamData from './written/third-exam.json'
import keyTopicsData from './study/key-topics.json'
import type { Question, Category, WrittenQuestion, CaseStudy, StudySection } from '../store/types'

export const CATEGORIES: Category[] = [
  prOverviewData.category as Category,
  prPlanningData.category as Category,
  prLawEthicsData.category as Category,
]

export const ALL_QUESTIONS: Question[] = [
  ...prOverviewData.questions,
  ...prPlanningData.questions,
  ...prLawEthicsData.questions,
] as Question[]

export const QUESTIONS_BY_CATEGORY: Record<string, Question[]> = {
  'pr-overview': prOverviewData.questions as Question[],
  'pr-planning': prPlanningData.questions as Question[],
  'pr-law-ethics': prLawEthicsData.questions as Question[],
}

export const SECOND_EXAM_QUESTIONS: WrittenQuestion[] = secondExamData.questions as WrittenQuestion[]
export const SECOND_EXAM_META = { title: secondExamData.title, description: secondExamData.description }

export const THIRD_EXAM_CASES: CaseStudy[] = (thirdExamData.cases as unknown) as CaseStudy[]
export const THIRD_EXAM_META = { title: thirdExamData.title, description: thirdExamData.description }

export const KEY_TOPICS_SECTIONS: StudySection[] = keyTopicsData.sections as StudySection[]
export const KEY_TOPICS_META = { title: keyTopicsData.title, description: keyTopicsData.description }

export const CATEGORY_COLORS: Record<string, string> = {
  'pr-overview': 'blue',
  'pr-planning': 'green',
  'pr-law-ethics': 'red',
}
