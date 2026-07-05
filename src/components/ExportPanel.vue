<template>
  <div class="toolbar">
    <div class="toolbar__section">
      <BaseButton
        variant="file"
        tooltip="Load an image from your device"
        @click="triggerFilePicker"
      >
        <FolderInputIcon class="toolbar__icon" /> Load Image
      </BaseButton>
      <input
        ref="fileInput"
        class="toolbar__sr-only"
        type="file"
        accept="image/*"
        @change="onFileSelected"
      />
    </div>

    <div class="toolbar__section">
      <BaseButton tooltip="Undo last action" @click="emit('undo')" :disabled="!canUndo"><RotateCcwIcon class="toolbar__icon" /> Undo</BaseButton>
      <BaseButton tooltip="Redo last undone action" @click="emit('redo')" :disabled="!canRedo"><RotateCcwIcon class="toolbar__icon" /> Redo</BaseButton>
    </div>

    <div class="toolbar__section">
      <BaseButton variant="secondary" tooltip="Reset the editor to the original image" @click="emit('reset')" :disabled="!hasImage"><RefreshCcwIcon class="toolbar__icon" /> Reset to Original</BaseButton>
      <BaseButton variant="danger" tooltip="Remove the current image from the editor" @click="handleRemoveImage" :disabled="!hasImage"><RefreshCcwIcon class="toolbar__icon" /> Remove Image</BaseButton>
    </div>

    <div class="toolbar__section toolbar__section--export">
      <BaseButton variant="primary" tooltip="Export the final image as PNG" @click="emit('export-png')" :disabled="!hasImage"><DownloadIcon class="toolbar__icon" /> Export PNG</BaseButton>
      <BaseButton variant="secondary" tooltip="Save the editor state as JSON" @click="emit('export-json')" :disabled="!hasImage"><SaveIcon class="toolbar__icon" /> Export JSON</BaseButton>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue'
import { FolderInput, RotateCcw, RotateCw, RefreshCcw, Download, Save } from 'lucide-vue-next'
import BaseButton from './BaseButton.vue'

export default defineComponent({
  components: {
    BaseButton,
    FolderInputIcon: FolderInput,
    RotateCcwIcon: RotateCcw,
    RotateCwIcon: RotateCw,
    RefreshCcwIcon: RefreshCcw,
    DownloadIcon: Download,
    SaveIcon: Save
  },
  props: {
    hasImage: {
      type: Boolean,
      default: false
    },
    canUndo: {
      type: Boolean,
      default: false
    },
    canRedo: {
      type: Boolean,
      default: false
    }
  },
  emits: ['file-selected', 'undo', 'redo', 'reset', 'export-png', 'export-json', 'remove-image'],
  setup(_, { emit }) {
    const fileInput = ref<HTMLInputElement | null>(null)

    function triggerFilePicker() {
      fileInput.value?.click()
    }

    function onFileSelected(event: Event) {
      emit('file-selected', event)
      if (fileInput.value) {
        fileInput.value.value = ''
      }
    }

    function handleRemoveImage() {
      emit('remove-image')
    }

    return { fileInput, triggerFilePicker, onFileSelected, handleRemoveImage, emit }
  }
})
</script>

<style scoped lang="scss">
.toolbar {
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
  padding: 16px 24px;
  background: transparent;
  border: 1px solid rgba(58, 63, 84, 0.8);
  border-radius: 8px;
  margin-bottom: 10px;

  &__section {
    display: flex;
    gap: 8px;
    align-items: center;

    &--export {
      margin-left: auto;
    }
  }

  &__icon {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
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
</style>
