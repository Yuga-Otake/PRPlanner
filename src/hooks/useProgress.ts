import { useState, useCallback } from 'react'
import type { AppProgress, QuizSession, SelfScore } from '../store/types'
import { getProgress, saveProgress, clearProgress } from '../utils/storage'

export function useProgress() {
  const [progress, setProgress] = useState<AppProgress>(() => getProgress())

  const update = useCallback((updater: (prev: AppProgress) => AppProgress) => {
    setProgress(prev => {
      const next = updater(prev)
      saveProgress(next)
      return next
    })
  }, [])

  const saveSession = useCallback((session: QuizSession) => {
    update(prev => {
      const stats = { ...prev.questionStats }
      for (const [qId, ans] of Object.entries(session.answers)) {
        const existing = stats[qId] ?? { questionId: qId, timesAnswered: 0, timesCorrect: 0, lastAnsweredAt: '', isFlagged: false }
        stats[qId] = {
          ...existing,
          timesAnswered: existing.timesAnswered + 1,
          timesCorrect: existing.timesCorrect + (ans.isCorrect ? 1 : 0),
          lastAnsweredAt: new Date().toISOString(),
        }
      }
      return { ...prev, sessions: [...prev.sessions, session], questionStats: stats }
    })
  }, [update])

  const saveWrittenRecord = useCallback((questionId: string, examType: 'second' | 'third', selfScore: SelfScore) => {
    update(prev => ({
      ...prev,
      writtenRecords: [
        ...prev.writtenRecords,
        { questionId, examType, selfScore, answeredAt: new Date().toISOString() },
      ],
    }))
  }, [update])

  const toggleFlag = useCallback((questionId: string) => {
    update(prev => {
      const existing = prev.questionStats[questionId] ?? { questionId, timesAnswered: 0, timesCorrect: 0, lastAnsweredAt: '', isFlagged: false }
      return {
        ...prev,
        questionStats: { ...prev.questionStats, [questionId]: { ...existing, isFlagged: !existing.isFlagged } },
      }
    })
  }, [update])

  const markSectionRead = useCallback((sectionId: string) => {
    update(prev => {
      if (prev.studyProgress.completedSections.includes(sectionId)) return prev
      return {
        ...prev,
        studyProgress: {
          ...prev.studyProgress,
          completedSections: [...prev.studyProgress.completedSections, sectionId],
        },
      }
    })
  }, [update])

  const resetProgress = useCallback(() => {
    clearProgress()
    setProgress(getProgress())
  }, [])

  return { progress, saveSession, saveWrittenRecord, toggleFlag, markSectionRead, resetProgress }
}
