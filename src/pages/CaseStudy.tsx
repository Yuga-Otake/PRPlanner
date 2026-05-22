import { useState } from 'react'
import { THIRD_EXAM_CASES, THIRD_EXAM_META } from '../data'
import { useProgress } from '../hooks/useProgress'
import type { SelfScore } from '../store/types'
import { formatDate } from '../utils/scoring'

const SCORE_OPTIONS: { value: SelfScore; label: string; color: string }[] = [
  { value: 'perfect', label: '◎ 完璧', color: 'bg-green-100 border-green-400 text-green-800' },
  { value: 'good', label: '○ 大体', color: 'bg-blue-100 border-blue-400 text-blue-800' },
  { value: 'partial', label: '△ 部分的', color: 'bg-yellow-100 border-yellow-400 text-yellow-800' },
  { value: 'poor', label: '× 理解不足', color: 'bg-red-100 border-red-400 text-red-800' },
]

export function CaseStudy() {
  const { progress, saveWrittenRecord } = useProgress()
  const [caseIndex, setCaseIndex] = useState(0)
  const [revealedQuestions, setRevealedQuestions] = useState<Record<string, boolean>>({})
  const [selfScores, setSelfScores] = useState<Record<string, SelfScore | null>>({})
  const [savedQuestions, setSavedQuestions] = useState<Record<string, boolean>>({})

  const currentCase = THIRD_EXAM_CASES[caseIndex]

  const handleCaseChange = (i: number) => {
    setCaseIndex(i)
    setRevealedQuestions({})
    setSelfScores({})
    setSavedQuestions({})
  }

  const revealAnswer = (qId: string) => setRevealedQuestions(prev => ({ ...prev, [qId]: true }))
  const setScore = (qId: string, score: SelfScore) => setSelfScores(prev => ({ ...prev, [qId]: score }))
  const saveRecord = (qId: string) => {
    const s = selfScores[qId]
    if (!s) return
    saveWrittenRecord(qId, 'third', s)
    setSavedQuestions(prev => ({ ...prev, [qId]: true }))
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">{THIRD_EXAM_META.title}</h1>
        <p className="text-sm text-gray-500 mt-1">{THIRD_EXAM_META.description}</p>
      </div>

      {/* Case Selector */}
      <div className="flex flex-wrap gap-2">
        {THIRD_EXAM_CASES.map((c, i) => (
          <button
            key={c.id}
            onClick={() => handleCaseChange(i)}
            className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition-all ${
              caseIndex === i
                ? 'border-purple-500 bg-purple-50 text-purple-800'
                : 'border-gray-200 hover:border-purple-300 text-gray-700'
            }`}
          >
            事例{i + 1}: {c.title}
          </button>
        ))}
      </div>

      {/* Case Text */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">事例文</span>
          <h2 className="font-semibold text-gray-900">{currentCase.title}</h2>
        </div>
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-line">{currentCase.caseText}</p>
        </div>
      </div>

      {/* Questions */}
      {currentCase.questions.map((q, qi) => {
        const pastRecords = progress.writtenRecords.filter(r => r.questionId === q.id && r.examType === 'third')
        const revealed = revealedQuestions[q.id]
        const saved = savedQuestions[q.id]
        const score = selfScores[q.id]

        return (
          <div key={q.id} className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-purple-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                {qi + 1}
              </span>
              <p className="font-medium text-gray-900 leading-relaxed">{q.text}</p>
            </div>

            {pastRecords.length > 0 && (
              <div className="text-xs text-gray-400">過去{pastRecords.length}回演習済</div>
            )}

            {!revealed ? (
              <button
                onClick={() => revealAnswer(q.id)}
                className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-colors"
              >
                模範解答を見る
              </button>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="text-sm font-semibold text-purple-800 mb-2">模範解答</div>
                  <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-line">{q.modelAnswer}</p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="text-sm font-semibold text-gray-700 mb-2">採点ポイント</div>
                  <ul className="space-y-1">
                    {q.scoringPoints.map((pt, i) => (
                      <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                        <span className="text-purple-500 mt-0.5 flex-shrink-0">✓</span>
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>

                {!saved ? (
                  <div>
                    <div className="text-sm font-semibold text-gray-700 mb-2">自己採点</div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {SCORE_OPTIONS.map(opt => (
                        <button
                          key={opt.value}
                          onClick={() => setScore(q.id, opt.value)}
                          className={`py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                            score === opt.value ? opt.color : 'border-gray-200 text-gray-600 hover:border-gray-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                    {score && (
                      <button
                        onClick={() => saveRecord(q.id)}
                        className="mt-3 w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                      >
                        記録する
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-200 text-sm text-blue-700 text-center">
                    記録しました！
                  </div>
                )}

                {pastRecords.length > 0 && (
                  <div>
                    <div className="text-xs text-gray-500 mb-1">過去の自己採点</div>
                    <div className="flex flex-wrap gap-1">
                      {pastRecords.slice(-5).map((r, i) => {
                        const opt = SCORE_OPTIONS.find(o => o.value === r.selfScore)
                        return (
                          <span key={i} className={`text-xs px-2 py-0.5 rounded-full border ${opt?.color ?? ''}`}>
                            {opt?.label} <span className="opacity-60">{formatDate(r.answeredAt)}</span>
                          </span>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
