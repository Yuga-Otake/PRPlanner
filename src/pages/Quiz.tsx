import { useEffect, useRef } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useQuiz } from '../hooks/useQuiz'
import { useProgress } from '../hooks/useProgress'
import { ALL_QUESTIONS, QUESTIONS_BY_CATEGORY } from '../data'
import type { QuizMode, QuizSession } from '../store/types'
import { shuffle } from '../utils/shuffle'

export function Quiz() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { state, currentQuestion, correctCount, score, initSession, selectAnswer, nextQuestion } = useQuiz()
  const { progress, saveSession, toggleFlag } = useProgress()
  const initialized = useRef(false)

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true

    const mode = (searchParams.get('mode') ?? 'mixed') as QuizMode
    const categoryIds = searchParams.get('categoryIds')?.split(',').filter(Boolean) ?? []
    const count = Number(searchParams.get('count') ?? 10)

    let pool = ALL_QUESTIONS
    if (mode === 'category' && categoryIds.length > 0) {
      pool = categoryIds.flatMap(id => QUESTIONS_BY_CATEGORY[id] ?? [])
    } else if (mode === 'flagged') {
      pool = ALL_QUESTIONS.filter(q => {
        const stat = progress.questionStats[q.id]
        return stat && (stat.isFlagged || (stat.timesAnswered >= 2 && stat.timesCorrect / stat.timesAnswered < 0.6))
      })
    }

    const selected = shuffle(pool).slice(0, mode === 'mock' ? pool.length : count)
    if (selected.length === 0) {
      navigate('/quiz/setup')
      return
    }
    initSession(selected, mode, categoryIds)
  }, [])  // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (state.phase === 'finished') {
      const session: QuizSession = {
        id: crypto.randomUUID(),
        startedAt: state.startedAt?.toISOString() ?? new Date().toISOString(),
        completedAt: new Date().toISOString(),
        mode: state.mode,
        categoryIds: state.categoryIds,
        questionIds: state.questions.map(q => q.id),
        answers: state.answers,
        score,
        totalQuestions: state.questions.length,
        correctCount,
      }
      saveSession(session)
      navigate(`/quiz/results/${session.id}`, { state: { session } })
    }
  }, [state.phase])  // eslint-disable-line react-hooks/exhaustive-deps

  if (state.phase === 'idle' || !currentQuestion) {
    return <div className="text-center py-12 text-gray-400">読み込み中...</div>
  }

  const isFlagged = progress.questionStats[currentQuestion.id]?.isFlagged ?? false
  const answered = state.phase === 'reviewing'

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Progress */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-500">
          {state.currentIndex + 1} / {state.questions.length}問
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => toggleFlag(currentQuestion.id)}
            className={`text-xs px-2 py-1 rounded border ${isFlagged ? 'bg-orange-100 border-orange-300 text-orange-700' : 'border-gray-200 text-gray-400 hover:border-orange-300'}`}
          >
            {isFlagged ? '★ フラグ中' : '☆ フラグ'}
          </button>
          <span className={`text-xs px-2 py-1 rounded font-medium ${
            currentQuestion.difficulty === 'basic' ? 'bg-green-100 text-green-700' :
            currentQuestion.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-700' :
            'bg-red-100 text-red-700'
          }`}>
            {currentQuestion.difficulty === 'basic' ? '基礎' : currentQuestion.difficulty === 'intermediate' ? '標準' : '応用'}
          </span>
        </div>
      </div>

      <div className="w-full bg-gray-200 rounded-full h-1.5">
        <div
          className="bg-blue-500 h-1.5 rounded-full transition-all"
          style={{ width: `${((state.currentIndex) / state.questions.length) * 100}%` }}
        />
      </div>

      {/* Question */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="text-xs text-gray-400 mb-3">{currentQuestion.subCategory}</div>
        <p className="text-gray-900 leading-relaxed font-medium">{currentQuestion.text}</p>
      </div>

      {/* Choices */}
      <div className="space-y-2">
        {currentQuestion.choices.map(choice => {
          const isSelected = state.selectedKey === choice.key
          const isCorrect = choice.key === currentQuestion.correctKey
          let cls = 'w-full text-left p-4 rounded-lg border-2 transition-all '

          if (!answered) {
            cls += 'border-gray-200 hover:border-blue-400 bg-white hover:bg-blue-50'
          } else if (isCorrect) {
            cls += 'border-green-500 bg-green-50 text-green-800'
          } else if (isSelected) {
            cls += 'border-red-400 bg-red-50 text-red-800'
          } else {
            cls += 'border-gray-100 bg-gray-50 text-gray-400'
          }

          return (
            <button
              key={choice.key}
              onClick={() => !answered && selectAnswer(choice.key)}
              disabled={answered}
              className={cls}
            >
              <span className="font-bold mr-2">{choice.key}.</span>
              {choice.text}
            </button>
          )
        })}
      </div>

      {/* Explanation */}
      {answered && (
        <div className={`p-4 rounded-lg border ${state.answers[currentQuestion.id]?.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
          <div className={`font-semibold text-sm mb-2 ${state.answers[currentQuestion.id]?.isCorrect ? 'text-green-700' : 'text-red-700'}`}>
            {state.answers[currentQuestion.id]?.isCorrect ? '正解！' : `不正解（正解: ${currentQuestion.correctKey}）`}
          </div>
          <p className="text-sm text-gray-700 leading-relaxed">{currentQuestion.explanation}</p>
          <div className="flex flex-wrap gap-1 mt-3">
            {currentQuestion.tags.map(tag => (
              <span key={tag} className="text-xs bg-white bg-opacity-70 px-2 py-0.5 rounded-full text-gray-500">#{tag}</span>
            ))}
          </div>
        </div>
      )}

      {answered && (
        <button
          onClick={nextQuestion}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
        >
          {state.currentIndex + 1 >= state.questions.length ? '結果を見る' : '次の問題'}
        </button>
      )}
    </div>
  )
}
