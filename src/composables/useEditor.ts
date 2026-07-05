import { computed, nextTick, ref } from 'vue'
import { useEditor } from '../store/useEditor'
import type { FilterParams, CropRect } from '../lib/imageUtils'
import { DEFAULT_FILTERS } from './constants'
import { getImageMetadata } from '../lib/imageUtils'

function normalizeImageDataUrl(dataUrl: string | null | undefined) {
  if (typeof dataUrl !== 'string') return null
  return dataUrl.trim() ? dataUrl : null
}

export function useEditorState() {
  const store = useEditor()
  const original = ref<string | null>(null)
  const displayImageUrl = ref<string | null>(null)
  const imageMetadata = ref<{ width: number; height: number }>({ width: 0, height: 0 })
  const cropData = ref<CropRect | null>(null)
  const pendingCropData = ref<CropRect | null>(null)
  const cropActive = ref(false)

  const activeCrop = computed(() => {
    if (cropActive.value) {
      return pendingCropData.value || cropData.value
    }
    return null
  })

  const filters = ref<FilterParams>({ ...DEFAULT_FILTERS })

  function resetFilters() {
    filters.value = { ...DEFAULT_FILTERS }
  }

  async function refreshImageMetadata(sourceDataUrl: string | null) {
    if (!sourceDataUrl) {
      imageMetadata.value = { width: 0, height: 0 }
      return
    }

    const metadata = await getImageMetadata(sourceDataUrl)
    imageMetadata.value = metadata
  }

  function syncStateFromStore() {
    const cur = store.current
    filters.value.brightness = cur.brightness
    filters.value.contrast = cur.contrast
    filters.value.saturation = cur.saturation
    filters.value.grayscale = cur.grayscale || 0
    filters.value.sepia = cur.sepia || 0
    filters.value.blur = cur.blur || 0
    filters.value.invert = cur.invert || 0
    filters.value.opacity = cur.opacity ?? 100
    filters.value.hueRotate = cur.hueRotate || 0
    filters.value.brightnessFilter = cur.brightnessFilter ?? 100
    const sourceDataUrl = normalizeImageDataUrl(cur.imageDataUrl) || original.value || store.originalDataUrl || null
    if (sourceDataUrl) {
      displayImageUrl.value = sourceDataUrl
      void refreshImageMetadata(sourceDataUrl)
    } else {
      displayImageUrl.value = null
      imageMetadata.value = { width: 0, height: 0 }
    }
  }

  function resetToOriginal() {
    const restoredImageUrl = normalizeImageDataUrl(store.originalDataUrl) || original.value

    store.reset()
    resetFilters()

    if (restoredImageUrl) {
      original.value = restoredImageUrl
      displayImageUrl.value = restoredImageUrl
      void refreshImageMetadata(restoredImageUrl)
    } else {
      original.value = null
      displayImageUrl.value = null
      imageMetadata.value = { width: 0, height: 0 }
    }
  }

  return {
    store,
    original,
    displayImageUrl,
    imageMetadata,
    cropData,
    pendingCropData,
    cropActive,
    activeCrop,
    filters,
    resetFilters,
    syncStateFromStore,
    resetToOriginal
  }
}
