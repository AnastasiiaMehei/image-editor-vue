import { Ref } from 'vue'
import { useEditor } from '../store/useEditor'
import type { FilterParams } from '../lib/imageUtils'

/**
 * Composable for handling filter changes
 * Eliminates repetitive filter update handlers
 */
export function useFilterHandlers(filters: Ref<FilterParams>) {
  const store = useEditor()

  const createFilterHandler = (filterKey: keyof FilterParams) => {
    return (value: number) => {
      filters.value[filterKey] = value
      store.updateOps({ [filterKey]: value })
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
