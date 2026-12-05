// Which lessons this phone has finished. Kept on the device only.

import { useSyncExternalStore } from 'react'
import { STORAGE_KEYS } from '../lib/storageKeys'

const KEY = STORAGE_KEYS.lessonsDone
const listeners = new Set<() => void>()

function read(): string[] {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

let snapshot = typeof localStorage === 'undefined' ? [] : read()

export function markLessonDone(topicId: string): void {
  if (snapshot.includes(topicId)) return
  snapshot = [...snapshot, topicId]
  try {
    localStorage.setItem(KEY, JSON.stringify(snapshot))
  } catch {
    // Storage full or blocked: progress just isn't remembered.
  }
  listeners.forEach((l) => l())
}

/** Re-read storage (for tests and other tabs). */
export function refreshLessonProgress(): void {
  snapshot = read()
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) refreshLessonProgress()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useLessonsDone(): string[] {
  return useSyncExternalStore(subscribe, () => snapshot, () => snapshot)
}
