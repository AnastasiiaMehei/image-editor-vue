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
