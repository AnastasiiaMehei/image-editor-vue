export interface CropRect {
  x: number
  y: number
  width: number
  height: number
}

export type FilterParams = {
  brightness: number
  contrast: number
  saturation: number
  grayscale: number
  sepia: number
  blur: number
  invert: number
  opacity: number
  hueRotate: number
  brightnessFilter: number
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

export function buildReplayOperations(history: Array<Record<string, any>>) {
  const operations: Array<Record<string, any>> = []

  history.slice(1).forEach((entry, index) => {
    const previous = history[index]
    const changedFilters = FILTER_KEYS.reduce<Record<string, number>>((acc, key) => {
      if (previous?.[key] !== entry?.[key]) {
        acc[key] = entry[key]
      }
      return acc
    }, {})

    if (Object.keys(changedFilters).length > 0) {
      operations.push({ type: 'filters', values: changedFilters })
    }

    if (entry?.crop && (previous?.crop !== entry?.crop || previous?.imageDataUrl !== entry?.imageDataUrl)) {
      operations.push({ type: 'crop', crop: entry.crop })
    }
  })

  return operations
}

export function buildEditDocument(meta: { name: string; width: number; height: number }, operations: any[]) {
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
