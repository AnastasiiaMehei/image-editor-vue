import { Ref } from 'vue'
import { useEditor } from '../store/useEditor'
import type { FilterParams } from '../types/editor'

/**
 * Composable for handling filter changes
 * Prevents every slider movement from being recorded as a separate history entry.
 */
export function useFilterHandlers(filters: Ref<FilterParams>) {
  const store = useEditor()
  const pendingFilterUpdates = new Map<keyof FilterParams, number>()
  let flushTimer: ReturnType<typeof setTimeout> | null = null

  const flushPendingFilters = () => {
    if (pendingFilterUpdates.size === 0) return

    const pendingEntries = Array.from(pendingFilterUpdates.entries())
    pendingFilterUpdates.clear()

    const nextValues = pendingEntries.reduce<Record<string, number>>((acc, [key, value]) => {
      acc[key] = value
      return acc
    }, {})

    store.updateOps(nextValues)
    flushTimer = null
  }

  const queueFilterUpdate = (filterKey: keyof FilterParams, value: number) => {
    filters.value[filterKey] = value
    pendingFilterUpdates.set(filterKey, value)

    if (flushTimer) {
      clearTimeout(flushTimer)
    }

    flushTimer = setTimeout(flushPendingFilters, 150)
  }

  const createFilterHandler = (filterKey: keyof FilterParams) => {
    return (value: number) => {
      queueFilterUpdate(filterKey, value)
    }
  }

  return {
    onBrightnessChange: createFilterHandler('brightness'),
    onContrastChange: createFilterHandler('contrast'),
    onSaturationChange: createFilterHandler('saturation'),
    onGrayscaleChange: createFilterHandler('grayscale'),
    onSepiaChange: createFilterHandler('sepia'),
    onBlurChange: createFilterHandler('blur'),
    onInvertChange: createFilterHandler('invert'),
    onOpacityChange: createFilterHandler('opacity'),
    onHueRotateChange: createFilterHandler('hueRotate'),
    onBrightnessFilterChange: createFilterHandler('brightnessFilter')
  }
}
