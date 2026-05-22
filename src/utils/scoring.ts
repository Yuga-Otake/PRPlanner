import type { QuizSession } from '../store/types'

export function calcScore(correct: number, total: number): number {
  if (total === 0) return 0
  return Math.round((correct / total) * 100)
}

export function getScoreColor(score: number): string {
  if (score >= 70) return 'text-green-600'
  if (score >= 50) return 'text-yellow-600'
  return 'text-red-600'
}

export function getScoreBgColor(score: number): string {
  if (score >= 70) return 'bg-green-100'
  if (score >= 50) return 'bg-yellow-100'
  return 'bg-red-100'
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function getCategoryScore(session: QuizSession, categoryId: string, questionCategoryMap: Record<string, string>): { correct: number; total: number } {
  let correct = 0
  let total = 0
  for (const qId of session.questionIds) {
    if (questionCategoryMap[qId] === categoryId) {
      total++
      if (session.answers[qId]?.isCorrect) correct++
    }
  }
  return { correct, total }
}
