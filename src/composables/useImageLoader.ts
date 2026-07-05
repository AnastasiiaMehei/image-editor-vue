import { useEditor } from '../store/useEditor'

export interface ImageLoaderCallbacks {
  onImageLoaded?: (dataUrl: string) => void
  onError?: (error: Error) => void
}

/**
 * Composable for handling image loading from files, input, and drag-drop
 * Consolidates file reading and loading logic
 */
export function useImageLoader(callbacks: ImageLoaderCallbacks = {}) {
  const store = useEditor()

  function loadImageFromFile(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) {
        const error = new Error('Invalid file type. Please select an image.')
        callbacks.onError?.(error)
        reject(error)
        return
      }

      const reader = new FileReader()
      
      reader.onload = () => {
        try {
          const dataUrl = String(reader.result)
          store.setOriginal(dataUrl)
          callbacks.onImageLoaded?.(dataUrl)
          resolve(dataUrl)
        } catch (error) {
          const err = new Error('Failed to process image')
          callbacks.onError?.(err)
          reject(err)
        }
      }

      reader.onerror = () => {
        const error = new Error('Failed to read file')
        callbacks.onError?.(error)
        reject(error)
      }

      reader.readAsDataURL(file)
    })
  }

  function onFileSelected(event: Event): Promise<string | null> {
    return new Promise((resolve) => {
      const input = event.target as HTMLInputElement
      const file = input.files?.[0]
      
      if (!file) {
        resolve(null)
        return
      }

      loadImageFromFile(file)
        .then(resolve)
        .catch(() => resolve(null))
    })
  }

  function onDragOver(event: DragEvent) {
    event.preventDefault()
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy'
    }
  }

  function onDrop(event: DragEvent): Promise<string | null> {
    return new Promise((resolve) => {
      event.preventDefault()
      const files = event.dataTransfer?.files
      
      if (!files || files.length === 0) {
        resolve(null)
        return
      }

      loadImageFromFile(files[0])
        .then(resolve)
        .catch(() => resolve(null))
    })
  }

  return {
    loadImageFromFile,
    onFileSelected,
    onDragOver,
    onDrop
  }
}
