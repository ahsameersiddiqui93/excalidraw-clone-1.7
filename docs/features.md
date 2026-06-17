# Features Implemented

## Canvas & Viewport
- ✅ **Infinite canvas** — Scrollable in all directions with no boundaries
- ✅ **Pan** — Middle mouse button drag, or Hand tool (H)
- ✅ **Zoom** — Ctrl+Scroll wheel (zoom to cursor), Ctrl+/- buttons, zoom display in menu bar
- ✅ **Grid** — Toggleable grid overlay (⊞ Grid button)
- ✅ **Background color** — Configurable canvas background

## Drawing Tools
- ✅ **Select tool** (V / 1) — Click to select, drag to move
- ✅ **Rectangle** (R / 2) — Draw rectangles with rough/sketch style
- ✅ **Ellipse** (O / 3) — Draw ellipses/circles
- ✅ **Diamond** (D / 4) — Draw diamond shapes
- ✅ **Arrow** (A / 5) — Draw arrows with arrowhead at end
- ✅ **Line** (L / 6) — Draw straight lines
- ✅ **Pencil** (P / 7) — Freehand drawing
- ✅ **Text** (T / 8) — Click to place text, double-click to edit
- ✅ **Pan/Hand** (H) — Pan the canvas

## Selection & Manipulation
- ✅ **Single selection** — Click to select an element
- ✅ **Multi-select** — Shift+click to add/remove from selection
- ✅ **Drag-to-select** — Draw a selection rectangle to select multiple elements
- ✅ **Group selection** — Clicking a grouped element selects all in group
- ✅ **Move** — Drag selected elements
- ✅ **Resize** — 8 resize handles on selected elements
- ✅ **Rotate** — Rotation handle above selected element
- ✅ **Arrow key nudge** — 1px (or 10px with Shift)

## Element Operations
- ✅ **Copy** (Ctrl+C) — Copy selected elements to clipboard
- ✅ **Paste** (Ctrl+V) — Paste with 20px offset
- ✅ **Cut** (Ctrl+X) — Copy + delete
- ✅ **Duplicate** (Ctrl+D) — Duplicate in place with offset
- ✅ **Delete** (Delete/Backspace) — Soft-delete elements
- ✅ **Select All** (Ctrl+A) — Select all non-deleted elements
- ✅ **Lock/Unlock** — Prevent element from being moved/edited
- ✅ **Group** (G / Ctrl+G) — Group multiple elements together
- ✅ **Ungroup** (Ctrl+Shift+G) — Remove grouping

## Layer Ordering
- ✅ **Bring Forward** (Ctrl+]) — Move element one layer up
- ✅ **Send Backward** (Ctrl+[) — Move element one layer down
- ✅ **Bring to Front** (Ctrl+Shift+]) — Move to top layer
- ✅ **Send to Back** (Ctrl+Shift+[) — Move to bottom layer

## Styling
- ✅ **Stroke color** — 9 preset colors
- ✅ **Background/fill color** — 9 preset colors including transparent
- ✅ **Fill style** — None, Hachure, Cross-hatch, Solid
- ✅ **Stroke width** — Thin (1px), Medium (2px), Thick (4px)
- ✅ **Stroke style** — Solid, Dashed, Dotted
- ✅ **Roughness** — Architect (0), Artist (1), Sketch (2)
- ✅ **Opacity** — 0–100% slider

## Text
- ✅ **Text tool** — Click to create, double-click to edit
- ✅ **Font size** — 16, 20, 28, 36px presets
- ✅ **Font family** — Hand (Virgil), Normal (sans-serif), Code (monospace)
- ✅ **Text alignment** — Left, Center, Right
- ✅ **Multi-line text** — Enter for new lines, Escape to finish

## History
- ✅ **Undo** (Ctrl+Z) — Up to 100 history entries
- ✅ **Redo** (Ctrl+Y / Ctrl+Shift+Z)

## Import/Export
- ✅ **Export JSON** (Ctrl+S) — Save as `.excalidraw` file
- ✅ **Import JSON** — Open `.excalidraw` or `.json` file
- ✅ **Export PNG** (Ctrl+E) — 2x retina resolution
- ✅ **Export SVG** — SVG with embedded PNG

## Persistence
- ✅ **Local persistence** — Auto-saves to localStorage with 300ms debounce
- ✅ **Restore on reload** — State restored on page load

## Keyboard Shortcuts (Excalidraw-compatible)
| Shortcut | Action |
|----------|--------|
| V / 1 | Select tool |
| R / 2 | Rectangle |
| O / 3 | Ellipse |
| D / 4 | Diamond |
| A / 5 | Arrow |
| L / 6 | Line |
| P / 7 | Pencil |
| T / 8 | Text |
| H | Hand/Pan |
| Escape | Clear selection, select tool |
| Delete/Backspace | Delete selected |
| Ctrl+Z | Undo |
| Ctrl+Y / Ctrl+Shift+Z | Redo |
| Ctrl+C | Copy |
| Ctrl+V | Paste |
| Ctrl+X | Cut |
| Ctrl+D | Duplicate |
| Ctrl+A | Select all |
| Ctrl+G | Group |
| Ctrl+Shift+G | Ungroup |
| Ctrl+S | Save JSON |
| Ctrl+E | Export PNG |
| Ctrl+[ | Send backward |
| Ctrl+] | Bring forward |
| Ctrl+Shift+[ | Send to back |
| Ctrl+Shift+] | Bring to front |
| Ctrl++ | Zoom in |
| Ctrl+- | Zoom out |
| Ctrl+0 | Reset zoom |
| Arrow keys | Nudge 1px |
| Shift+Arrow | Nudge 10px |
