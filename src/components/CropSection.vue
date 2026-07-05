<template>
  <div v-if="imageDataUrl" class="crop-section">
    <img ref="imgRef" class="crop-section__image" :src="imageDataUrl" alt="source" />
    <div class="crop-section__inactive" v-if="!cropActive"></div>
    <div class="crop-section__controls" v-else>
      <v-btn class="crop-section__action crop-section__action--apply" title="Apply the crop selection" @click="emit('apply-crop')">
        <CheckIcon class="crop-section__button-icon" /> Apply
      </v-btn>
      <v-btn class="crop-section__action crop-section__action--reset" title="Cancel cropping and keep current image" @click="emit('reset-crop')">
        <XIcon class="crop-section__button-icon" /> Reset
      </v-btn>
    </div>
  </div>
  <div v-else class="crop-section__placeholder-wrapper">
    <v-card class="crop-section__placeholder" variant="outlined">
      <div class="crop-section__placeholder-content">
        <v-avatar size="56" color="cyan-darken-1" class="crop-section__placeholder-avatar">
          <ImageIcon class="crop-section__placeholder-icon" />
        </v-avatar>
        <div class="crop-section__placeholder-text-block">
          <h3 class="crop-section__placeholder-title">Load an image to begin editing</h3>
          <p class="crop-section__placeholder-text">Choose a file to start cropping and applying filters.</p>
        </div>
        <label class="crop-section__file-input-wrapper">
          <input
            class="crop-section__file-input"
            type="file"
            accept="image/*"
            @change="$emit('file-selected', $event)"
          />
          <v-btn color="cyan" variant="flat" class="crop-section__file-button">Choose File</v-btn>
        </label>
      </div>
    </v-card>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, watch, onMounted, PropType } from 'vue'
import Cropper from 'cropperjs'
import { Check, X, Image } from 'lucide-vue-next'
import 'cropperjs/dist/cropper.css'

export default defineComponent({
  components: {
    CheckIcon: Check,
    XIcon: X,
    ImageIcon: Image
  },
  props: {
    imageDataUrl: {
      type: String as PropType<string | null>,
      default: null
    },
    cropActive: {
      type: Boolean,
      default: false
    },
    initialCrop: {
      type: Object as PropType<{ x: number; y: number; width: number; height: number } | null>,
      default: null
    }
  },
  emits: ['apply-crop', 'reset-crop', 'cropper-ready', 'crop-change', 'file-selected'],
  setup(props, { emit }) {
    const imgRef = ref<HTMLImageElement | null>(null)
    let cropper: Cropper | null = null
    let removeListeners: (() => void) | null = null

    function destroyCropper() {
      if (removeListeners && imgRef.value) {
        removeListeners()
        removeListeners = null
      }
      if (cropper) {
        cropper.destroy()
        cropper = null
      }
    }

    function initCropper() {
      destroyCropper()
      if (!imgRef.value) return

      cropper = new Cropper(imgRef.value, {
        viewMode: 1,
        autoCrop: true,
        responsive: true,
        guides: true,
        center: true,
        highlight: true,
        cropBoxMovable: true,
        cropBoxResizable: true,
        toggleDragModeOnDblclick: true
      })

      const updateCropPreview = () => {
        if (cropper) {
          const data = cropper.getData(true)
          emit('crop-change', data)
        }
      }

      imgRef.value.addEventListener('crop', updateCropPreview)
      imgRef.value.addEventListener('zoom', updateCropPreview)
      removeListeners = () => {
        if (imgRef.value) {
          imgRef.value.removeEventListener('crop', updateCropPreview)
          imgRef.value.removeEventListener('zoom', updateCropPreview)
        }
      }

      if (props.initialCrop) {
        cropper.setData(props.initialCrop)
      }

      emit('cropper-ready', cropper)
      updateCropPreview()
    }

    watch(
      () => [props.imageDataUrl, props.cropActive],
      ([imageDataUrl, cropActive]) => {
        if (!imageDataUrl) {
          destroyCropper()
          return
        }
        if (cropActive) {
          setTimeout(() => initCropper(), 100)
        } else {
          destroyCropper()
        }
      }
    )

    onMounted(() => {
      if (props.imageDataUrl && props.cropActive) {
        setTimeout(() => initCropper(), 100)
      }
    })

    return { imgRef, emit }
  }
})
</script>

<style scoped lang="scss">
.crop-section {
  position: relative;
  flex: 1;
  background: #1a1d2e;

  &__image {
    max-width: 100%;
    display: block;
  }

  &__controls {
    position: absolute;
    top: 8px;
    right: 8px;
    display: flex;
    gap: 4px;
    background: rgba(0, 0, 0, 0.8);
    padding: 6px;
    border-radius: 4px;
    backdrop-filter: blur(4px);
  }

  &__action {
    padding: 6px 10px;
    font-size: 12px;
    cursor: pointer;
    background: #00d4ff;
    color: #1a1d2e;
    border: none;
    border-radius: 3px;
    font-weight: 600;
    transition: all 0.2s;

    &:hover {
      background: transparent;
      box-shadow: 0 0 8px rgba(0, 212, 255, 0.4);
    }

    &--apply {
      background: transparent;
      color: #1a1d2e;

      &:hover {
        box-shadow: 0 0 8px rgba(74, 222, 128, 0.4);
      }
    }

    &--reset {
      background: transparent;
      color: #1a1d2e;
    }
  }

  &__button-icon {
    width: 14px;
    height: 14px;
    margin-right: 6px;
  }

  &__placeholder-wrapper {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(26, 29, 46, 0.5);
    border-radius: 8px;
  }

  &__placeholder {
    padding: 32px;
    text-align: center;
    border-radius: 16px;
    background: rgba(15, 23, 42, 0.75);
    border-color: rgba(34, 211, 238, 0.25);
    width: min(100%, 460px);
  }

  &__placeholder-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
  }

  &__placeholder-avatar {
    box-shadow: 0 0 0 6px rgba(34, 211, 238, 0.12);
  }

  &__placeholder-icon {
    font-size: 26px;
    display: block;
  }

  &__placeholder-text-block {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__placeholder-title {
    margin: 0;
    color: #f8fafc;
    font-size: 18px;
    font-weight: 600;
  }

  &__placeholder-text {
    margin: 0;
    color: #94a3b8;
    font-size: 14px;
    line-height: 1.5;
  }

  &__file-input-wrapper {
    display: inline-block;
  }

  &__file-input {
    display: none;
  }

  &__file-button {
    min-width: 140px;
  }
}
</style>
