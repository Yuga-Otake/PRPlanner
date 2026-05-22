export interface Choice {
  key: 'A' | 'B' | 'C' | 'D' | 'E'
  text: string
}

export interface Question {
  id: string
  categoryId: string
  subCategory: string
  text: string
  choices: Choice[]
  correctKey: 'A' | 'B' | 'C' | 'D' | 'E'
  explanation: string
  difficulty: 'basic' | 'intermediate' | 'advanced'
  tags: string[]
}

export interface Category {
  id: string
  name: string
  description: string
  color: string
  order: number
}

export interface WrittenQuestion {
  id: string
  category: string
  text: string
  hints: string[]
  modelAnswer: string
  scoringPoints: string[]
}

export interface CaseStudy {
  id: string
  title: string
  caseText: string
  questions: {
    id: string
    text: string
    modelAnswer: string
    scoringPoints: string[]
  }[]
}

export interface StudySection {
  id: string
  title: string
  order: number
  content: string
  keyTerms: { term: string; definition: string }[]
  examPoints: string[]
}

export type QuizMode = 'category' | 'mixed' | 'flagged' | 'mock'

export type SelfScore = 'perfect' | 'good' | 'partial' | 'poor'

export interface AnswerRecord {
  selectedKey: string
  isCorrect: boolean
  timeSpentSeconds: number
}

export interface QuizSession {
  id: string
  startedAt: string
  completedAt: string | null
  mode: QuizMode
  categoryIds: string[]
  questionIds: string[]
  answers: Record<string, AnswerRecord>
  score: number
  totalQuestions: number
  correctCount: number
}

export interface WrittenRecord {
  questionId: string
  examType: 'second' | 'third'
  selfScore: SelfScore
  answeredAt: string
}

export interface QuestionStat {
  questionId: string
  timesAnswered: number
  timesCorrect: number
  lastAnsweredAt: string
  isFlagged: boolean
}

export interface StudyProgress {
  completedSections: string[]
  lastVisitedSection: string | null
}

export interface AppProgress {
  version: number
  sessions: QuizSession[]
  writtenRecords: WrittenRecord[]
  questionStats: Record<string, QuestionStat>
  studyProgress: StudyProgress
  lastUpdated: string
}
