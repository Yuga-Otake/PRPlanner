import { useProgress } from '../hooks/useProgress'
import { CATEGORIES, ALL_QUESTIONS } from '../data'
import { calcScore, formatDate } from '../utils/scoring'

export function History() {
  const { progress, resetProgress } = useProgress()
  const sessions = [...progress.sessions].reverse()
  const totalSessions = sessions.length
  const avgScore = totalSessions > 0
    ? Math.round(sessions.reduce((s, sess) => s + sess.score, 0) / totalSessions)
    : null
  const passCount = sessions.filter(s => s.score >= 70).length

  const questionMap = Object.fromEntries(ALL_QUESTIONS.map(q => [q.id, q]))

  const categoryAccuracy = CATEGORIES.map(cat => {
    let correct = 0
    let total = 0
    for (const session of progress.sessions) {
      for (const qId of session.questionIds) {
        if (questionMap[qId]?.categoryId === cat.id) {
          total++
          if (session.answers[qId]?.isCorrect) correct++
        }
      }
    }
    return { ...cat, correct, total, pct: calcScore(correct, total) }
  })

  const writtenSummary = progress.writtenRecords.reduce((acc, r) => {
    acc[r.selfScore] = (acc[r.selfScore] ?? 0) + 1
    return acc
  }, {} as Record<string, number>)

  const handleReset = () => {
    if (window.confirm('すべての学習履歴を削除しますか？この操作は元に戻せません。')) {
      resetProgress()
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-xl font-bold text-gray-900">学習履歴・進捗</h1>

      {/* Overall Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white p-4 rounded-xl border border-gray-200 text-center">
          <div className="text-2xl font-bold text-blue-600">{totalSessions}</div>
          <div className="text-xs text-gray-500 mt-1">1次演習回数</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 text-center">
          <div className={`text-2xl font-bold ${avgScore !== null ? (avgScore >= 70 ? 'text-green-600' : avgScore >= 50 ? 'text-yellow-600' : 'text-red-600') : 'text-gray-300'}`}>
            {avgScore !== null ? `${avgScore}%` : '—'}
          </div>
          <div className="text-xs text-gray-500 mt-1">平均正解率</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 text-center">
          <div className="text-2xl font-bold text-purple-600">{progress.writtenRecords.length}</div>
          <div className="text-xs text-gray-500 mt-1">記述演習回数</div>
        </div>
      </div>

      {/* Score Trend Chart */}
      {sessions.length >= 2 && (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">スコア推移（最近20回）</h2>
          <ScoreTrendChart sessions={[...sessions].reverse().slice(-20)} />
        </div>
      )}

      {/* Category Accuracy */}
      {totalSessions > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">カテゴリ別正解率</h2>
          <div className="space-y-3">
            {categoryAccuracy.map(cat => (
              <div key={cat.id}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-700">{cat.name}</span>
                  <span className={`font-medium ${cat.pct >= 70 ? 'text-green-600' : cat.pct >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                    {cat.total > 0 ? `${cat.pct}% (${cat.correct}/${cat.total})` : '未演習'}
                  </span>
                </div>
                {cat.total > 0 && (
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${cat.pct >= 70 ? 'bg-green-500' : cat.pct >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                      style={{ width: `${cat.pct}%` }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Written Summary */}
      {progress.writtenRecords.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">記述演習 自己採点集計</h2>
          <div className="grid grid-cols-4 gap-2">
            {[
              { key: 'perfect', label: '◎ 完璧', color: 'bg-green-50 text-green-700' },
              { key: 'good', label: '○ 大体', color: 'bg-blue-50 text-blue-700' },
              { key: 'partial', label: '△ 部分的', color: 'bg-yellow-50 text-yellow-700' },
              { key: 'poor', label: '× 不足', color: 'bg-red-50 text-red-700' },
            ].map(s => (
              <div key={s.key} className={`p-2 rounded-lg text-center ${s.color}`}>
                <div className="text-lg font-bold">{writtenSummary[s.key] ?? 0}</div>
                <div className="text-xs">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Session List */}
      {sessions.length > 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">演習履歴</h2>
          <div className="space-y-2">
            {sessions.map(s => (
              <div key={s.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                <div>
                  <span className="text-sm text-gray-700">
                    {s.mode === 'mock' ? '模擬試験' : s.mode === 'flagged' ? '苦手問題' : s.mode === 'mixed' ? '混合演習' : 'カテゴリ演習'}
                  </span>
                  <span className="text-xs text-gray-400 ml-2">{formatDate(s.startedAt)}</span>
                </div>
                <div className={`text-sm font-bold ${s.score >= 70 ? 'text-green-600' : s.score >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {s.score}% ({s.correctCount}/{s.totalQuestions})
                </div>
              </div>
            ))}
          </div>
          <div className="text-xs text-gray-400 text-center mt-3">
            合格ライン（70%）達成: {passCount}/{totalSessions}回
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400">
          <p>まだ演習履歴がありません</p>
          <p className="text-sm mt-1">1次試験演習を開始しましょう</p>
        </div>
      )}

      {(totalSessions > 0 || progress.writtenRecords.length > 0) && (
        <button
          onClick={handleReset}
          className="w-full py-2 text-sm text-red-600 hover:text-red-800 border border-red-200 hover:border-red-400 rounded-lg transition-colors"
        >
          学習データをリセット
        </button>
      )}
    </div>
  )
}

function ScoreTrendChart({ sessions }: { sessions: { score: number }[] }) {
  const W = 400, H = 120, PAD = 20
  const max = 100
  const points = sessions.map((s, i) => {
    const x = PAD + (i / Math.max(sessions.length - 1, 1)) * (W - PAD * 2)
    const y = H - PAD - (s.score / max) * (H - PAD * 2)
    return `${x},${y}`
  })

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-28">
      {/* 70% line */}
      <line
        x1={PAD} y1={H - PAD - (70 / max) * (H - PAD * 2)}
        x2={W - PAD} y2={H - PAD - (70 / max) * (H - PAD * 2)}
        stroke="#22c55e" strokeWidth="1" strokeDasharray="4,4" opacity="0.6"
      />
      <text x={W - PAD + 2} y={H - PAD - (70 / max) * (H - PAD * 2) + 4} fontSize="9" fill="#22c55e">70%</text>

      {/* Line */}
      {sessions.length > 1 && (
        <polyline
          points={points.join(' ')}
          fill="none"
          stroke="#3b82f6"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}

      {/* Dots */}
      {sessions.map((s, i) => {
        const x = PAD + (i / Math.max(sessions.length - 1, 1)) * (W - PAD * 2)
        const y = H - PAD - (s.score / max) * (H - PAD * 2)
        return (
          <circle key={i} cx={x} cy={y} r="3.5"
            fill={s.score >= 70 ? '#22c55e' : '#ef4444'}
          />
        )
      })}
    </svg>
  )
}
