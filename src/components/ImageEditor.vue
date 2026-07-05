<template>
  <div class="editor-wrapper" @dragover.prevent="onDragOver" @drop.prevent="onDrop">
    <template v-if="!original">
      <DragDropZone
        @image-selected="handleImageSelected"
        @error="handleImageError"
      />
    </template>

    <template v-else>
      <ExportPanel
        :has-image="!!original"
        :can-undo="store.canUndo"
        :can-redo="store.canRedo"
        @file-selected="onFileSelected"
        @undo="undo"
        @redo="redo"
        @reset="resetAll"
        @export-png="downloadResults"
        @export-json="downloadJSON"
        @remove-image="removeImage"
      />

      <div class="editor-layout">
        <div class="editor-layout__left-panel">
          <div class="editor-layout__preview-wrapper">
            <div v-if="original" class="editor-layout__image-meta">
              <span class="editor-layout__image-meta-item">{{ imageMetadata.width }} × {{ imageMetadata.height }}</span>
            </div>
            <PreviewCanvas
              :source-image-url="displayImageUrl"
              :filters="filters"
              :crop="activeCrop"
              :crop-active="cropActive"
              @crop-change="onCropChange"
            />
          </div>
        </div>

        <div class="editor-layout__right-panel">
          <div class="editor-layout__right-scroll">
            <ControlsPanel
              v-if="Boolean(original)"
              :has-image="Boolean(original)"
              :crop-active="cropActive"
              :brightness="filters.brightness"
              :contrast="filters.contrast"
              :saturation="filters.saturation"
              :grayscale="filters.grayscale"
              :sepia="filters.sepia"
              :blur="filters.blur"
              :invert="filters.invert"
              :opacity="filters.opacity"
              :hue-rotate="filters.hueRotate"
              :brightness-filter="filters.brightnessFilter"
              @brightness-change="onBrightnessChange"
              @contrast-change="onContrastChange"
              @saturation-change="onSaturationChange"
              @grayscale-change="onGrayscaleChange"
              @sepia-change="onSepiaChange"
              @blur-change="onBlurChange"
              @invert-change="onInvertChange"
              @opacity-change="onOpacityChange"
              @hue-rotate-change="onHueRotateChange"
              @brightness-filter-change="onBrightnessFilterChange"
              @reset-filters="resetFiltersOnly"
              @start-crop="startCrop"
              @apply-crop="applyCrop"
              @cancel-crop="cancelCrop"
            />
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useEditorState } from '../composables/useEditor'
import { useFilterHandlers } from '../composables/useFilterHandlers'
import { useImageLoader } from '../composables/useImageLoader'
import { useCropManagement } from '../composables/useCropManagement'
import { DEFAULT_FILTERS, getDefaultFilters } from '../composables/constants'
import { downloadBlob, buildEditDocument, buildReplayOperations } from '../lib/imageUtils'
import PreviewCanvas from './PreviewCanvas.vue'
import ControlsPanel from './ControlsPanel.vue'
import ExportPanel from './ExportPanel.vue'
import DragDropZone from './DragDropZone.vue'

const {
  store,
  original,
  displayImageUrl,
  imageMetadata,
  filters,
  resetFilters,
  syncStateFromStore,
  resetToOriginal
} = useEditorState()

const {
  cropData,
  pendingCropData,
  cropActive,
  activeCrop,
  startCrop,
  cancelCrop,
  applyCrop,
  onCropChange,
  resetCropState
} = useCropManagement(displayImageUrl)

const {
  onBrightnessChange,
  onContrastChange,
  onSaturationChange,
  onGrayscaleChange,
  onSepiaChange,
  onBlurChange,
  onInvertChange,
  onOpacityChange,
  onHueRotateChange,
  onBrightnessFilterChange
} = useFilterHandlers(filters)

const {
  onFileSelected,
  onDragOver,
  onDrop
} = useImageLoader({
  onImageLoaded: (dataUrl) => {
    original.value = dataUrl
    displayImageUrl.value = dataUrl
    resetFilters()
    syncStateFromStore()
    resetCropState()
  },
  onError: (error) => {
    console.error(error.message)
  }
})

const hasImage = computed(() => Boolean(original.value))

function undo() {
  store.undo()
  syncStateFromStore()
}

function redo() {
  store.redo()
  syncStateFromStore()
}

function resetFiltersOnly() {
  store.updateOps(getDefaultFilters())
  resetFilters()
  syncStateFromStore()
}

function resetAll() {
  if (!store.originalDataUrl && !original.value) return
  resetCropState()
  resetToOriginal()
}

