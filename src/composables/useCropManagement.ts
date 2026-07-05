import { ref, computed, Ref } from 'vue'
import { useEditor } from '../store/useEditor'
import { createCroppedImageUrl } from '../lib/imageUtils'
import type { CropRect } from '../lib/imageUtils'

/**
 * Composable for managing crop state and operations
 * Handles crop activation, cancellation, and application
 */
export function useCropManagement(displayImageUrl: Ref<string | null>) {
  const store = useEditor()
  
  const cropData = ref<CropRect | null>(null)
  const pendingCropData = ref<CropRect | null>(null)
  const cropActive = ref(false)

  const activeCrop = computed(() => {
    if (cropActive.value) {
      return pendingCropData.value || cropData.value
    }
    return null
  })

  function startCrop() {
    cropActive.value = true
    pendingCropData.value = null
    cropData.value = null
  }

  function cancelCrop() {
    cropActive.value = false
    cropData.value = null
    pendingCropData.value = null
  }

  async function applyCrop() {
    const data = pendingCropData.value
    if (!data || !displayImageUrl.value) return

    const nextImageUrl = await createCroppedImageUrl(displayImageUrl.value, data)
    displayImageUrl.value = nextImageUrl
    store.updateOps({ crop: null, imageDataUrl: nextImageUrl })
    cropData.value = null
    cropActive.value = false
    pendingCropData.value = null

    cropData.value = null
    cropActive.value = false
    pendingCropData.value = null
  }

  function onCropChange(newCropData: any) {
    if (!cropActive.value) return
    pendingCropData.value = newCropData
  }

  function resetCropState() {
    cropData.value = null
    cropActive.value = false
    pendingCropData.value = null
  }

  return {
    cropData,
    pendingCropData,
    cropActive,
    activeCrop,
    startCrop,
    cancelCrop,
    applyCrop,
    onCropChange,
    resetCropState
  }
}
