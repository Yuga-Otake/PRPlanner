import { useLocation, useNavigate, Link } from 'react-router-dom'
import type { QuizSession } from '../store/types'
import { CATEGORIES, ALL_QUESTIONS } from '../data'
import { calcScore, formatDate } from '../utils/scoring'

export function Results() {
  const location = useLocation()
  const navigate = useNavigate()
  const session = location.state?.session as QuizSession | undefined

  if (!session) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">結果データが見つかりません</p>
        <Link to="/" className="mt-4 inline-block text-blue-600 hover:underline">ホームへ</Link>
      </div>
    )
  }

  const questionMap = Object.fromEntries(ALL_QUESTIONS.map(q => [q.id, q]))

  const categoryScores = CATEGORIES.map(cat => {
    const catQuestions = session.questionIds.filter(id => questionMap[id]?.categoryId === cat.id)
    const correct = catQuestions.filter(id => session.answers[id]?.isCorrect).length
    return { ...cat, correct, total: catQuestions.length }
  }).filter(c => c.total > 0)

  const wrongQuestions = session.questionIds
    .filter(id => !session.answers[id]?.isCorrect)
    .map(id => questionMap[id])
    .filter(Boolean)

  const passed = session.score >= 70

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-xl font-bold text-gray-900 mb-1">演習結果</h1>
        <p className="text-xs text-gray-400">{formatDate(session.startedAt)}</p>
      </div>

      {/* Score Circle */}
      <div className="flex flex-col items-center py-6 bg-white rounded-xl border border-gray-200">
        <div className={`text-6xl font-bold ${passed ? 'text-green-600' : session.score >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
          {session.score}%
        </div>
        <div className="text-gray-500 mt-2 text-sm">{session.correctCount} / {session.totalQuestions} 問正解</div>
        <div className={`mt-3 px-4 py-1.5 rounded-full text-sm font-medium ${passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {passed ? '合格ライン達成（70%以上）' : '合格ラインまであと少し（70%必要）'}
        </div>
      </div>

      {/* Category Breakdown */}
      {categoryScores.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">カテゴリ別正解率</h2>
          <div className="space-y-3">
            {categoryScores.map(cat => {
              const pct = calcScore(cat.correct, cat.total)
              return (
                <div key={cat.id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700">{cat.name}</span>
                    <span className={`font-medium ${pct >= 70 ? 'text-green-600' : pct >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {pct}% ({cat.correct}/{cat.total})
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${pct >= 70 ? 'bg-green-500' : pct >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Wrong Questions */}
      {wrongQuestions.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">不正解問題（{wrongQuestions.length}問）</h2>
          <div className="space-y-3">
            {wrongQuestions.map(q => (
              <div key={q.id} className="p-3 bg-red-50 rounded-lg border border-red-100">
                <div className="text-xs text-gray-500 mb-1">{q.subCategory}</div>
                <p className="text-sm text-gray-800">{q.text}</p>
                <div className="mt-2 text-xs text-green-700 font-medium">
                  正解: {q.correctKey}. {q.choices.find(c => c.key === q.correctKey)?.text}
                </div>
                <p className="text-xs text-gray-600 mt-1">{q.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="grid grid-cols-3 gap-3">
        <button
          onClick={() => navigate('/quiz/setup')}
          className="py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          もう一度
        </button>
        <Link to="/history" className="py-2.5 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-lg text-center transition-colors">
          履歴を見る
        </Link>
        <Link to="/" className="py-2.5 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-lg text-center transition-colors">
          ホームへ
        </Link>
      </div>
    </div>
  )
}
