import { Link } from 'react-router-dom'
import { useProgress } from '../hooks/useProgress'
import { ALL_QUESTIONS, CATEGORIES } from '../data'
import { calcScore, formatDate } from '../utils/scoring'

export function Home() {
  const { progress } = useProgress()
  const recentSessions = [...progress.sessions].reverse().slice(0, 3)
  const totalSessions = progress.sessions.length
  const avgScore = totalSessions > 0
    ? Math.round(progress.sessions.reduce((s, sess) => s + sess.score, 0) / totalSessions)
    : null

  const flaggedCount = Object.values(progress.questionStats).filter(s => s.isFlagged).length
  const weakCount = Object.values(progress.questionStats).filter(s =>
    s.timesAnswered >= 2 && s.timesCorrect / s.timesAnswered < 0.6
  ).length

  const writtenCount = progress.writtenRecords.length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">PRプランナー試験対策</h1>
        <p className="text-gray-500 text-sm mt-1">1次・2次・3次試験の対策が一括でできます</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="1次演習回数" value={`${totalSessions}回`} color="blue" />
        <StatCard label="平均正解率" value={avgScore !== null ? `${avgScore}%` : '—'} color={avgScore !== null ? (avgScore >= 70 ? 'green' : avgScore >= 50 ? 'yellow' : 'red') : 'gray'} />
        <StatCard label="記述演習回数" value={`${writtenCount}回`} color="purple" />
        <StatCard label="苦手問題" value={`${weakCount + flaggedCount}問`} color="orange" />
      </div>

      {/* Quick Start */}
      <div className="grid sm:grid-cols-3 gap-4">
        <ExamCard
          title="1次試験対策"
          subtitle={`${ALL_QUESTIONS.length}問・択一式`}
          description="PRの基礎理論から法律・倫理まで。カテゴリ別または模擬試験で演習できます。"
          to="/quiz/setup"
          color="blue"
          categories={CATEGORIES.map(c => c.name)}
        />
        <ExamCard
          title="2次試験対策"
          subtitle="記述式・模範解答付き"
          description="PR用語の説明・PRプランニングの記述問題。自己採点で理解度を確認します。"
          to="/written/second"
          color="green"
          categories={['PR基本概念', 'PRプロセス', 'メディアリレーションズ', '危機管理']}
        />
        <ExamCard
          title="3次試験対策"
          subtitle="ケーススタディ・論述式"
          description="企業事例を読み、PR戦略・クライシス対応を論述。模範解答と比較して自己採点します。"
          to="/written/third"
          color="purple"
          categories={['危機管理広報', 'PRプランニング']}
        />
      </div>

      {/* Study Links */}
      <div className="grid sm:grid-cols-2 gap-3">
        <Link
          to="/study"
          className="block p-4 bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-sm transition-all"
        >
          <div className="font-semibold text-gray-800">テキスト・頻出論点</div>
          <div className="text-sm text-gray-500 mt-1">PR理論のテキストと2次・3次向け頻出論点をまとめて確認</div>
        </Link>
        <Link
          to="/history"
          className="block p-4 bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-sm transition-all"
        >
          <div className="font-semibold text-gray-800">学習履歴・進捗</div>
          <div className="text-sm text-gray-500 mt-1">スコア推移・カテゴリ別正解率・苦手問題を確認</div>
        </Link>
      </div>

      {/* Recent Sessions */}
      {recentSessions.length > 0 && (
        <div>
          <h2 className="text-base font-semibold text-gray-700 mb-2">最近の演習</h2>
          <div className="space-y-2">
            {recentSessions.map(s => (
              <div key={s.id} className="flex items-center justify-between bg-white p-3 rounded-lg border border-gray-200">
                <div>
                  <span className="text-sm text-gray-700">{s.mode === 'mock' ? '模擬試験' : `カテゴリ演習`}</span>
                  <span className="text-xs text-gray-400 ml-2">{formatDate(s.startedAt)}</span>
                </div>
                <div className={`text-sm font-bold ${s.score >= 70 ? 'text-green-600' : s.score >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {s.score}% ({s.correctCount}/{s.totalQuestions})
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-green-50 text-green-700',
    yellow: 'bg-yellow-50 text-yellow-700',
    red: 'bg-red-50 text-red-700',
    purple: 'bg-purple-50 text-purple-700',
    orange: 'bg-orange-50 text-orange-700',
    gray: 'bg-gray-50 text-gray-700',
  }
  return (
    <div className={`p-3 rounded-lg ${colorMap[color] ?? colorMap.gray}`}>
      <div className="text-xs opacity-70">{label}</div>
      <div className="text-xl font-bold mt-1">{value}</div>
    </div>
  )
}

function ExamCard({ title, subtitle, description, to, color, categories }: {
  title: string; subtitle: string; description: string; to: string; color: string; categories: string[]
}) {
  const colorMap: Record<string, string> = {
    blue: 'border-blue-200 hover:border-blue-400 bg-blue-50',
    green: 'border-green-200 hover:border-green-400 bg-green-50',
    purple: 'border-purple-200 hover:border-purple-400 bg-purple-50',
  }
  const btnMap: Record<string, string> = {
    blue: 'bg-blue-600 hover:bg-blue-700',
    green: 'bg-green-600 hover:bg-green-700',
    purple: 'bg-purple-600 hover:bg-purple-700',
  }
  return (
    <div className={`p-4 rounded-lg border-2 ${colorMap[color]} transition-all`}>
      <div className="font-bold text-gray-900">{title}</div>
      <div className="text-xs text-gray-500 mt-0.5">{subtitle}</div>
      <p className="text-sm text-gray-600 mt-2">{description}</p>
      <div className="flex flex-wrap gap-1 mt-3">
        {categories.map(c => (
          <span key={c} className="text-xs bg-white bg-opacity-70 px-2 py-0.5 rounded-full text-gray-600">{c}</span>
        ))}
      </div>
      <Link
        to={to}
        className={`mt-3 block text-center text-white text-sm font-medium py-2 rounded-lg ${btnMap[color]} transition-colors`}
      >
        開始する
      </Link>
    </div>
  )
}

export { calcScore }
