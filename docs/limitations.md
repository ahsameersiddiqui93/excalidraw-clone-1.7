# Known Limitations

## Rendering

- **Rough.js seed**: Each render call regenerates rough shapes with the same seed, but the sketch appearance may vary slightly between renders due to Rough.js internals. The `seed` field is stored per element to ensure consistency.
- **Text rendering**: Text is rendered using the Canvas 2D API `fillText`. Complex text layout (word wrap, rich text) is not supported.
- **SVG export**: SVG export embeds a PNG image rather than generating true SVG paths for each element. This means SVG files are not infinitely scalable.
- **Pencil smoothing**: Freehand pencil strokes are rendered as connected line segments without Bezier curve smoothing.

## Interaction

- **Touch support**: Touch events (mobile/tablet) are not implemented. Only mouse events are handled.
- **Multi-touch gestures**: Pinch-to-zoom is not supported.
- **Snap to grid**: Elements do not snap to grid lines when dragging.
- **Snap to elements**: No alignment guides or snap-to-element behavior.
- **Resize for lines/arrows**: Resize handles for line/arrow elements resize the bounding box but do not move individual endpoints.
- **Rotation for groups**: Rotating multiple selected elements rotates each element individually around its own center, not around the group center.

## Text

- **Font loading**: The "Hand" font family uses a system font fallback. The actual Virgil/Excalidraw handwriting font is not bundled.
- **Text editing**: The text editor is a simple `<textarea>` overlay. It does not support rich text formatting.
- **Text wrapping**: Text elements do not auto-wrap. Long lines extend beyond the element bounds.

## Import/Export

- **Excalidraw compatibility**: The JSON format is compatible with Excalidraw's format (type: "excalidraw", version: 2), but some advanced Excalidraw features (image elements, collaborators, etc.) are not supported.
- **PNG export**: PNG export renders all elements at 2x resolution. Very large canvases may hit browser memory limits.
- **No image elements**: Importing/embedding images is not supported.

## Performance

- **Large canvases**: With hundreds of elements, rendering performance may degrade as all elements are re-rendered on every state change.
- **No virtualization**: Off-screen elements are still rendered (though clipped by the canvas).
- **History size**: History is capped at 100 entries. Each entry stores a full copy of all elements.

## Missing Excalidraw Features

- Collaboration/multiplayer
- Image elements
- Embedded links
- Custom fonts (Virgil, Cascadia)
- Element binding (arrows attached to shapes)
- Frame elements
- Laser pointer
- Stats panel
- Library/stencils
- Dark mode
