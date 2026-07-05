import { defineStore } from 'pinia'
import { DEFAULT_FILTERS } from '../composables/constants'

export type Ops = {
  brightness: number
  contrast: number
  saturation: number
  grayscale?: number
  sepia?: number
  blur?: number
  invert?: number
  opacity?: number
  hueRotate?: number
  brightnessFilter?: number
  crop?: { x: number; y: number; width: number; height: number } | null
  imageDataUrl?: string | null
}

const getInitialState = () => ({
  ...DEFAULT_FILTERS,
  crop: null,
  imageDataUrl: null as string | null
})

function normalizeImageDataUrl(dataUrl: string | null | undefined) {
  if (typeof dataUrl !== 'string') return null
  return dataUrl.trim() ? dataUrl : null
}

export const useEditor = defineStore('editor', {
  state: () => ({
    originalDataUrl: '' as string | null,
    history: [getInitialState()] as Ops[],
    currentIndex: 0,
  }),
  getters: {
    current(): Ops {
      return this.history[this.currentIndex]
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
      this.history = [{ ...getInitialState(), imageDataUrl: this.originalDataUrl }]
      this.currentIndex = 0
    },
    updateOps(ops: Partial<Ops>) {
      const nextImageDataUrl = normalizeImageDataUrl(ops.imageDataUrl ?? this.current.imageDataUrl ?? null)
      const newOps = { ...this.current, ...ops, imageDataUrl: nextImageDataUrl }
      this.history = this.history.slice(0, this.currentIndex + 1)
      if (this.history.length >= 50) {
        this.history.shift()
      } else {
        this.currentIndex++
      }
      this.history[this.currentIndex] = newOps
    },
    undo() {
      if (this.canUndo) this.currentIndex--
    },
    redo() {
      if (this.canRedo) this.currentIndex++
    },
    reset() {
      this.history = [{
        ...getInitialState(),
        imageDataUrl: normalizeImageDataUrl(this.originalDataUrl),
        crop: null
      }]
      this.currentIndex = 0
    },
    clearOriginal() {
      this.originalDataUrl = null
      this.history = [getInitialState()]
      this.currentIndex = 0
    }
  }
})
