# Image Editor (Vue 3 + TypeScript)

A non-destructive image editor built with Vue 3, Pinia, Vuetify, and CropperJS. It covers the core requirements of the test task: upload an image, crop it, adjust brightness/contrast/saturation with live preview, reset back to the original, and export the result.

## Run

```bash
npm i
npm run dev
```

Open the app at the Vite URL shown in the terminal (typically `http://localhost:5173`).

## Features

### Core Requirements ✅
- **Image Upload** — Load images via file input
- **Crop** — Interactive cropping with CropperJS (apply/cancel buttons)
- **Live Filters** — Real-time adjustments:
  - Brightness (0–200%)
  - Contrast (0–200%)
  - Saturation (0–200%)
- **Non-Destructive Edits** — The original image is preserved and the preview is derived from it
- **Reset to Original** — Return to the unedited image at any time
- **Export**:
  - PNG download of the edited result
  - JSON export of the applied operations for replay

### Bonus Features ✅
- **Additional Filters** — Grayscale, Sepia, Blur, Invert, Opacity, Hue Rotate, and Brightness Filter
- **Undo/Redo History** — Keeps a short history of edits for convenience
- **Operations Model** — JSON export captures applied operations so they can be replayed on the original asset

## Architecture

### Component Structure
- **App.vue** — Root with header and global styles (dark theme)
- **ImageEditor.vue** — Main orchestrator, manages state & events
- **ExportPanel.vue** — Toolbar (file upload, undo/redo, reset, export)
- **CropSection.vue** — CropperJS integration with live preview events
- **PreviewCanvas.vue** — Canvas render with live filter application
- **ControlsPanel.vue** — Adjustment sliders with gradient styling & filter presets

### State Management (Pinia)
- **useEditor store**:
  - `history[]` — All operation states (max 50)
  - `currentIndex` — Pointer into history for undo/redo
  - `originalDataUrl` — Immutable source image
  - `updateOps(partial)` — Pushes changes to history
  - `undo()` / `redo()` — Navigate history

### Non-Destructive Pipeline
1. Original image loaded into `originalDataUrl`
2. User actions update local `filters` object
3. Each change calls `store.updateOps({ ... })` → history entry
4. `PreviewCanvas` watches `filters` + `crop` → rerenders canvas with CSS filters
5. Export renders canvas to PNG or dumps ops to JSON

## Design

**Dark theme** with gradient accents (cyan, blue, green). Responsive layout:
- **Desktop**: Left panel (crop), right panel (preview + controls)
- **Mobile**: Stacked layout

## Key Trade-offs

- **Canvas filters for rendering** — Fast, non-destructive, but limited to CSS filter capabilities (no custom kernels)
- **50-level history cap** — Balances memory usage vs. undo depth; can be tuned in store
- **Crop as explicit action** — Users must click "Apply" to commit; allows live preview before commitment
- **Simple operation model** — Brightness/contrast/saturation as percentages; easy to understand and replay; can be extended with more advanced ops if needed

## Notes

All edits remain non-destructive. The original image is never modified. Operations are captured and can be exported as JSON for audit trails or replay on batch processing.

## Task notes

- Key decisions: preserve the original image separately from the derived preview state, model edits as a small operations object, and manage history with Pinia so undo/redo is consistent and replayable.
- Trade-offs: using CSS filters gives instant live preview performance, but the editor is limited to browser-supported filter operations rather than a full pixel-processing engine.
- Reset handling: there is both a full reset to the original image and a filter-only reset that clears adjustment values without losing the current loaded image.
- Bonus attempted: added extra filters beyond the required three, and operations can be exported as JSON so the same filters and crop can be replayed on the original image.

# image-editor-vue