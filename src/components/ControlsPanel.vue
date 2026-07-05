<template>
  <div class="controls-panel">
    <div class="controls-panel__toolbar">
      <BaseButton v-if="hasImage && !cropActive" class="controls-panel__toolbar-action" variant="primary" tooltip="Start cropping" @click="$emit('start-crop')">Crop</BaseButton>
      <template v-else-if="hasImage && cropActive">
        <BaseButton class="controls-panel__toolbar-action" variant="primary" tooltip="Apply crop" @click="$emit('apply-crop')">Apply Crop</BaseButton>
        <BaseButton class="controls-panel__toolbar-action controls-panel__toolbar-action--secondary" variant="secondary" tooltip="Cancel crop" @click="$emit('cancel-crop')">Cancel Crop</BaseButton>
      </template>
    </div>

    <div class="controls-panel__section">
      <h3 class="controls-panel__section-title">
        Adjustments
        <v-btn class="controls-panel__section-toggle" variant="text" icon :title="showAdjustments ? 'Hide adjustments' : 'Show adjustments'" @click="showAdjustments = !showAdjustments">
          <ChevronUpIcon v-if="showAdjustments" />
          <ChevronDownIcon v-else />
        </v-btn>
      </h3>

      <div v-show="showAdjustments" class="controls-panel__section-body">
        <div class="controls-panel__group">
          <div class="controls-panel__label-row">
            <span class="controls-panel__label"><SunIcon class="controls-panel__icon" /> Brightness</span>
            <span class="controls-panel__value">{{ brightness }}%</span>
          </div>
          <div class="controls-panel__input-row">
            <v-slider
              :model-value="brightness"
              min="0"
              max="200"
              step="1"
              hide-details
              color="cyan"
              @update:model-value="$emit('brightness-change', Number($event))"
              @wheel="handleSliderWheel($event, 'brightness-change', brightness, 0, 200)"
              class="controls-panel__slider controls-panel__slider--brightness"
            />
            <BaseButton
              class="controls-panel__reset-button"
              variant="ghost"
              size="sm"
              :disabled="brightness === 100"
              aria-label="Reset brightness"
              tooltip="Reset brightness to default"
              @click="$emit('brightness-change', 100)"
            ><RefreshCcwIcon /></BaseButton>
          </div>
        </div>

        <div class="controls-panel__group">
          <div class="controls-panel__label-row">
            <span class="controls-panel__label"><ContrastIcon class="controls-panel__icon" /> Contrast</span>
            <span class="controls-panel__value">{{ contrast }}%</span>
          </div>
          <div class="controls-panel__input-row">
            <v-slider
              :model-value="contrast"
              min="0"
              max="200"
              step="1"
              hide-details
              color="cyan"
              @update:model-value="$emit('contrast-change', Number($event))"
              @wheel="handleSliderWheel($event, 'contrast-change', contrast, 0, 200)"
              class="controls-panel__slider controls-panel__slider--contrast"
            />
            <BaseButton
              class="controls-panel__reset-button"
              variant="ghost"
              size="sm"
              :disabled="contrast === 100"
              aria-label="Reset contrast"
              tooltip="Reset contrast to default"
              @click="$emit('contrast-change', 100)"
            ><RefreshCcwIcon /></BaseButton>
          </div>
        </div>

        <div class="controls-panel__group">
          <div class="controls-panel__label-row">
            <span class="controls-panel__label"><DropletIcon class="controls-panel__icon" /> Saturation</span>
            <span class="controls-panel__value">{{ saturation }}%</span>
          </div>
          <div class="controls-panel__input-row">
            <v-slider
              :model-value="saturation"
              min="0"
              max="200"
              step="1"
              hide-details
              color="cyan"
              @update:model-value="$emit('saturation-change', Number($event))"
              @wheel="handleSliderWheel($event, 'saturation-change', saturation, 0, 200)"
              class="controls-panel__slider controls-panel__slider--saturation"
            />
            <BaseButton
              class="controls-panel__reset-button"
              variant="ghost"
              size="sm"
              :disabled="saturation === 100"
              aria-label="Reset saturation"
              tooltip="Reset saturation to default"
              @click="$emit('saturation-change', 100)"
            ><RefreshCcwIcon /></BaseButton>
          </div>
        </div>
      </div>
    </div>

    <div class="controls-panel__section">
      <h3 class="controls-panel__section-title">
        Filters
        <v-btn class="controls-panel__section-toggle" variant="text" icon :title="showFilters ? 'Hide filters' : 'Show filters'" @click="showFilters = !showFilters">
          <ChevronUpIcon v-if="showFilters" />
          <ChevronDownIcon v-else />
        </v-btn>
      </h3>
      <div v-show="showFilters" class="controls-panel__section-body">
        <div class="controls-panel__group">
          <div class="controls-panel__label-row">
            <span class="controls-panel__label"><CircleIcon class="controls-panel__icon" /> Grayscale</span>
            <span class="controls-panel__value">{{ grayscale }}%</span>
          </div>
          <div class="controls-panel__input-row">
            <v-slider
              :model-value="grayscale"
              min="0"
              max="100"
              step="1"
              hide-details
              color="cyan"
              @update:model-value="$emit('grayscale-change', Number($event))"
              @wheel="handleSliderWheel($event, 'grayscale-change', grayscale, 0, 100)"
              class="controls-panel__slider controls-panel__slider--grayscale"
            />
            <BaseButton
              class="controls-panel__reset-button"
              variant="ghost"
              size="sm"
              :disabled="grayscale === 0"
              aria-label="Reset grayscale"
              tooltip="Reset grayscale filter"
              @click="$emit('grayscale-change', 0)"
            ><RefreshCcwIcon /></BaseButton>
          </div>
        </div>

        <div class="controls-panel__group">
          <div class="controls-panel__label-row">
            <span class="controls-panel__label"><CircleIcon class="controls-panel__icon" /> Sepia</span>
            <span class="controls-panel__value">{{ sepia }}%</span>
          </div>
          <div class="controls-panel__input-row">
            <v-slider
              :model-value="sepia"
              min="0"
              max="100"
              step="1"
              hide-details
              color="cyan"
              @update:model-value="$emit('sepia-change', Number($event))"
              @wheel="handleSliderWheel($event, 'sepia-change', sepia, 0, 100)"
              class="controls-panel__slider controls-panel__slider--sepia"
            />
            <BaseButton
              class="controls-panel__reset-button"
              variant="ghost"
              size="sm"
              :disabled="sepia === 0"
              aria-label="Reset sepia"
              tooltip="Reset sepia filter"
              @click="$emit('sepia-change', 0)"
            ><RefreshCcwIcon /></BaseButton>
          </div>
        </div>

        <div class="controls-panel__group">
          <div class="controls-panel__label-row">
            <span class="controls-panel__label"><CircleIcon class="controls-panel__icon" /> Blur</span>
            <span class="controls-panel__value">{{ blur }}px</span>
          </div>
          <div class="controls-panel__input-row">
            <v-slider
              :model-value="blur"
              min="0"
              max="20"
              step="1"
              hide-details
              color="cyan"
              @update:model-value="$emit('blur-change', Number($event))"
              @wheel="handleSliderWheel($event, 'blur-change', blur, 0, 20)"
              class="controls-panel__slider controls-panel__slider--blur"
            />
            <BaseButton
              class="controls-panel__reset-button"
              variant="ghost"
              size="sm"
              :disabled="blur === 0"
              aria-label="Reset blur"
              tooltip="Reset blur filter"
              @click="$emit('blur-change', 0)"
            ><RefreshCcwIcon /></BaseButton>
          </div>
        </div>

        <div class="controls-panel__group">
          <div class="controls-panel__label-row">
            <span class="controls-panel__label"><CircleIcon class="controls-panel__icon" /> Invert</span>
            <span class="controls-panel__value">{{ invert }}%</span>
          </div>
          <div class="controls-panel__input-row">
            <v-slider
              :model-value="invert"
              min="0"
              max="100"
              step="1"
              hide-details
              color="cyan"
              @update:model-value="$emit('invert-change', Number($event))"
              @wheel="handleSliderWheel($event, 'invert-change', invert, 0, 100)"
              class="controls-panel__slider controls-panel__slider--invert"
            />
            <BaseButton
              class="controls-panel__reset-button"
              variant="ghost"
              size="sm"
              :disabled="invert === 0"
              aria-label="Reset invert"
              tooltip="Reset invert filter"
              @click="$emit('invert-change', 0)"
            ><RefreshCcwIcon /></BaseButton>
          </div>
        </div>

        <div class="controls-panel__group">
          <div class="controls-panel__label-row">
            <span class="controls-panel__label"><CircleIcon class="controls-panel__icon" /> Opacity</span>
            <span class="controls-panel__value">{{ opacity }}%</span>
          </div>
          <div class="controls-panel__input-row">
            <v-slider
              :model-value="opacity"
              min="0"
              max="100"
              step="1"
              hide-details
              color="cyan"
              @update:model-value="$emit('opacity-change', Number($event))"
              @wheel="handleSliderWheel($event, 'opacity-change', opacity, 0, 100)"
              class="controls-panel__slider controls-panel__slider--opacity"
            />
            <BaseButton
              class="controls-panel__reset-button"
              variant="ghost"
              size="sm"
              :disabled="opacity === 100"
              aria-label="Reset opacity"
              tooltip="Reset opacity filter"
              @click="$emit('opacity-change', 100)"
            ><RefreshCcwIcon /></BaseButton>
          </div>
        </div>

        <div class="controls-panel__group">
          <div class="controls-panel__label-row">
            <span class="controls-panel__label"><CircleIcon class="controls-panel__icon" /> Hue Rotate</span>
            <span class="controls-panel__value">{{ hueRotate }}°</span>
          </div>
          <div class="controls-panel__input-row">
            <v-slider
              :model-value="hueRotate"
              min="0"
              max="360"
              step="1"
              hide-details
              color="cyan"
              @update:model-value="$emit('hue-rotate-change', Number($event))"
              @wheel="handleSliderWheel($event, 'hue-rotate-change', hueRotate, 0, 360)"
              class="controls-panel__slider controls-panel__slider--hue-rotate"
            />
            <BaseButton
              class="controls-panel__reset-button"
              variant="ghost"
              size="sm"
              :disabled="hueRotate === 0"
              aria-label="Reset hue rotate"
              tooltip="Reset hue rotation"
              @click="$emit('hue-rotate-change', 0)"
            ><RefreshCcwIcon /></BaseButton>
          </div>
        </div>

        <div class="controls-panel__group">
          <div class="controls-panel__label-row">
            <span class="controls-panel__label"><CircleIcon class="controls-panel__icon" /> Brightness Filter</span>
            <span class="controls-panel__value">{{ brightnessFilter }}%</span>
          </div>
          <div class="controls-panel__input-row">
            <v-slider
              :model-value="brightnessFilter"
              min="0"
              max="200"
              step="1"
              hide-details
              color="cyan"
              @update:model-value="$emit('brightness-filter-change', Number($event))"
              @wheel="handleSliderWheel($event, 'brightness-filter-change', brightnessFilter, 0, 200)"
              class="controls-panel__slider controls-panel__slider--brightness-filter"
            />
            <BaseButton
              class="controls-panel__reset-button"
              variant="ghost"
              size="sm"
              :disabled="brightnessFilter === 100"
              aria-label="Reset brightness filter"
              tooltip="Reset brightness filter"
              @click="$emit('brightness-filter-change', 100)"
            ><RefreshCcwIcon /></BaseButton>
          </div>
        </div>
      </div>
    </div>
