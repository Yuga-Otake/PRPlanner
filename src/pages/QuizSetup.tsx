import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CATEGORIES, ALL_QUESTIONS, QUESTIONS_BY_CATEGORY } from '../data'
import { useProgress } from '../hooks/useProgress'
import type { QuizMode } from '../store/types'

interface QuizConfig {
  mode: QuizMode
  categoryIds: string[]
  questionCount: number
}

const MODES: { value: QuizMode; label: string; desc: string }[] = [
  { value: 'category', label: 'カテゴリ別', desc: '選択したカテゴリの問題のみ' },
  { value: 'mixed', label: '混合演習', desc: '全カテゴリからランダムに出題' },
  { value: 'flagged', label: '苦手問題', desc: '正解率60%未満またはフラグ付き問題' },
  { value: 'mock', label: '模擬試験', desc: '全問・時間制限あり（本番形式）' },
]

export function QuizSetup() {
  const navigate = useNavigate()
  const { progress } = useProgress()
  const [config, setConfig] = useState<QuizConfig>({ mode: 'mixed', categoryIds: CATEGORIES.map(c => c.id), questionCount: 10 })

  const weakQuestionIds = ALL_QUESTIONS
    .filter(q => {
      const stat = progress.questionStats[q.id]
      return stat && (stat.isFlagged || (stat.timesAnswered >= 2 && stat.timesCorrect / stat.timesAnswered < 0.6))
    })
    .map(q => q.id)

  const availableQuestions = (() => {
    if (config.mode === 'flagged') return ALL_QUESTIONS.filter(q => weakQuestionIds.includes(q.id))
    if (config.mode === 'mock') return ALL_QUESTIONS
    if (config.mode === 'mixed') return ALL_QUESTIONS
    return config.categoryIds.flatMap(id => QUESTIONS_BY_CATEGORY[id] ?? [])
  })()

  const maxCount = config.mode === 'mock' ? ALL_QUESTIONS.length : Math.min(availableQuestions.length, 30)
  const effectiveCount = config.mode === 'mock' ? ALL_QUESTIONS.length : Math.min(config.questionCount, maxCount)

  const canStart = availableQuestions.length > 0

  const handleStart = () => {
    const params = new URLSearchParams({
      mode: config.mode,
      categoryIds: config.categoryIds.join(','),
      count: String(effectiveCount),
    })
    navigate(`/quiz/session?${params}`)
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <h1 className="text-xl font-bold text-gray-900">1次試験 演習設定</h1>

      {/* Mode */}
      <section>
        <h2 className="text-sm font-semibold text-gray-700 mb-2">演習モード</h2>
        <div className="grid grid-cols-2 gap-2">
          {MODES.map(m => (
            <button
              key={m.value}
              onClick={() => setConfig(c => ({ ...c, mode: m.value }))}
              className={`p-3 rounded-lg border-2 text-left transition-all ${
                config.mode === m.value
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="font-medium text-sm text-gray-800">{m.label}</div>
              <div className="text-xs text-gray-500 mt-0.5">{m.desc}</div>
              {m.value === 'flagged' && (
                <div className="text-xs text-orange-600 mt-1">{weakQuestionIds.length}問あり</div>
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Category (only for 'category' mode) */}
      {config.mode === 'category' && (
        <section>
          <h2 className="text-sm font-semibold text-gray-700 mb-2">カテゴリ選択</h2>
          <div className="space-y-2">
            {CATEGORIES.map(cat => (
              <label key={cat.id} className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 cursor-pointer hover:border-blue-300">
                <input
                  type="checkbox"
                  checked={config.categoryIds.includes(cat.id)}
                  onChange={e => {
                    setConfig(c => ({
                      ...c,
                      categoryIds: e.target.checked
                        ? [...c.categoryIds, cat.id]
                        : c.categoryIds.filter(id => id !== cat.id),
                    }))
                  }}
                  className="w-4 h-4 text-blue-600"
                />
                <div>
                  <div className="font-medium text-sm text-gray-800">{cat.name}</div>
                  <div className="text-xs text-gray-400">{QUESTIONS_BY_CATEGORY[cat.id]?.length ?? 0}問</div>
                </div>
              </label>
            ))}
          </div>
        </section>
      )}

      {/* Question Count */}
      {config.mode !== 'mock' && config.mode !== 'flagged' && (
        <section>
          <h2 className="text-sm font-semibold text-gray-700 mb-2">問題数: {effectiveCount}問</h2>
          <input
            type="range"
            min={1}
            max={maxCount}
            value={config.questionCount}
            onChange={e => setConfig(c => ({ ...c, questionCount: Number(e.target.value) }))}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>1問</span>
            <span>{maxCount}問</span>
          </div>
        </section>
      )}

      {config.mode === 'mock' && (
        <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200 text-sm text-yellow-800">
          本番形式：全{ALL_QUESTIONS.length}問・制限時間80分
        </div>
      )}

      {!canStart && (
        <div className="p-3 bg-red-50 rounded-lg border border-red-200 text-sm text-red-700">
          {config.mode === 'flagged' ? '苦手問題がまだありません。まず演習を行いましょう。' : 'カテゴリを1つ以上選択してください。'}
        </div>
      )}

      <button
        onClick={handleStart}
        disabled={!canStart}
        className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-semibold rounded-lg transition-colors"
      >
        演習開始
      </button>
    </div>
  )
}
