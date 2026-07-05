import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useEditor } from './useEditor'

describe('useEditor store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts with the default editor state', () => {
    const store = useEditor()

    expect(store.originalDataUrl).toBe('')
    expect(store.current).toMatchObject({
      brightness: 100,
      contrast: 100,
      saturation: 100,
      grayscale: 0,
      sepia: 0,
      blur: 0,
      crop: null,
      imageDataUrl: null
    })
    expect(store.canUndo).toBe(false)
    expect(store.canRedo).toBe(false)
  })

  it('stores the original image and initializes history from it', () => {
    const store = useEditor()
    const dataUrl = 'data:image/png;base64,abc123'

    store.setOriginal(dataUrl)

    expect(store.originalDataUrl).toBe(dataUrl)
    expect(store.current.imageDataUrl).toBe(dataUrl)
    expect(store.current.brightness).toBe(100)
    expect(store.current.contrast).toBe(100)
  })

  it('adds history entries for updates and supports undo/redo', () => {
    const store = useEditor()
    store.setOriginal('data:image/png;base64,abc123')

    store.updateOps({ brightness: 120, contrast: 90 })

    expect(store.current.brightness).toBe(120)
    expect(store.current.contrast).toBe(90)
    expect(store.canUndo).toBe(true)

    store.undo()

    expect(store.current.brightness).toBe(100)
    expect(store.current.contrast).toBe(100)

    store.redo()

    expect(store.current.brightness).toBe(120)
    expect(store.current.contrast).toBe(90)
  })

  it('resets and clears the editor state back to defaults', () => {
    const store = useEditor()
    store.setOriginal('data:image/png;base64,abc123')
    store.updateOps({ brightness: 80, grayscale: 20 })

    store.reset()

    expect(store.current.brightness).toBe(100)
    expect(store.current.grayscale).toBe(0)
    expect(store.current.imageDataUrl).toBe('data:image/png;base64,abc123')

    store.clearOriginal()

    expect(store.originalDataUrl).toBeNull()
    expect(store.current.imageDataUrl).toBeNull()
    expect(store.current.brightness).toBe(100)
  })
})
