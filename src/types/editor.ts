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
  brightnessFilter: number
}

export interface EditorSnapshot extends FilterParams {
  crop: CropRect | null
  imageDataUrl: string | null
}

export type ReplayOperation =
  | { type: 'filters'; values: Partial<FilterParams> }
  | { type: 'crop'; crop: CropRect | null }

export type EditorHistoryEntry =
  | { type: 'set-original'; imageDataUrl: string | null }
  | { type: 'filters'; values: Partial<FilterParams> }
  | { type: 'crop'; crop: CropRect | null; imageDataUrl: string | null }
  | { type: 'image'; imageDataUrl: string | null }

export interface EditDocument {
  version: '1'
  source: {
    name: string
    width: number
    height: number
  }
  operations: ReplayOperation[]
}
