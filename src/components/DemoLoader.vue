<template>
  <div class="demo-loader">
    <v-btn :title="'Load a sample image for editing'" @click="loadSampleImage" class="demo-loader__button">
      <ImageIcon class="demo-loader__icon" /> Load Sample Image
    </v-btn>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { Image } from 'lucide-vue-next'

export default defineComponent({
  components: {
    ImageIcon: Image
  },
  emits: ['sample-loaded'],
  setup(_, { emit }) {
    function loadSampleImage() {
      const imageUrl =
        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop'

      fetch(imageUrl)
        .then((res) => res.blob())
        .then((blob) => {
          const reader = new FileReader()
          reader.onload = () => {
            const event = new Event('change', { bubbles: true })
            Object.defineProperty(event, 'target', {
              value: {
                files: [blob],
                value: ''
              },
              enumerable: true
            })
            emit('sample-loaded', reader.result as string)
          }
          reader.readAsDataURL(blob)
        })
        .catch((err) => console.error('Failed to load sample image:', err))
    }

    return { loadSampleImage }
  }
})
</script>

<style scoped lang="scss">
.demo-loader {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
  padding: 40px;

  &__button {
    padding: 12px 24px;
    background: linear-gradient(135deg, rgba(0, 212, 255, 0.2), rgba(59, 130, 246, 0.2));
    border: 1px solid rgba(0, 212, 255, 0.4);
    color: #ccc;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      background: linear-gradient(135deg, rgba(0, 212, 255, 0.3), rgba(59, 130, 246, 0.3));
      border-color: rgba(0, 212, 255, 0.6);
      box-shadow: 0 0 16px rgba(0, 212, 255, 0.3);
    }
  }

  &__icon {
    width: 18px;
    height: 18px;
    margin-right: 8px;
  }
}
</style>
