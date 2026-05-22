import { useState } from 'react'
import { KEY_TOPICS_SECTIONS, KEY_TOPICS_META } from '../data'
import { useProgress } from '../hooks/useProgress'
import type { StudySection } from '../store/types'

export function Study() {
  const { progress, markSectionRead } = useProgress()
  const [selectedId, setSelectedId] = useState(KEY_TOPICS_SECTIONS[0]?.id ?? '')

  const section = KEY_TOPICS_SECTIONS.find(s => s.id === selectedId) as StudySection | undefined
  const isCompleted = progress.studyProgress.completedSections.includes(selectedId)

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">{KEY_TOPICS_META.title}</h1>
        <p className="text-sm text-gray-500 mt-1">{KEY_TOPICS_META.description}</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        {/* Sidebar */}
        <aside className="sm:w-56 flex-shrink-0">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            {KEY_TOPICS_SECTIONS.map(s => {
              const done = progress.studyProgress.completedSections.includes(s.id)
              return (
                <button
                  key={s.id}
                  onClick={() => setSelectedId(s.id)}
                  className={`w-full text-left px-4 py-3 text-sm border-b border-gray-100 last:border-b-0 transition-colors flex items-center gap-2 ${
                    selectedId === s.id ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${done ? 'bg-green-500' : 'bg-gray-300'}`} />
                  <span className="leading-tight">{s.title}</span>
                </button>
              )
            })}
          </div>
          <div className="mt-2 text-xs text-gray-400 text-center">
            {progress.studyProgress.completedSections.length} / {KEY_TOPICS_SECTIONS.length} 完了
          </div>
        </aside>

        {/* Content */}
        {section && (
          <div className="flex-1 space-y-4">
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-900 text-lg">{section.title}</h2>
                {isCompleted && (
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">読了済み</span>
                )}
              </div>
              <p className="text-gray-700 leading-relaxed text-sm whitespace-pre-line">{section.content}</p>
            </div>

            {/* Key Terms */}
            {section.keyTerms.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <h3 className="font-semibold text-gray-800 mb-3 text-sm">重要用語</h3>
                <div className="space-y-3">
                  {section.keyTerms.map(kw => (
                    <div key={kw.term} className="flex gap-3">
                      <span className="font-medium text-blue-700 text-sm whitespace-nowrap min-w-0">{kw.term}</span>
                      <span className="text-gray-600 text-sm leading-relaxed">{kw.definition}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Exam Points */}
            {section.examPoints.length > 0 && (
              <div className="bg-yellow-50 rounded-xl border border-yellow-200 p-5">
                <h3 className="font-semibold text-yellow-800 mb-3 text-sm">試験ポイント</h3>
                <ul className="space-y-2">
                  {section.examPoints.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-yellow-900">
                      <span className="text-yellow-600 font-bold mt-0.5 flex-shrink-0">★</span>
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {!isCompleted && (
              <button
                onClick={() => markSectionRead(section.id)}
                className="w-full py-2.5 bg-white border-2 border-green-400 text-green-700 hover:bg-green-50 font-medium rounded-lg transition-colors text-sm"
              >
                読了済みとしてマーク
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
