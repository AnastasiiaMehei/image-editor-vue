<template>
  <v-app :class="isDarkTheme ? 'app app--dark' : 'app app--light'">
    <header class="app__header">
      <div class="app__header-content">
        <div class="app__title-group">
          <button
            class="app__theme-toggle"
            type="button"
            :aria-label="isDarkTheme ? 'Switch to light theme' : 'Switch to dark theme'"
            @click="toggleTheme"
          >
            <PaletteIcon class="app__logo-icon" />
          </button>
          <h1 class="app__heading">Image Editor</h1>
        </div>
      </div>
    </header>
    <v-main class="app__main">
      <ImageEditor />
    </v-main>
  </v-app>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue'
import ImageEditor from './components/ImageEditor.vue'
import { Palette as PaletteIcon } from 'lucide-vue-next'

export default defineComponent({
  components: { ImageEditor, PaletteIcon },
  setup() {
    const isDarkTheme = ref(true)

    const toggleTheme = () => {
      isDarkTheme.value = !isDarkTheme.value
    }

    return {
      isDarkTheme,
      toggleTheme
    }
  }
})
</script>

<style lang="scss">
* {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
  overflow-x: hidden;
  font-family: 'SF Pro Display', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

body {
  font-feature-settings: 'cv02', 'cv03', 'cv04', 'cv11';
}

#app {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.app {
  background: var(--app-bg) !important;
  color: var(--app-text);

  &--dark {
    --app-bg: #1a1d2e;
    --app-text: #ffffff;
    --app-border: #3a3f54;
    --app-header-bg: linear-gradient(135deg, #2d3142 0%, #1a1d2e 100%);
    --app-accent-start: #00d4ff;
    --app-accent-end: #0099ff;
    --app-shadow: rgba(0, 0, 0, 0.3);
    --button-bg: transparent;
    --button-text: #e2e8f0;
    --button-border: rgba(148, 163, 184, 0.35);
    --button-hover-bg: rgba(255, 255, 255, 0.1);
    --button-active-bg: rgba(255, 255, 255, 0.14);
    --button-disabled-bg: rgba(148, 163, 184, 0.12);
    --button-disabled-text: rgba(148, 163, 184, 0.75);
    --button-disabled-border: rgba(148, 163, 184, 0.2);
    --control-bg: transparent;
    --control-border: rgba(58, 63, 84, 0.8);
    --control-text: #f8fafc;
    --control-muted: #cbd5e1;
    --tooltip-primary-background: rgba(15, 23, 42, 0.92);
    --tooltip-primary-color: #f8fafc;
    --tooltip-d-border: 1px solid rgba(255, 255, 255, 0.12);
    --tooltip-c-border: 1px solid rgba(255, 255, 255, 0.12);
  }

  &--light {
    --app-bg: #f4f7fb;
    --app-text: #1f2937;
    --app-border: #d7dfeb;
    --app-header-bg: rgba(255, 255, 255, 0.7);
    --app-accent-start: #00d4ff;
    --app-accent-end: #0099ff;
    --app-shadow: rgba(37, 99, 235, 0.15);
    --button-bg: transparent;
    --button-text: #1f2937;
    --button-border: rgba(107, 114, 128, 0.3);
    --control-bg: rgba(255, 255, 255, 0.95);
    --control-border: rgba(148, 163, 184, 0.35);
    --control-text: #1f2937;
    --control-muted: #475569;
    --tooltip-primary-background: rgba(15, 23, 42, 0.92);
    --tooltip-primary-color: #f8fafc;
    --tooltip-d-border: 1px solid rgba(15, 23, 42, 0.12);
    --tooltip-c-border: 1px solid rgba(15, 23, 42, 0.12);
    --button-hover-bg: #f3f4f6;
    --button-active-bg: #e5e7eb;
    --button-disabled-bg: #e2e8f0;
    --button-disabled-text: rgba(107, 114, 128, 0.75);
    --button-disabled-border: rgba(148, 163, 184, 0.3);
  }
}

.app__header {
  background: var(--app-header-bg);
  border-bottom: 1px solid var(--app-border);
  padding: 16px 24px;
  box-shadow: 0 2px 8px var(--app-shadow);
  flex-shrink: 0;
}

.app__header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 100%;
  margin: 0 auto;
}

.app__title-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.app__theme-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
}

.app__logo-icon {
  font-size: 28px;
  stroke: var(--app-accent-start);
  transition: transform 0.2s ease, stroke 0.2s ease;
}

.app__theme-toggle:hover .app__logo-icon {
  transform: scale(1.05);
}

.app__heading {
  margin: 0;
  font-size: 24px;
  font-weight: 800;
  font-family: 'SF Pro Display', 'Avenir Next', 'Segoe UI', sans-serif;
  letter-spacing: -0.03em;
  background: linear-gradient(135deg, var(--app-accent-start) 0%, var(--app-accent-end) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.app__main {
  background: var(--app-bg);
  color: var(--app-text);
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: thin;
    scrollbar-color: rgba(255, 255, 255, 0.24) transparent;
}

.v-app__wrap {
  display: flex;
  flex-direction: column;
}
</style>
