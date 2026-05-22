import { useState } from 'react'
import { SECOND_EXAM_QUESTIONS, SECOND_EXAM_META } from '../data'
import { useProgress } from '../hooks/useProgress'
import type { SelfScore, WrittenQuestion } from '../store/types'
import { formatDate } from '../utils/scoring'

const SCORE_OPTIONS: { value: SelfScore; label: string; color: string }[] = [
  { value: 'perfect', label: '◎ 完璧', color: 'bg-green-100 border-green-400 text-green-800' },
  { value: 'good', label: '○ 大体', color: 'bg-blue-100 border-blue-400 text-blue-800' },
  { value: 'partial', label: '△ 部分的', color: 'bg-yellow-100 border-yellow-400 text-yellow-800' },
  { value: 'poor', label: '× 理解不足', color: 'bg-red-100 border-red-400 text-red-800' },
]

export function WrittenPractice() {
  const { progress, saveWrittenRecord } = useProgress()
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const [selfScore, setSelfScore] = useState<SelfScore | null>(null)
  const [saved, setSaved] = useState(false)

  const question = SECOND_EXAM_QUESTIONS[selectedIndex] as WrittenQuestion

  const pastRecords = progress.writtenRecords.filter(r => r.questionId === question.id && r.examType === 'second')

  const handleSelectQuestion = (i: number) => {
    setSelectedIndex(i)
    setShowAnswer(false)
    setSelfScore(null)
    setSaved(false)
  }

  const handleSave = () => {
    if (!selfScore) return
    saveWrittenRecord(question.id, 'second', selfScore)
    setSaved(true)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">{SECOND_EXAM_META.title}</h1>
        <p className="text-sm text-gray-500 mt-1">{SECOND_EXAM_META.description}</p>
      </div>

      {/* Question Selector */}
      <div className="flex flex-wrap gap-2">
        {SECOND_EXAM_QUESTIONS.map((q, i) => {
          const hasRecord = progress.writtenRecords.some(r => r.questionId === q.id && r.examType === 'second')
          return (
            <button
              key={q.id}
              onClick={() => handleSelectQuestion(i)}
              className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition-all ${
                selectedIndex === i
                  ? 'border-green-500 bg-green-50 text-green-800'
                  : 'border-gray-200 hover:border-green-300 text-gray-700'
              }`}
            >
              問題{i + 1}
              {hasRecord && <span className="ml-1 text-xs text-green-600">✓</span>}
            </button>
          )
        })}
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">{question.category}</span>
          {pastRecords.length > 0 && (
            <span className="text-xs text-gray-400">過去{pastRecords.length}回演習済</span>
          )}
        </div>

        <div>
          <h2 className="font-semibold text-gray-900 leading-relaxed">{question.text}</h2>
        </div>

        {/* Hints */}
        <div>
          <div className="text-xs text-gray-500 mb-1">ヒント（キーワード）</div>
          <div className="flex flex-wrap gap-1">
            {question.hints.map(hint => (
              <span key={hint} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{hint}</span>
            ))}
          </div>
        </div>

        {/* Show Answer Button */}
        {!showAnswer ? (
          <button
            onClick={() => setShowAnswer(true)}
            className="w-full py-2.5 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
          >
            模範解答を見る
          </button>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="text-sm font-semibold text-green-800 mb-2">模範解答</div>
              <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-line">{question.modelAnswer}</p>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="text-sm font-semibold text-gray-700 mb-2">採点ポイント</div>
              <ul className="space-y-1">
                {question.scoringPoints.map((pt, i) => (
                  <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                    <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
                    {pt}
                  </li>
                ))}
              </ul>
            </div>

            {/* Self Score */}
            {!saved ? (
              <div>
                <div className="text-sm font-semibold text-gray-700 mb-2">自己採点</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SCORE_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setSelfScore(opt.value)}
                      className={`py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                        selfScore === opt.value ? opt.color : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {selfScore && (
                  <button
                    onClick={handleSave}
                    className="mt-3 w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                  >
                    記録する
                  </button>
                )}
              </div>
            ) : (
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200 text-sm text-blue-700 text-center">
                記録しました！次の問題へ進みましょう。
              </div>
            )}

            {/* Past Records */}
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
    </div>
  )
}
