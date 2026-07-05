export interface CropRect {
  x: number
  y: number
  width: number
  height: number
}

export function getDefaultCropRect(sourceSize: { width: number; height: number }): CropRect {
  return {
    x: 0,
    y: 0,
    width: sourceSize.width,
    height: sourceSize.height
  }
}

export function clampCropRect(rect: CropRect, sourceSize: { width: number; height: number }): CropRect {
  const minSize = 20
  const maxWidth = Math.max(sourceSize.width, minSize)
  const maxHeight = Math.max(sourceSize.height, minSize)

  const x = Math.min(Math.max(Math.round(rect.x), 0), maxWidth - minSize)
  const y = Math.min(Math.max(Math.round(rect.y), 0), maxHeight - minSize)
  const width = Math.min(Math.max(Math.round(rect.width), minSize), maxWidth - x)
  const height = Math.min(Math.max(Math.round(rect.height), minSize), maxHeight - y)

  return { x, y, width, height }
}
