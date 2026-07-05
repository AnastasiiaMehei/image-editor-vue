import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { useEditor } from '../store/useEditor'
import { useEditorState } from './useEditor'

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
