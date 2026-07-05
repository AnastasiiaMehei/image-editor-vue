<template>
  <div class="preview" ref="previewRef">
    <canvas class="preview__canvas" ref="canvasRef" />
    <div
      v-if="cropActive && cropRect"
      class="preview__crop-overlay"
      :style="overlayStyle"
      @pointerdown.stop.prevent="onOverlayPointerDown($event, 'move')"
    >
      <div class="preview__crop-size">{{ Math.round(cropRect.width) }} × {{ Math.round(cropRect.height) }}</div>
      <div
        v-for="handle in handles"
        :key="handle.name"
        class="preview__crop-handle"
        :class="`preview__crop-handle--${handle.name}`"
        @pointerdown.stop.prevent="onOverlayPointerDown($event, handle.name)"
      />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted, watch, PropType, computed, toRef } from 'vue'
import { clampCropRect, getDefaultCropRect } from '../lib/cropUtils'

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

export interface CropData {
  x: number
  y: number
  width: number
  height: number
}

export default defineComponent({
  props: {
    sourceImageUrl: {
      type: String as PropType<string | null>,
      default: null
    },
    filters: {
      type: Object as () => FilterParams,
      required: true
    },
    crop: {
      type: Object as PropType<CropData | null>,
      default: null
    },
    cropActive: {
      type: Boolean,
      default: false
    }
  },
  emits: ['render-complete', 'crop-change'],
  setup(props, { emit }) {
    const canvasRef = ref<HTMLCanvasElement | null>(null)
    const previewRef = ref<HTMLDivElement | null>(null)
    let sourceImg: HTMLImageElement | null = null
    const cropRect = ref<CropData | null>(null)
    const cropActive = toRef(props, 'cropActive')
    const dragState = ref<{ handle: string | null; startX: number; startY: number; rect: CropData | null }>({ handle: null, startX: 0, startY: 0, rect: null })
    const handles = [
      { name: 'nw' },
      { name: 'n' },
      { name: 'ne' },
      { name: 'e' },
      { name: 'se' },
      { name: 's' },
      { name: 'sw' },
      { name: 'w' }
    ]

    function clearPreview() {
      const canvas = canvasRef.value
      if (!canvas) return

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      ctx.clearRect(0, 0, canvas.width, canvas.height)
      canvas.width = 0
      canvas.height = 0
      cropRect.value = null
    }

    function loadSourceImage() {
      return new Promise<void>((resolve) => {
        cropRect.value = null

        if (!props.sourceImageUrl) {
          clearPreview()
          resolve()
          return
        }

        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => {
          sourceImg = img
          renderPreview()
          resolve()
        }
        img.src = props.sourceImageUrl
      })
    }

    const overlayStyle = computed(() => {
      if (!cropRect.value || !canvasRef.value || !previewRef.value) return {}
      const canvasRect = canvasRef.value.getBoundingClientRect()
      const previewRect = previewRef.value.getBoundingClientRect()
      const scaleX = canvasRect.width / (canvasRef.value.width || 1)
      const scaleY = canvasRect.height / (canvasRef.value.height || 1)
      const rect = cropRect.value
      return {
        left: `${(canvasRect.left - previewRect.left) + rect.x * scaleX}px`,
        top: `${(canvasRect.top - previewRect.top) + rect.y * scaleY}px`,
        width: `${rect.width * scaleX}px`,
        height: `${rect.height * scaleY}px`
      }
    })

    function setDefaultCropRect() {
      if (!sourceImg) return
      const rect = getDefaultCropRect({ width: sourceImg.naturalWidth, height: sourceImg.naturalHeight })
      cropRect.value = rect
      emit('crop-change', rect)
    }

    function renderPreview() {
      const canvas = canvasRef.value
      if (!canvas) return

      if (!props.sourceImageUrl || !sourceImg) {
        clearPreview()
        return
      }

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const f = props.filters
      const b = f.brightness / 100
      const c = f.contrast / 100
      const s = f.saturation / 100
      const g = f.grayscale / 100
      const se = f.sepia / 100
      const blur = f.blur
      const inv = f.invert / 100
      const opacity = f.opacity / 100
      const hue = f.hueRotate
      const brighten = f.brightnessFilter / 100
      const filterValue = `brightness(${b * brighten}) contrast(${c}) saturate(${s}) grayscale(${g}) sepia(${se}) blur(${blur}px) invert(${inv}) opacity(${opacity}) hue-rotate(${hue}deg)`

      canvas.width = sourceImg.naturalWidth
      canvas.height = sourceImg.naturalHeight
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.filter = filterValue

      if (props.crop && !props.cropActive) {
        ctx.drawImage(sourceImg, props.crop.x, props.crop.y, props.crop.width, props.crop.height, 0, 0, props.crop.width, props.crop.height)
      } else {
        ctx.drawImage(sourceImg, 0, 0)
      }

      ctx.filter = 'none'
      emit('render-complete')
    }

    watch(
      () => props.sourceImageUrl,
      async (newUrl) => {
        sourceImg = null
        cropRect.value = null
        if (newUrl) {
          await loadSourceImage()
        } else {
          clearPreview()
        }
      },
      { flush: 'post' }
    )

    watch(
      () => [props.cropActive, props.crop],
      () => {
        if (props.cropActive) {
        if (!props.crop && sourceImg) {
          setDefaultCropRect()
        } else if (props.crop) {
          cropRect.value = { ...props.crop }
        }
      } else {
        cropRect.value = null
      }
      renderPreview()
      },
      { deep: true }
    )

    watch(
      () => props.filters,
      () => {
        requestAnimationFrame(() => renderPreview())
      },
      { deep: true }
    )

    function getPointerPosition(event: PointerEvent) {
      const canvas = canvasRef.value
      if (!canvas) return null
      const rect = canvas.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      const scaleX = (canvas.width || 1) / rect.width
      const scaleY = (canvas.height || 1) / rect.height
      return { x: x * scaleX, y: y * scaleY }
    }

    function clampRect(rect: CropData) {
      if (!sourceImg) return rect
      return clampCropRect(rect, { width: sourceImg.naturalWidth, height: sourceImg.naturalHeight })
    }

    function updateCropRect(handle: string | null, dx: number, dy: number) {
      if (!cropRect.value) return
      const baseRect = dragState.value.rect ?? cropRect.value
      const rect = { ...baseRect }
      const minSize = 20

      switch (handle) {
        case 'move': {
          const maxX = (sourceImg?.naturalWidth ?? rect.width) - rect.width
          const maxY = (sourceImg?.naturalHeight ?? rect.height) - rect.height
          rect.x = Math.min(Math.max(Math.round(rect.x + dx), 0), Math.max(maxX, 0))
          rect.y = Math.min(Math.max(Math.round(rect.y + dy), 0), Math.max(maxY, 0))
          break
        }
        case 'nw': {
          const rightEdge = rect.x + rect.width
          const bottomEdge = rect.y + rect.height
          rect.x = Math.min(Math.max(Math.round(rect.x + dx), 0), Math.max(rightEdge - minSize, 0))
          rect.y = Math.min(Math.max(Math.round(rect.y + dy), 0), Math.max(bottomEdge - minSize, 0))
          rect.width = Math.max(minSize, rightEdge - rect.x)
          rect.height = Math.max(minSize, bottomEdge - rect.y)
          break
        }
        case 'n': {
          const bottomEdge = rect.y + rect.height
          rect.y = Math.min(Math.max(Math.round(rect.y + dy), 0), Math.max(bottomEdge - minSize, 0))
          rect.height = Math.max(minSize, bottomEdge - rect.y)
          break
        }
        case 'ne': {
          const leftEdge = rect.x
          const bottomEdge = rect.y + rect.height
          rect.y = Math.min(Math.max(Math.round(rect.y + dy), 0), Math.max(bottomEdge - minSize, 0))
          rect.width = Math.min(Math.max(Math.round(rect.width + dx), minSize), Math.max((sourceImg?.naturalWidth ?? rect.width) - leftEdge, minSize))
          rect.height = Math.max(minSize, bottomEdge - rect.y)
          break
        }
        case 'e': {
          rect.width = Math.min(Math.max(Math.round(rect.width + dx), minSize), Math.max((sourceImg?.naturalWidth ?? rect.width) - rect.x, minSize))
          break
        }
        case 'se': {
          rect.width = Math.min(Math.max(Math.round(rect.width + dx), minSize), Math.max((sourceImg?.naturalWidth ?? rect.width) - rect.x, minSize))
          rect.height = Math.min(Math.max(Math.round(rect.height + dy), minSize), Math.max((sourceImg?.naturalHeight ?? rect.height) - rect.y, minSize))
          break
        }
        case 's': {
          rect.height = Math.min(Math.max(Math.round(rect.height + dy), minSize), Math.max((sourceImg?.naturalHeight ?? rect.height) - rect.y, minSize))
          break
        }
        case 'sw': {
          const rightEdge = rect.x + rect.width
          rect.x = Math.min(Math.max(Math.round(rect.x + dx), 0), Math.max(rightEdge - minSize, 0))
          rect.width = Math.max(minSize, rightEdge - rect.x)
          rect.height = Math.min(Math.max(Math.round(rect.height + dy), minSize), Math.max((sourceImg?.naturalHeight ?? rect.height) - rect.y, minSize))
          break
        }
        case 'w': {
          const rightEdge = rect.x + rect.width
          rect.x = Math.min(Math.max(Math.round(rect.x + dx), 0), Math.max(rightEdge - minSize, 0))
          rect.width = Math.max(minSize, rightEdge - rect.x)
          break
        }
      }

      cropRect.value = clampRect(rect)
      emit('crop-change', cropRect.value)
    }

    function onOverlayPointerDown(event: PointerEvent, handle: string | null) {
      const pos = getPointerPosition(event)
      if (!pos || !cropRect.value) return
      dragState.value = {
        handle,
        startX: pos.x,
        startY: pos.y,
        rect: { ...cropRect.value }
      }
      window.addEventListener('pointermove', onPointerMove)
      window.addEventListener('pointerup', onPointerUp)
    }

    function onPointerMove(event: PointerEvent) {
      if (!dragState.value.handle || !dragState.value.rect) return
      const pos = getPointerPosition(event)
      if (!pos) return
      const dx = pos.x - dragState.value.startX
      const dy = pos.y - dragState.value.startY
      cropRect.value = { ...dragState.value.rect }
      updateCropRect(dragState.value.handle, dx, dy)
    }

    function onPointerUp() {
      dragState.value.handle = null
      dragState.value.rect = null
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
    }

    onMounted(async () => {
      if (props.sourceImageUrl) {
        await loadSourceImage()
      }
    })

    return { canvasRef, previewRef, overlayStyle, handles, onOverlayPointerDown, cropActive, cropRect }
  }
})
</script>

