import { useReducer, useRef } from 'react'
import type { Question, QuizMode, AnswerRecord } from '../store/types'
import { shuffle } from '../utils/shuffle'
import { calcScore } from '../utils/scoring'

type QuizPhase = 'idle' | 'answering' | 'reviewing' | 'finished'

interface QuizState {
  phase: QuizPhase
  questions: Question[]
  currentIndex: number
  selectedKey: string | null
  answers: Record<string, AnswerRecord>
  mode: QuizMode
  categoryIds: string[]
  startedAt: Date | null
}

type QuizAction =
  | { type: 'INIT'; questions: Question[]; mode: QuizMode; categoryIds: string[] }
  | { type: 'SELECT'; key: string; timeSpent: number }
  | { type: 'NEXT' }
  | { type: 'RESET' }

function reducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case 'INIT':
      return {
        ...state,
        phase: 'answering',
        questions: shuffle(action.questions),
        currentIndex: 0,
        selectedKey: null,
        answers: {},
        mode: action.mode,
        categoryIds: action.categoryIds,
        startedAt: new Date(),
      }
    case 'SELECT': {
      const q = state.questions[state.currentIndex]
      return {
        ...state,
        phase: 'reviewing',
        selectedKey: action.key,
        answers: {
          ...state.answers,
          [q.id]: { selectedKey: action.key, isCorrect: action.key === q.correctKey, timeSpentSeconds: action.timeSpent },
        },
      }
    }
    case 'NEXT': {
      const next = state.currentIndex + 1
      if (next >= state.questions.length) {
        return { ...state, phase: 'finished' }
      }
      return { ...state, phase: 'answering', currentIndex: next, selectedKey: null }
    }
    case 'RESET':
      return initialState
  }
}

const initialState: QuizState = {
  phase: 'idle',
  questions: [],
  currentIndex: 0,
  selectedKey: null,
  answers: {},
  mode: 'mixed',
  categoryIds: [],
  startedAt: null,
}

export function useQuiz() {
  const [state, dispatch] = useReducer(reducer, initialState)
  const questionStartTime = useRef<number>(Date.now())

  const initSession = (questions: Question[], mode: QuizMode, categoryIds: string[]) => {
    questionStartTime.current = Date.now()
    dispatch({ type: 'INIT', questions, mode, categoryIds })
  }

  const selectAnswer = (key: string) => {
    const timeSpent = Math.round((Date.now() - questionStartTime.current) / 1000)
    dispatch({ type: 'SELECT', key, timeSpent })
  }

  const nextQuestion = () => {
    questionStartTime.current = Date.now()
    dispatch({ type: 'NEXT' })
  }

  const reset = () => dispatch({ type: 'RESET' })

  const currentQuestion = state.questions[state.currentIndex] ?? null
  const correctCount = Object.values(state.answers).filter(a => a.isCorrect).length
  const score = calcScore(correctCount, state.questions.length)

  return { state, currentQuestion, correctCount, score, initSession, selectAnswer, nextQuestion, reset }
}
