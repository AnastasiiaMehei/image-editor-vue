import { defineStore } from 'pinia'
import { DEFAULT_FILTERS } from '../composables/constants'
import type { EditorHistoryEntry, EditorSnapshot, FilterParams } from '../types/editor'

function normalizeImageDataUrl(dataUrl: string | null | undefined) {
  if (typeof dataUrl !== 'string') return null
  return dataUrl.trim() ? dataUrl : null
}

function createInitialEntry(dataUrl: string | null = null): EditorHistoryEntry {
  return { type: 'set-original', imageDataUrl: normalizeImageDataUrl(dataUrl) }
}

function createDefaultSnapshot(imageDataUrl: string | null = null): EditorSnapshot {
  return {
    ...DEFAULT_FILTERS,
    crop: null,
    imageDataUrl: normalizeImageDataUrl(imageDataUrl)
  }
}

const FILTER_KEYS: Array<keyof FilterParams> = [
  'brightness',
  'contrast',
  'saturation',
  'grayscale',
  'sepia',
  'blur',
  'invert',
  'opacity',
  'hueRotate',
  'brightnessFilter'
]

function getFilterValues(ops: Partial<Record<string, unknown>>): Partial<FilterParams> {
  return FILTER_KEYS.reduce<Partial<FilterParams>>((acc, key) => {
    if (Object.prototype.hasOwnProperty.call(ops, key)) {
      acc[key] = ops[key] as FilterParams[typeof key]
    }
    return acc
  }, {})
}

function applyHistoryEntry(snapshot: EditorSnapshot, entry: EditorHistoryEntry): EditorSnapshot {
  switch (entry.type) {
    case 'set-original':
      return { ...snapshot, imageDataUrl: normalizeImageDataUrl(entry.imageDataUrl) }
    case 'filters':
      return { ...snapshot, ...entry.values }
    case 'crop':
      return {
        ...snapshot,
        crop: entry.crop,
        imageDataUrl: normalizeImageDataUrl(entry.imageDataUrl ?? snapshot.imageDataUrl)
      }
    case 'image':
      return { ...snapshot, imageDataUrl: normalizeImageDataUrl(entry.imageDataUrl) }
    default:
      return snapshot
  }
}

function getSnapshotFromHistory(history: EditorHistoryEntry[], currentIndex: number): EditorSnapshot {
  return history.slice(0, currentIndex + 1).reduce(applyHistoryEntry, createDefaultSnapshot())
}

export const useEditor = defineStore('editor', {
  state: () => ({
    originalDataUrl: '' as string | null,
    history: [createInitialEntry()] as EditorHistoryEntry[],
    currentIndex: 0,
  }),
  getters: {
    current(): EditorSnapshot {
      return getSnapshotFromHistory(this.history, this.currentIndex)
    },
    canUndo(): boolean {
      return this.currentIndex > 0
    },
    canRedo(): boolean {
      return this.currentIndex < this.history.length - 1
    },
  },
  actions: {
    setOriginal(dataUrl: string) {
      this.originalDataUrl = normalizeImageDataUrl(dataUrl)
      this.history = [createInitialEntry(this.originalDataUrl)]
      this.currentIndex = 0
    },
    updateOps(ops: Partial<Record<string, unknown>>) {
      const filterValues = getFilterValues(ops)
      const hasFilters = Object.keys(filterValues).length > 0
      const hasCrop = Object.prototype.hasOwnProperty.call(ops, 'crop')
      const hasImage = Object.prototype.hasOwnProperty.call(ops, 'imageDataUrl')

      if (!hasFilters && !hasCrop && !hasImage) return

      let nextEntry: EditorHistoryEntry

      if (hasFilters) {
        nextEntry = { type: 'filters', values: filterValues }
      } else if (hasCrop) {
        nextEntry = {
          type: 'crop',
          crop: (ops.crop as EditorSnapshot['crop']) ?? null,
          imageDataUrl: normalizeImageDataUrl((ops.imageDataUrl as string | null | undefined) ?? this.current.imageDataUrl ?? null)
        }
      } else {
        nextEntry = { type: 'image', imageDataUrl: normalizeImageDataUrl(ops.imageDataUrl as string | null | undefined) }
      }

      const nextHistory = this.history.slice(0, this.currentIndex + 1)
      if (nextHistory.length >= 50) {
        nextHistory.shift()
      }
      nextHistory.push(nextEntry)
      this.history = nextHistory
      this.currentIndex = nextHistory.length - 1
    },
    undo() {
      if (this.canUndo) this.currentIndex--
    },
    redo() {
      if (this.canRedo) this.currentIndex++
    },
    reset() {
      this.history = [createInitialEntry(this.originalDataUrl)]
      this.currentIndex = 0
    },
    clearOriginal() {
      this.originalDataUrl = null
      this.history = [createInitialEntry(null)]
      this.currentIndex = 0
    }
  }
})
