<template>
  <div
    class="drag-drop-zone"
    :class="{ 'drag-drop-zone--active': isDragging }"
    @dragover.prevent="isDragging = true"
    @dragleave.prevent="isDragging = false"
    @drop.prevent="handleDrop"
  >
    <v-card class="drag-drop-zone__content" variant="outlined">
      <div class="drag-drop-zone__icon-wrapper">
        <UploadCloud class="drag-drop-zone__upload-icon" />
      </div>

      <div class="drag-drop-zone__text-block">
        <h2 class="drag-drop-zone__title">Drop your image here</h2>
        <p class="drag-drop-zone__description">
          Drag and drop an image from your computer or choose a file to start editing.
        </p>
      </div>

      <BaseButton
        variant="primary"
        @click="triggerFilePicker"
        class="drag-drop-zone__button"
        aria-label="Choose from computer"
      >
        <FolderInput class="drag-drop-zone__button-icon" />
        Choose from computer
      </BaseButton>

      <label class="drag-drop-zone__sr-only" for="image-upload-input">
        Upload an image file
      </label>
      <input
        id="image-upload-input"
        ref="fileInput"
        class="drag-drop-zone__sr-only"
        type="file"
        accept="image/*"
        aria-label="Upload an image file"
        @change="onFileSelected"
      />

      <p class="drag-drop-zone__hint">
        Supported formats: PNG, JPG, GIF, WebP, BMP
      </p>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { UploadCloud, FolderInput } from 'lucide-vue-next'
import BaseButton from './BaseButton.vue'

interface Props {
  onImageSelected?: (dataUrl: string) => void
  onError?: (error: Error) => void
}

const props = withDefaults(defineProps<Props>(), {})
const emit = defineEmits<{
  'image-selected': [dataUrl: string]
  'error': [error: Error]
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)

function triggerFilePicker() {
  fileInput.value?.click()
}

function loadImageFromFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      const error = new Error('Invalid file type. Please select an image.')
      emit('error', error)
      reject(error)
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      try {
        const dataUrl = String(reader.result)
        emit('image-selected', dataUrl)
        props.onImageSelected?.(dataUrl)
        resolve(dataUrl)
      } catch (error) {
        const err = new Error('Failed to process image')
        emit('error', err)
        reject(err)
      }
    }

    reader.onerror = () => {
      const error = new Error('Failed to read file')
      emit('error', error)
      reject(error)
    }

    reader.readAsDataURL(file)
  })
}

function onFileSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) {
    return
  }

  isDragging.value = false
  loadImageFromFile(file).catch(() => {
    // Error already emitted
  })

  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

function handleDrop(event: DragEvent) {
  isDragging.value = false
  const files = event.dataTransfer?.files

  if (!files || files.length === 0) {
    return
  }

  loadImageFromFile(files[0]).catch(() => {
    // Error already emitted
  })
}
</script>

<style scoped lang="scss">
.drag-drop-zone {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 500px;
  padding: 40px;
  border: 2px dashed var(--control-border);
  border-radius: 12px;
  background: rgba(59, 130, 246, 0.02);
  transition: all 0.3s ease;
  cursor: pointer;

  &--active {
    border-color: rgba(59, 130, 246, 0.6);
    background: rgba(59, 130, 246, 0.08);
    box-shadow: 0 0 20px rgba(59, 130, 246, 0.15);

    .drag-drop-zone__icon-wrapper {
      background: rgba(59, 130, 246, 0.2);
      transform: scale(1.1);
    }

    .drag-drop-zone__upload-icon {
      color: rgba(59, 130, 246, 0.9);
      animation: float 0.6s ease-in-out infinite;
    }
  }

  &__content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    text-align: center;
    pointer-events: none;
    width: min(100%, 560px);
    padding: 36px 32px;
    border-radius: 20px;
    background: linear-gradient(135deg, rgba(15, 23, 42, 0.9), rgba(30, 41, 59, 0.82));
    border-color: rgba(94, 234, 212, 0.28);
    box-shadow: 0 16px 40px rgba(15, 23, 42, 0.28);
  }

  &__icon-wrapper {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 88px;
    height: 88px;
    background: rgba(45, 212, 191, 0.16);
    border-radius: 50%;
    margin-bottom: 4px;
    transition: all 0.3s ease;
    box-shadow: 0 0 0 8px rgba(45, 212, 191, 0.08);
  }

  &__upload-icon {
    width: 40px;
    height: 40px;
    color: rgba(45, 212, 191, 0.95);
    stroke-width: 1.5;
  }

  &__text-block {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__title {
    margin: 0;
    font-size: 24px;
    font-weight: 600;
    color: #f8fafc;
  }

  &__description {
    margin: 0;
    font-size: 15px;
    color: #cbd5e1;
    line-height: 1.5;
  }

  &__button {
    pointer-events: auto;
    margin: 8px 0 0;
  }

  &__button-icon {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
  }

  &__hint {
    margin: 0;
    font-size: 12px;
    color: rgba(203, 213, 225, 0.8);
  }

  &__sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-8px);
  }
}

:global(.app--light) .drag-drop-zone {
  background: rgba(59, 130, 246, 0.04);

  &--active {
    background: rgba(59, 130, 246, 0.1);
  }

  &__icon-wrapper {
    background: rgba(59, 130, 246, 0.08);
  }
}
</style>
