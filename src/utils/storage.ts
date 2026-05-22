import type { AppProgress } from '../store/types'

const STORAGE_KEY = 'prplanner_progress'
const CURRENT_VERSION = 1

export function getProgress(): AppProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultProgress()
    const parsed = JSON.parse(raw) as AppProgress
    if (parsed.version !== CURRENT_VERSION) return defaultProgress()
    return parsed
  } catch {
    return defaultProgress()
  }
}

export function saveProgress(progress: AppProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...progress, lastUpdated: new Date().toISOString() }))
  } catch {
    // localStorage might be full or unavailable
  }
}

export function clearProgress(): void {
  localStorage.removeItem(STORAGE_KEY)
}

function defaultProgress(): AppProgress {
  return {
    version: CURRENT_VERSION,
    sessions: [],
    writtenRecords: [],
    questionStats: {},
    studyProgress: { completedSections: [], lastVisitedSection: null },
    lastUpdated: new Date().toISOString(),
  }
}
