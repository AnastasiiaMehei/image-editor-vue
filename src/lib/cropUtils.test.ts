import { describe, expect, it } from 'vitest'
import { clampCropRect, getDefaultCropRect } from './cropUtils'

describe('getDefaultCropRect', () => {
  it('uses the full image bounds for the first crop selection', () => {
    expect(getDefaultCropRect({ width: 1600, height: 1200 })).toEqual({
      x: 0,
      y: 0,
      width: 1600,
      height: 1200
    })
  })
})

describe('clampCropRect', () => {
  it('keeps the crop inside the image bounds when resizing past the right edge', () => {
    expect(clampCropRect({ x: 1000, y: 40, width: 600, height: 240 }, { width: 1200, height: 900 })).toEqual({
      x: 1000,
      y: 40,
      width: 200,
      height: 240
    })
  })

  it('keeps the crop inside the image bounds when resizing past the left edge', () => {
    expect(clampCropRect({ x: -200, y: -50, width: 400, height: 300 }, { width: 600, height: 400 })).toEqual({
      x: 0,
      y: 0,
      width: 400,
      height: 300
    })
  })
})
