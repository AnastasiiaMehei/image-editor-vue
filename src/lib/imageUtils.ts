import type { CropRect, EditorHistoryEntry, FilterParams, ReplayOperation } from '../types/editor'

export type { CropRect, FilterParams } from '../types/editor'

export function getScaledCanvasSize(naturalWidth: number, naturalHeight: number, maxWidth: number, maxHeight: number) {
  if (naturalWidth <= 0 || naturalHeight <= 0) {
    return { width: 1, height: 1 }
  }

  const scale = Math.min(1, maxWidth / naturalWidth, maxHeight / naturalHeight)
  return {
    width: Math.max(1, Math.round(naturalWidth * scale)),
    height: Math.max(1, Math.round(naturalHeight * scale))
  }
}

export function createCroppedImageUrl(sourceDataUrl: string, cropRect: CropRect): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = cropRect.width
      canvas.height = cropRect.height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(sourceDataUrl)
        return
      }
      ctx.drawImage(
        img,
        cropRect.x,
        cropRect.y,
        cropRect.width,
        cropRect.height,
        0,
        0,
        cropRect.width,
        cropRect.height
      )
      resolve(canvas.toDataURL('image/png'))
    }
    img.onerror = () => {
      resolve(sourceDataUrl)
    }
    img.src = sourceDataUrl
  })
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

const FILTER_KEYS = [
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
] as const

function isOperationEntry(entry: unknown): entry is EditorHistoryEntry {
  return typeof entry === 'object' && entry !== null && 'type' in entry
}

export function buildReplayOperations(history: Array<EditorHistoryEntry | Record<string, unknown>>): ReplayOperation[] {
  return history.slice(1).flatMap((entry, index) => {
    const previous = history[index]

    if (isOperationEntry(entry)) {
      if (entry.type === 'filters' && Object.keys(entry.values).length > 0) {
        return [{ type: 'filters', values: entry.values } as ReplayOperation]
      }

      if (entry.type === 'crop') {
        return [{ type: 'crop', crop: entry.crop } as ReplayOperation]
      }

      return []
    }

    const changedFilters = FILTER_KEYS.reduce<Record<string, number>>((acc, key) => {
      if (previous?.[key] !== entry?.[key]) {
        acc[key] = entry[key] as number
      }
      return acc
    }, {})

    const operations: ReplayOperation[] = []
    if (Object.keys(changedFilters).length > 0) {
      operations.push({ type: 'filters', values: changedFilters })
    }

    if (entry?.crop && (previous?.crop !== entry?.crop || previous?.imageDataUrl !== entry?.imageDataUrl)) {
      operations.push({ type: 'crop', crop: entry.crop as CropRect })
    }

    return operations
  })
}

export function buildEditDocument(meta: { name: string; width: number; height: number }, operations: ReplayOperation[]) {
  return {
    version: '1',
    source: meta,
    operations
  }
}

export function getImageMetadata(sourceDataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') {
      resolve({ width: 0, height: 0 })
      return
    }

    const img = new Image()
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight })
    }
    img.onerror = () => {
      resolve({ width: 0, height: 0 })
    }
    img.src = sourceDataUrl
  })
}