function downloadResults() {
  const canvas = document.querySelector('canvas') as HTMLCanvasElement | null
  if (!canvas) return
  canvas.toBlob((blob) => {
    if (!blob) return
    downloadBlob(blob, 'edited.png')
  })
}

function downloadJSON() {
  const payload = buildEditDocument(
    {
      name: 'edited-image.png',
      width: imageMetadata.value.width,
      height: imageMetadata.value.height
    },
    buildReplayOperations(store.history)
  )
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  downloadBlob(blob, 'operations.json')
}

function removeImage() {
  original.value = null
  displayImageUrl.value = null
  imageMetadata.value = { width: 0, height: 0 }
  resetFilters()
  resetCropState()
  store.clearOriginal()
}

function handleImageSelected(dataUrl: string) {
  original.value = dataUrl
  displayImageUrl.value = dataUrl
  resetFilters()
  syncStateFromStore()
  resetCropState()
}

function handleImageError(error: Error) {
  console.error('Image loading error:', error.message)
}

watch(
  () => store.currentIndex,
  () => {
    syncStateFromStore()
  }
)

watch(
  () => cropActive.value,
  (active) => {
    if (!active) {
      pendingCropData.value = null
    }
  }
)
</script>

<style scoped lang="scss">
.editor-wrapper {
  display: flex;
  flex-direction: column;
  // gap: 16px;
  padding: 24px;
  max-width: 100%;
  margin: 0 auto;
  overflow-x: hidden;
  min-height: 100vh;
}

.editor-layout {
  display: flex;
  gap: 20px;
  min-height: 500px;
  padding-top: 15px;
  flex: 1 1 auto;
  padding-bottom: 50px;

  &__left-panel {
    flex: 1 1 auto;
    min-width: 0;
    min-height: 420px;
    border-radius: 8px;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    padding-top: 20px;
    align-self: stretch;
  }

  &__right-panel {
    width: 420px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    align-self: flex-start;
    min-height: 0;
    max-height: calc(100vh - 220px);
    overflow: hidden;
  }

  &__preview-wrapper {
    flex: none;
    position: relative;
  }

  &__image-meta {
    position: absolute;
    top: -20px;
    right: 12px;
    z-index: 2;
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 999px;
    padding: 1px 8px;
    backdrop-filter: blur(10px);
    
  }

  &__image-meta-item {
    color: #f8fafc;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.02em;
  }

  &__right-scroll {
    overflow-y: auto;
    flex: 1 1 auto;
    min-height: 0;
    max-height: calc(100vh - 250px);
    height: 100%;
    padding-bottom: 8px;
    box-sizing: border-box;
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 255, 255, 0.24) transparent;

    &::-webkit-scrollbar {
      width: 7px;
      cursor: grab;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }

    &::-webkit-scrollbar-thumb {
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.28), rgba(255, 255, 255, 0.16));
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.04);

      &:hover {
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0.22));
      }
    }
  }
}

@media (max-width: 1400px) {
  // .editor-wrapper {
  //   padding: 16px;
  // }

  .editor-layout {
    gap: 16px;

    &__right-panel {
      width: 380px;
    }
  }
}

@media (max-width: 1200px) {
  .editor-layout {
    flex-direction: row;
    align-items: flex-start;

    &__left-panel {
      flex: 1 1 auto;
      min-width: 0;
    }

    &__right-panel {
      width: 320px;
      max-height: none;
      flex-shrink: 0;
    }

    &__right-scroll {
      width: 100%;
      min-width: 0;
    }
  }
}

@media (max-width: 935px) {
  .editor-layout {
    gap: 12px;

    &__right-panel {
      width: 280px;
    }
  }
}

@media (max-width: 1100px) {
  .editor-wrapper {
    overflow-y: auto;
    max-height: 100vh;
    padding-right: 9px;
  }

  .editor-layout {
    flex-direction: column;
    overflow-y: auto;
    min-height: 0;
    align-items: stretch;
    gap: 16px;

    &__left-panel {
      width: 100%;
      min-height: min(60vh, 480px);
      padding-top: 8px;
    }

    &__right-panel {
      width: 100%;
      max-width: 100%;
      min-height: 0;
      max-height: min(64vh, 520px);
    }

    &__right-scroll {
      max-height: 100%;
      overflow-y: auto;
      padding-bottom: 12px;
    }
  }
}

@media (max-width: 742px) {
  .editor-layout {
    flex-direction: column;
    gap: 12px;

    &__right-panel {
      width: 100%;
      min-width: 0;
    }
  }
}
</style>