<style scoped lang="scss">
.preview {
  position: relative;
  padding: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  width: 100%;
  min-height: 0;
  overflow: visible;

  &__canvas {
    display: block;
    max-width: 100%;
    max-height: calc(100vh - 250px);
    width: auto;
    height: auto;
    border-radius: 4px;
    object-fit: contain;
  }

  &__crop-overlay {
    position: absolute;
    border: 2px dashed rgba(0, 212, 255, 0.9);
    background: rgba(0, 212, 255, 0.08);
    box-shadow: inset 0 0 0 1px rgba(0, 212, 255, 0.5);
    touch-action: none;
  }

  &__crop-size {
    position: absolute;
    top: -31px;
    right: 0;
    color: #f8fafc;
    font-size: 12px;
    font-weight: 600;
    padding: 3px 5px;
    border-radius: 999px;
    white-space: nowrap;
    border: 1px solid rgba(255, 255, 255, 0.12);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
  }

  &__crop-handle {
    position: absolute;
    width: 12px;
    height: 12px;
    background: #00d4ff;
    border: 2px solid #0ea5e9;
    border-radius: 50%;
    cursor: pointer;
    box-sizing: border-box;
    z-index: 2;

    &--nw { top: -8px; left: -8px; cursor: nwse-resize; }
    &--n { top: -8px; left: calc(50% - 6px); cursor: ns-resize; }
    &--ne { top: -8px; right: -8px; cursor: nesw-resize; }
    &--e { top: calc(50% - 6px); right: -8px; cursor: ew-resize; }
    &--se { bottom: -8px; right: -8px; cursor: nwse-resize; }
    &--s { bottom: -8px; left: calc(50% - 6px); cursor: ns-resize; }
    &--sw { bottom: -8px; left: -8px; cursor: nesw-resize; }
    &--w { top: calc(50% - 6px); left: -8px; cursor: ew-resize; }
  }
}
</style>