<BaseButton class="controls-panel__reset-all" variant="secondary" block :disabled="!isFiltered" tooltip="Reset all filters" @click="$emit('reset-filters')">
      <RefreshCcwIcon class="controls-panel__button-icon" /> Reset Filters
    </BaseButton> 
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { Sun, Contrast, Droplet, Circle, RefreshCcw, ChevronUp, ChevronDown } from 'lucide-vue-next'
import BaseButton from './BaseButton.vue'

export default defineComponent({
  components: {
    BaseButton,
    SunIcon: Sun,
    ContrastIcon: Contrast,
    DropletIcon: Droplet,
    CircleIcon: Circle,
    RefreshCcwIcon: RefreshCcw,
    ChevronUpIcon: ChevronUp,
    ChevronDownIcon: ChevronDown
  },
  data() {
    return {
      showAdjustments: true,
      showFilters: true
    }
  },
  props: {
    hasImage: {
      type: Boolean,
      default: false
    },
    cropActive: {
      type: Boolean,
      default: false
    },
    brightness: {
      type: Number,
      default: 100
    },
    contrast: {
      type: Number,
      default: 100
    },
    saturation: {
      type: Number,
      default: 100
    },
    grayscale: {
      type: Number,
      default: 0
    },
    sepia: {
      type: Number,
      default: 0
    },
    blur: {
      type: Number,
      default: 0
    },
    invert: {
      type: Number,
      default: 0
    },
    opacity: {
      type: Number,
      default: 100
    },
    hueRotate: {
      type: Number,
      default: 0
    },
    brightnessFilter: {
      type: Number,
      default: 100
    }
  },
  computed: {
    isFiltered(): boolean {
      return (
        this.brightness !== 100 ||
        this.contrast !== 100 ||
        this.saturation !== 100 ||
        this.grayscale > 0 ||
        this.sepia > 0 ||
        this.blur > 0 ||
        this.invert > 0 ||
        this.opacity !== 100 ||
        this.hueRotate !== 0 ||
        this.brightnessFilter !== 100
      )
    }
  },
  methods: {
    handleSliderWheel(event: WheelEvent, emitName: string, currentValue: number, min: number, max: number) {
      event.preventDefault()

      const delta = event.deltaY > 0 ? -1 : 1
      const nextValue = Math.min(max, Math.max(min, currentValue + delta))

      if (nextValue !== currentValue) {
        ;(this.$emit as (event: string, ...args: unknown[]) => void)(emitName, nextValue)
      }
    }
  },
  emits: [
    'brightness-change',
    'contrast-change',
    'saturation-change',
    'grayscale-change',
    'sepia-change',
    'blur-change',
    'invert-change',
    'opacity-change',
    'hue-rotate-change',
    'brightness-filter-change',
    'reset-filters',
    'start-crop',
    'apply-crop',
    'cancel-crop'
  ]
})
</script>

