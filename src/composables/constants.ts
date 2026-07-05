import type { FilterParams } from '../lib/imageUtils'

/**
 * Default filter values used throughout the application
 */
export const DEFAULT_FILTERS: FilterParams = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  grayscale: 0,
  sepia: 0,
  blur: 0,
  invert: 0,
  opacity: 100,
  hueRotate: 0,
  brightnessFilter: 100
}

/**
 * Returns a copy of default filters to avoid mutations
 */
export function getDefaultFilters(): FilterParams {
  return { ...DEFAULT_FILTERS }
}
