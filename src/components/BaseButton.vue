<template>
  <v-btn
    v-bind="attrs"
    :type="type"
    :disabled="disabled"
    :class="buttonClasses"
    :variant="vuetifyVariant"
    :size="vuetifySize"
    :block="block"
    :aria-label="ariaLabelValue"
    :title="tooltipValue"
    @click="handleClick"
  >
    <slot />
  </v-btn>
</template>

<script setup lang="ts">
import { computed, useAttrs, type PropType } from 'vue'

type ButtonVariant = 'default' | 'primary' | 'danger' | 'secondary' | 'ghost' | 'file'
type ButtonSize = 'sm' | 'md'
type ButtonType = 'button' | 'submit' | 'reset'
type TooltipPosition = 'top' | 'bottom' | 'left' | 'right'

const props = defineProps({
  variant: {
    type: String as PropType<ButtonVariant>,
    default: 'default'
  },
  size: {
    type: String as PropType<ButtonSize>,
    default: 'md'
  },
  disabled: {
    type: Boolean,
    default: false
  },
  block: {
    type: Boolean,
    default: false
  },
  type: {
    type: String as PropType<ButtonType>,
    default: 'button'
  },
  tooltip: {
    type: String,
    default: ''
  },
  tooltipPosition: {
    type: String as PropType<TooltipPosition>,
    default: 'top'
  }
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const attrs = useAttrs()
const tooltipValue = computed<string | undefined>(() => props.tooltip || undefined)
const ariaLabelValue = computed(() => {
  const label = typeof attrs['aria-label'] === 'string' ? attrs['aria-label'] : undefined
  return label || props.tooltip || undefined
})

const buttonClasses = computed<string[]>(() => {
  const classes: string[] = [
    'base-button',
    `base-button--${props.variant}`,
    `base-button--${props.size}`
  ]

  if (props.block) {
    classes.push('base-button--block')
  }

  return classes
})

const vuetifyVariant = computed(() => {
  switch (props.variant) {
    case 'primary':
      return 'elevated'
    case 'secondary':
      return 'outlined'
    case 'danger':
      return 'tonal'
    case 'ghost':
      return 'text'
    case 'file':
      return 'flat'
    default:
      return 'flat'
  }
})

const vuetifySize = computed(() => (props.size === 'sm' ? 'small' : 'default'))

function handleClick(event: MouseEvent) {
  if (props.disabled) {
    event.preventDefault()
    event.stopPropagation()
    return
  }

  emit('click', event)
}
</script>

<style scoped lang="scss">
.base-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  // gap: 8px;
  padding: 10px 14px;
  border: 1px solid var(--button-border);
  background: var(--button-bg);
  color: var(--button-text);
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  transition: all 0.2s ease;
  white-space: nowrap;
  text-decoration: none;
  margin-left: 8px;

  &:hover:not(:disabled) {
    background: var(--button-hover-bg);
    border-color: var(--button-border);
  }

  &:active:not(:disabled) {
    background: var(--button-active-bg);
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
    background: var(--button-disabled-bg);
    color: var(--button-disabled-text);
    border-color: var(--button-disabled-border);
  }

  &--ghost {
    background: transparent;
  }

  &--primary,
  &--secondary,
  &--danger,
  &--file {
    border-color: var(--button-border);
    color: var(--button-text);
    background: var(--button-bg);
  }

  &--sm {
    padding: 6px;
    min-width: 34px;
    height: 34px;
    border-radius: 10px;
    font-size: 12px;
  }

  &--block {
    width: 100%;
  }
}
</style>