<style scoped lang="scss">
.controls-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-right: 10px;
  margin-bottom: 50px;  

  &__toolbar {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-bottom: 16px;
  }

  &__toolbar-action {
    padding: 10px 14px;
    border: 1px solid rgba(100, 105, 130, 0.5);
    background: transparent;
    color: #ccc;
    border-radius: 6px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 500;
    transition: all 0.2s;
    white-space: nowrap;

    &:hover:not(:disabled) {
      background: rgba(100, 105, 130, 0.7);
      border-color: rgba(100, 105, 130, 0.8);
      color: #fff;
    }

    &:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    &--secondary {
      background: transparent;
      border-color: rgba(58, 63, 84, 0.6);
    }
  }

  &__section {
    background: transparent;
    border: 1px solid var(--control-border, rgba(58, 63, 84, 0.8));
    border-radius: 8px;
    padding: 16px;
  }

  &__section-title {
    margin: 0 0 14px;
    font-size: 14px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--control-text, #fff);
    display: flex;
    align-items: center;
    gap: 6px;
  }

  &__section-toggle {
    margin-left: auto;
    background: transparent;
    border: none;
    color: var(--control-text, #fff);
    font-size: 18px;
    line-height: 1;
    cursor: pointer;
    padding: 2px 6px;

    &:focus {
      outline: none;
    }

    svg {
      width: 18px;
      height: 18px;
    }
  }

  &__group {
    margin-bottom: 16px;

    &:last-of-type {
      margin-bottom: 12px;
    }
  }

  &__label-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  &__label {
    font-size: 13px;
    font-weight: 500;
    color: var(--control-muted, #ccc);
    display: flex;
    align-items: center;
    gap: 7px;
  }

  &__icon {
    width: 14px;
    height: 14px;
  }

  &__value {
    font-size: 12px;
    color: var(--control-muted, #ccc);
    font-weight: 600;
    background: transparent;
    padding: 2px 6px;
    border-radius: 3px;
  }

  &__input-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  @media (max-width: 935px) {
    &__section {
      padding: 14px;
    }

    &__section-title {
      font-size: 12px;
    }

    &__label-row {
      margin-bottom: 6px;
      flex-wrap: wrap;
      gap: 6px;
      align-items: flex-start;
    }

    &__label {
      font-size: 12px;
      gap: 6px;
      flex: 1 1 100%;
      line-height: 1.3;
    }

    &__value {
      font-size: 11px;
      padding: 1px 5px;
      margin-left: auto;
      flex-shrink: 0;
    }

    &__input-row {
      flex-direction: column;
      align-items: stretch;
      gap: 6px;
    }

    &__slider {
      width: 100%;
    }

    &__reset-button {
      width: 100%;
      min-width: 0;
      height: 32px;
      border-radius: 8px;
    }
  }

  &__slider {
    flex: 1;
    width: 100%;
    margin-top: 2px;

    :deep(.v-slider-thumb) {
      width: 18px;
      height: 18px;
      margin-top: 2px;
    }

    :deep(.v-slider-thumb__surface) {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      border: 2px solid #00d4ff;
      background: transparent;
      box-shadow: 0 3px 10px rgba(0, 212, 255, 0.28);
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }

    :deep(.v-slider-thumb:hover .v-slider-thumb__surface) {
      transform: scale(1.05);
      box-shadow: 0 4px 14px rgba(0, 212, 255, 0.34);
    }

    :deep(.v-slider-track__background) {
      background: rgba(148, 163, 184, 0.28);
      border-radius: 999px;
      height: 6px;
    }

    :deep(.v-slider-track__fill) {
      background: linear-gradient(90deg, #2dd4bf 0%, #14b8a6 45%, #0ea5e9 100%);
      border-radius: 999px;
      height: 6px;
    }

    :deep(.v-slider-track) {
      height: 6px;
      border-radius: 999px;
    }

    &--brightness :deep(.v-slider-track__fill) {
      background: linear-gradient(to right, #1a1d2e, #ffff00);
    }

    &--contrast :deep(.v-slider-track__fill) {
      background: linear-gradient(to right, #333, #fff);
    }

    &--saturation :deep(.v-slider-track__fill) {
      background: linear-gradient(to right, #999, #ff00ff);
    }

    &--grayscale :deep(.v-slider-track__fill) {
      background: linear-gradient(to right, #ff4500, #333);
    }

    &--sepia :deep(.v-slider-track__fill) {
      background: linear-gradient(to right, #fff, #8b4513);
    }

    &--blur :deep(.v-slider-track__fill) {
      background: linear-gradient(to right, #111, #60a5fa);
    }

    &--invert :deep(.v-slider-track__fill) {
      background: linear-gradient(to right, #111, #8b5cf6);
    }

    &--opacity :deep(.v-slider-track__fill) {
      background: linear-gradient(to right, #111, #f59e0b);
    }

    &--hue-rotate :deep(.v-slider-track__fill) {
      background: linear-gradient(to right, #111, #10b981);
    }

    &--brightness-filter :deep(.v-slider-track__fill) {
      background: linear-gradient(to right, #111, #f43f5e);
    }
  }

  &__reset-button {
    min-width: 34px;
    width: 34px;
    height: 34px;
    padding: 0;
    border-radius: 10px;

    svg {
      width: 16px;
      height: 16px;
    }
  }

  &__reset-all {
    width: 100%;
    min-height: 30px;
    height: 30px;
    padding: 0 8px;
    background: transparent;
    border: 1px solid var(--control-border, rgba(100, 105, 130, 0.5));
    color: var(--control-text, #ccc);
    border-radius: 6px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 500;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    margin-top: 4px;

    &:hover {
      background: transparent;
      border-color: rgba(100, 105, 130, 0.8);
      color: var(--control-text, #fff);
    }

    &:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
  }

  &__button-icon {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
    margin-bottom: 22px;
    padding-bottom: 122px;
  }
}
</style>
