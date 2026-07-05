export interface CropRect {
  x: number
  y: number
  width: number
  height: number
}

export interface FilterParams {
  brightness: number
  contrast: number
  saturation: number
  grayscale: number
  sepia: number
  blur: number
  invert: number
  opacity: number
  hueRotate: number
  dropShadow: number
  brightnessFilter: number
}

export type Op = {
  brightness: number
  contrast: number
  saturation: number
  grayscale?: number
  sepia?: number
  blur?: number
  invert?: number
  opacity?: number
  hueRotate?: number
  dropShadow?: number
  brightnessFilter?: number
  crop?: CropRect | null
  imageDataUrl?: string | null
}

export interface EditDocument {
  version: '1'
  source: {
    name: string
    width: number
    height: number
  }
  operations: Op[]
}
