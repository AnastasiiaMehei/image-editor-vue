import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { buildEditDocument, buildReplayOperations, createCroppedImageUrl, getImageMetadata, getScaledCanvasSize } from './imageUtils'

class MockCanvasContext {
  drawImage: ReturnType<typeof vi.fn> = vi.fn()
}

class MockCanvasElement {
  width: number = 0
  height: number = 0
  private readonly ctx: MockCanvasContext = new MockCanvasContext()

  getContext(): MockCanvasContext {
    return this.ctx
  }

  toDataURL(): string {
    return 'data:image/png;base64,cropped'
  }
}

const mockCreateElement = vi.fn<() => MockCanvasElement>(() => new MockCanvasElement())

class MockImage {
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  naturalWidth: number = 100
  naturalHeight: number = 100
  private _src: string = ''

  set src(value: string) {
    this._src = value
    queueMicrotask(() => this.onload?.())
  }

  get src(): string {
    return this._src
  }
}

describe('imageUtils', () => {
  beforeEach(() => {
    vi.stubGlobal('Image', MockImage)
    vi.stubGlobal('document', {
      createElement: mockCreateElement
    })
    vi.stubGlobal('HTMLCanvasElement', MockCanvasElement)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('builds an edit document payload with metadata and operations', () => {
    const payload = buildEditDocument(
      { name: 'edited-image.png', width: 800, height: 600 },
      [{ brightness: 120 }]
    )

    expect(payload).toEqual({
      version: '1',
      source: { name: 'edited-image.png', width: 800, height: 600 },
      operations: [{ brightness: 120 }]
    })
  })

  it('creates a replayable operation list from sequential editor states', () => {
    const operations = buildReplayOperations([
      {
        brightness: 100,
        contrast: 100,
        saturation: 100,
        grayscale: 0,
        sepia: 0,
        blur: 0,
        invert: 0,
        opacity: 100,
        hueRotate: 0,
        brightnessFilter: 100,
        crop: null,
        imageDataUrl: null
      },
      {
        brightness: 120,
        contrast: 90,
        saturation: 100,
        grayscale: 0,
        sepia: 0,
        blur: 0,
        invert: 0,
        opacity: 100,
        hueRotate: 0,
        brightnessFilter: 100,
        crop: null,
        imageDataUrl: null
      },
      {
        brightness: 120,
        contrast: 90,
        saturation: 100,
        grayscale: 0,
        sepia: 0,
        blur: 0,
        invert: 0,
        opacity: 100,
        hueRotate: 0,
        brightnessFilter: 100,
        crop: { x: 10, y: 20, width: 30, height: 40 },
        imageDataUrl: 'data:image/png;base64,cropped'
      }
    ])

    expect(operations).toEqual([
      { type: 'filters', values: { brightness: 120, contrast: 90 } },
      { type: 'crop', crop: { x: 10, y: 20, width: 30, height: 40 } }
    ])
  })

  it('scales preview canvas dimensions to fit the visible area without exceeding source size', () => {
    const size = getScaledCanvasSize(4000, 3000, 1200, 900)

    expect(size).toEqual({ width: 1200, height: 900 })
  })

  it('creates a cropped image data URL from the source image', async () => {
    const result: string = await createCroppedImageUrl('data:image/png;base64,source', {
      x: 10,
      y: 20,
      width: 30,
      height: 40
    })

    expect(result).toBe('data:image/png;base64,cropped')
  })

  it('reads image dimensions from a data URL', async () => {
    const metadata = await getImageMetadata('data:image/png;base64,source')

    expect(metadata).toEqual({ width: 100, height: 100 })
  })
})
