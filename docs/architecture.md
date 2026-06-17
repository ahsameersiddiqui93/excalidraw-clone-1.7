# Architecture Summary

## Overview

This is a high-quality Excalidraw-style whiteboard application built with React, TypeScript, Zustand, and Rough.js. It provides an infinite canvas with a full suite of drawing tools, selection, styling, and import/export capabilities.

## Technology Stack

| Layer | Technology |
|-------|-----------|
| UI Framework | React 19 + TypeScript |
| State Management | Zustand |
| Canvas Rendering | HTML5 Canvas API + Rough.js |
| Build Tool | Vite |
| Testing | Vitest + Testing Library |

## Directory Structure

```
src/
├── types/
│   └── index.ts          # All TypeScript types and interfaces
├── store/
│   └── index.ts          # Zustand store (state, actions, persistence)
├── utils/
│   ├── nanoid.ts         # Lightweight ID generator
│   ├── elements.ts       # Element creation, hit-testing, bounding boxes
│   ├── renderer.ts       # Canvas rendering (elements, selection, grid)
│   └── exporters.ts      # PNG, SVG, JSON export/import
├── hooks/
│   ├── useCanvas.ts      # Canvas mouse/wheel interaction hook
│   └── useKeyboardShortcuts.ts  # Global keyboard shortcut handler
├── components/
│   ├── Canvas.tsx        # Main canvas component + text editing overlay
│   ├── Toolbar.tsx       # Left-side tool selector
│   ├── PropertiesPanel.tsx  # Right-side style/action panel
│   └── MenuBar.tsx       # Top menu bar (file, export, zoom, undo/redo)
├── tests/
│   ├── setup.ts          # Vitest setup (canvas mocks, localStorage)
│   ├── store.test.ts     # Store unit tests
│   ├── elements.test.ts  # Element utility tests
│   ├── exporters.test.ts # Export/import tests
│   ├── persistence.test.ts # LocalStorage persistence tests
│   └── keyboard.test.ts  # Keyboard shortcut tests
├── App.tsx               # Root component
├── main.tsx              # Entry point
└── index.css             # Global styles
```

## Rendering Architecture

The rendering pipeline is:

1. **Store change** → Zustand notifies subscribers
2. **useCanvas hook** → `render()` callback is called
3. **Canvas cleared** → Background filled
4. **Grid rendered** (if enabled)
5. **Transform applied** → `translate(scrollX, scrollY)` + `scale(zoom, zoom)`
6. **Elements rendered** → Each element via `renderElement()` using Rough.js
7. **Selection boxes rendered** → Dashed border + resize/rotation handles
8. **Selection rect rendered** → Drag-to-select rectangle

## State Management

The Zustand store holds:
- `elements[]` — All canvas elements (soft-deleted via `isDeleted`)
- `appState` — Tool, viewport (scroll/zoom), styling defaults, selection
- `history[]` + `historyIndex` — Undo/redo stack (max 100 entries)
- `clipboard[]` — Copy/paste buffer

## Coordinate System

- **World coordinates**: The logical canvas space (infinite)
- **Screen coordinates**: Pixel positions on the HTML canvas
- Conversion: `worldX = (screenX - scrollX) / zoom`
- The canvas transform is applied via `ctx.translate` + `ctx.scale`

## Element System

All elements extend `BaseElement` with:
- Position (`x`, `y`), size (`width`, `height`), `angle`
- Styling: `strokeColor`, `backgroundColor`, `fillStyle`, `strokeWidth`, `strokeStyle`, `roughness`, `opacity`
- Metadata: `id`, `seed`, `version`, `locked`, `groupIds`, `isDeleted`

Specialized elements add type-specific fields:
- `LineElement`, `ArrowElement`, `PencilElement`: `points[]`
- `TextElement`: `text`, `fontSize`, `fontFamily`, `textAlign`
- `ArrowElement`: `startArrowhead`, `endArrowhead`
