import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick, ref } from 'vue'
import { useEditor } from '../store/useEditor'
import { useEditorState } from './useEditor'
import { useFilterHandlers } from './useFilterHandlers'
import { DEFAULT_FILTERS } from './constants'

describe('useEditorState composable', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('syncs filters from the store state and resets them to defaults', () => {
    const store = useEditor()
    const state = useEditorState()

    store.setOriginal('data:image/png;base64,abc123')
    store.updateOps({ brightness: 130, contrast: 80, opacity: 70 })

    state.syncStateFromStore()

    expect(state.filters.value.brightness).toBe(130)
    expect(state.filters.value.contrast).toBe(80)
    expect(state.filters.value.opacity).toBe(70)

    state.resetFilters()

    expect(state.filters.value).toMatchObject({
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
    })
  })

  it('falls back to the original image when the current history entry has an empty image url', () => {
    const store = useEditor()
    const state = useEditorState()

    store.setOriginal('data:image/png;base64,abc123')
    state.original.value = 'data:image/png;base64,abc123'
    store.updateOps({ imageDataUrl: '' })

    state.syncStateFromStore()

    expect(state.displayImageUrl.value).toBe('data:image/png;base64,abc123')
  })

  it('only commits slider values after the interaction settles', () => {
    vi.useFakeTimers()

    const store = useEditor()
    const filters = ref({ ...DEFAULT_FILTERS })
    const handlers = useFilterHandlers(filters)

    store.setOriginal('data:image/png;base64,abc123')

    handlers.onBrightnessChange(120)
    handlers.onBrightnessChange(130)
    handlers.onBrightnessChange(140)

    expect(store.history).toHaveLength(1)

    vi.advanceTimersByTime(200)

    expect(store.history).toHaveLength(2)
    expect(store.current.brightness).toBe(140)

    vi.useRealTimers()
  })

  it('restores the original image and defaults when resetting the editor state', async () => {
    const store = useEditor()
    const state = useEditorState()

    store.setOriginal('data:image/png;base64,abc123')
    state.original.value = 'data:image/png;base64,abc123'
    state.displayImageUrl.value = 'data:image/png;base64,abc123'
    store.updateOps({ brightness: 150, contrast: 90, opacity: 60 })
    state.syncStateFromStore()

    state.resetToOriginal()

    expect(state.displayImageUrl.value).toBe('data:image/png;base64,abc123')

    await nextTick()

    expect(state.filters.value).toMatchObject({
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
    })
    expect(state.displayImageUrl.value).toBe('data:image/png;base64,abc123')
    expect(store.current.imageDataUrl).toBe('data:image/png;base64,abc123')
  })
})
