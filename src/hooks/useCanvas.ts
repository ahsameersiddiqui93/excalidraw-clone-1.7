import { useEffect, useRef, useCallback } from 'react';
import rough from 'roughjs';
import { useStore } from '../store';
import { renderElement, renderSelectionBox, renderSelectionRect, renderGrid, canvasToWorld } from '../utils/renderer';
import { createElement, isPointInElement, getElementsInRect, getBoundingBox } from '../utils/elements';
import type { ExcalidrawElement, Point, ResizeHandle } from '../types';

const HANDLE_SIZE = 8;
const ROTATION_HANDLE_OFFSET = 20;

function getResizeHandleAtPoint(
  element: ExcalidrawElement,
  point: Point,
  zoom: number
): ResizeHandle | null {
  const padding = 6;
  const threshold = HANDLE_SIZE / zoom;

  let x: number, y: number, width: number, height: number;
  if (element.type === 'line' || element.type === 'arrow' || element.type === 'pencil') {
    const bb = getBoundingBox(element);
    x = bb.x - padding; y = bb.y - padding;
    width = bb.width + padding * 2; height = bb.height + padding * 2;
  } else {
    x = element.x - padding; y = element.y - padding;
    width = element.width + padding * 2; height = element.height + padding * 2;
  }

  const handles: [ResizeHandle, Point][] = [
    ['nw', { x, y }],
    ['n', { x: x + width / 2, y }],
    ['ne', { x: x + width, y }],
    ['e', { x: x + width, y: y + height / 2 }],
    ['se', { x: x + width, y: y + height }],
    ['s', { x: x + width / 2, y: y + height }],
    ['sw', { x, y: y + height }],
    ['w', { x, y: y + height / 2 }],
    ['rotation', { x: x + width / 2, y: y - ROTATION_HANDLE_OFFSET }],
  ];

  for (const [handle, pos] of handles) {
    if (Math.abs(point.x - pos.x) <= threshold && Math.abs(point.y - pos.y) <= threshold) {
      return handle;
    }
  }
  return null;
}

export function useCanvas(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  const store = useStore();
  const stateRef = useRef(store);
  stateRef.current = store;

  // Interaction state (not in zustand to avoid re-renders)
  const interactionRef = useRef({
    isMouseDown: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    drawingElementId: null as string | null,
    selectionRect: null as { x: number; y: number; width: number; height: number } | null,
    resizeHandle: null as ResizeHandle | null,
    resizingId: null as string | null,
    rotatingId: null as string | null,
    draggingIds: null as string[] | null,
    dragOffsets: null as Record<string, { dx: number; dy: number }> | null,
    panStart: null as { x: number; y: number; scrollX: number; scrollY: number } | null,
  });

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { elements, appState } = stateRef.current;
    const { scrollX, scrollY, zoom, viewBackgroundColor, showGrid, selectedElementIds } = appState;

    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = viewBackgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (showGrid) {
      renderGrid(ctx, canvas.width, canvas.height, scrollX, scrollY, zoom);
    }

    // Apply transform
    ctx.save();
    ctx.translate(scrollX, scrollY);
    ctx.scale(zoom, zoom);

    const rc = rough.canvas(canvas);

    // Render elements
    elements.forEach((el) => {
      if (!el.isDeleted) renderElement(ctx, el, rc);
    });

    // Render selection boxes
    elements.forEach((el) => {
      if (!el.isDeleted && selectedElementIds.has(el.id)) {
        renderSelectionBox(ctx, el);
      }
    });

    // Render selection rect
    const { selectionRect } = interactionRef.current;
    if (selectionRect) {
      renderSelectionRect(ctx, selectionRect);
    }

    ctx.restore();
  }, [canvasRef]);

  // Resize canvas to window
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      render();
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [canvasRef, render]);

  // Subscribe to store changes and re-render
  useEffect(() => {
    return useStore.subscribe(() => render());
  }, [render]);

  const getWorldPoint = useCallback((e: MouseEvent | React.MouseEvent): Point => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const { appState } = stateRef.current;
    return canvasToWorld(
      e.clientX - rect.left,
      e.clientY - rect.top,
      appState
    );
  }, [canvasRef]);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.button !== 1) return;
    const { appState, elements } = stateRef.current;
    const { tool } = appState;
    const world = getWorldPoint(e);
    const inter = interactionRef.current;

    inter.isMouseDown = true;
    inter.startX = world.x;
    inter.startY = world.y;
    inter.lastX = world.x;
    inter.lastY = world.y;

    // Middle mouse or space+drag = pan
    if (e.button === 1 || tool === 'pan') {
      const canvas = canvasRef.current!;
      const rect = canvas.getBoundingClientRect();
      inter.panStart = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        scrollX: appState.scrollX,
        scrollY: appState.scrollY,
      };
      return;
    }

    if (tool === 'select') {
      // Check resize handles on selected elements
      const selectedIds = [...appState.selectedElementIds];
      if (selectedIds.length === 1) {
        const el = elements.find((e) => e.id === selectedIds[0]);
        if (el && !el.locked) {
          const handle = getResizeHandleAtPoint(el, world, appState.zoom);
          if (handle === 'rotation') {
            inter.rotatingId = el.id;
            return;
          }
          if (handle) {
            inter.resizeHandle = handle;
            inter.resizingId = el.id;
            return;
          }
        }
      }

      // Check if clicking on an element
      const clickedEl = [...elements].reverse().find(
        (el) => !el.isDeleted && isPointInElement(world, el)
      );

      if (clickedEl) {
        if (clickedEl.locked) return;

        // Group selection: select all elements in same group
        let toSelect = [clickedEl.id];
        if (clickedEl.groupIds.length > 0 && !e.shiftKey) {
          const groupId = clickedEl.groupIds[clickedEl.groupIds.length - 1];
          toSelect = elements
            .filter((el) => !el.isDeleted && el.groupIds.includes(groupId))
            .map((el) => el.id);
        }

        if (e.shiftKey) {
          const newSet = new Set(appState.selectedElementIds);
          toSelect.forEach((id) => {
            if (newSet.has(id)) newSet.delete(id);
            else newSet.add(id);
          });
          stateRef.current.setAppState({ selectedElementIds: newSet });
        } else {
          if (!appState.selectedElementIds.has(clickedEl.id)) {
            stateRef.current.setSelectedElementIds(toSelect);
          }
        }

        // Start dragging
        const selectedIds2 = e.shiftKey
          ? [...new Set([...appState.selectedElementIds, ...toSelect])]
          : toSelect;
        inter.draggingIds = selectedIds2;
        inter.dragOffsets = {};
        selectedIds2.forEach((id) => {
          const el = elements.find((e) => e.id === id);
          if (el) {
            inter.dragOffsets![id] = { dx: world.x - el.x, dy: world.y - el.y };
          }
        });
      } else {
        // Start selection rect
        if (!e.shiftKey) stateRef.current.clearSelection();
        inter.selectionRect = { x: world.x, y: world.y, width: 0, height: 0 };
      }
      return;
    }

    if (tool === 'text') {
      // Text tool handled separately
      return;
    }

    // Drawing tools
    const newEl = createElement(tool, world.x, world.y, appState);
    stateRef.current.addElement(newEl);
    inter.drawingElementId = newEl.id;
    stateRef.current.setAppState({ isDrawing: true });
  }, [getWorldPoint, canvasRef]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const inter = interactionRef.current;
    if (!inter.isMouseDown) return;

    const { elements } = stateRef.current;
    const world = getWorldPoint(e);

    // Pan
    if (inter.panStart) {
      const canvas = canvasRef.current!;
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      stateRef.current.setAppState({
        scrollX: inter.panStart.scrollX + (cx - inter.panStart.x),
        scrollY: inter.panStart.scrollY + (cy - inter.panStart.y),
      });
      return;
    }

    // Rotating
    if (inter.rotatingId) {
      const el = elements.find((e) => e.id === inter.rotatingId);
      if (el) {
        const cx = el.x + el.width / 2;
        const cy = el.y + el.height / 2;
        const angle = Math.atan2(world.y - cy, world.x - cx) + Math.PI / 2;
        stateRef.current.updateElement(inter.rotatingId, { angle });
      }
      return;
    }

    // Resizing
    if (inter.resizingId && inter.resizeHandle) {
      const el = elements.find((e) => e.id === inter.resizingId);
      if (el) {
        const handle = inter.resizeHandle;
        let { x, y, width, height } = el;

        if (handle.includes('e')) width = Math.max(1, world.x - x);
        if (handle.includes('s')) height = Math.max(1, world.y - y);
        if (handle.includes('w')) {
          width = Math.max(1, x + width - world.x);
          x = world.x;
        }
        if (handle.includes('n')) {
          height = Math.max(1, y + height - world.y);
          y = world.y;
        }

        stateRef.current.updateElement(inter.resizingId, { x, y, width, height });
      }
      return;
    }

    // Dragging selected elements
    if (inter.draggingIds && inter.dragOffsets) {
      inter.draggingIds.forEach((id) => {
        const el = elements.find((e) => e.id === id);
        if (el && !el.locked) {
          const offset = inter.dragOffsets![id];
          if (el.type === 'line' || el.type === 'arrow' || el.type === 'pencil') {
            stateRef.current.updateElement(id, {
              x: world.x - offset.dx,
              y: world.y - offset.dy,
            });
          } else {
            stateRef.current.updateElement(id, {
              x: world.x - offset.dx,
              y: world.y - offset.dy,
            });
          }
        }
      });
      return;
    }

    // Selection rect
    if (inter.selectionRect) {
      const sx = inter.startX;
      const sy = inter.startY;
      inter.selectionRect = {
        x: Math.min(sx, world.x),
        y: Math.min(sy, world.y),
        width: Math.abs(world.x - sx),
        height: Math.abs(world.y - sy),
      };
      render();
      return;
    }

    // Drawing
    if (inter.drawingElementId) {
      const el = elements.find((e) => e.id === inter.drawingElementId);
      if (!el) return;

      if (el.type === 'pencil') {
        const points = [...(el.points as Point[]), { x: world.x - el.x, y: world.y - el.y }];
        stateRef.current.updateElement(inter.drawingElementId, { points });
      } else if (el.type === 'line' || el.type === 'arrow') {
        const points = [{ x: 0, y: 0 }, { x: world.x - el.x, y: world.y - el.y }];
        stateRef.current.updateElement(inter.drawingElementId, { points });
      } else {
        const sx = inter.startX;
        const sy = inter.startY;
        const x = Math.min(sx, world.x);
        const y = Math.min(sy, world.y);
        const w = Math.abs(world.x - sx);
        const h = Math.abs(world.y - sy);
        stateRef.current.updateElement(inter.drawingElementId, { x, y, width: w, height: h });
      }
    }

    inter.lastX = world.x;
    inter.lastY = world.y;
  }, [getWorldPoint, render, canvasRef]);

  const handleMouseUp = useCallback((_e: React.MouseEvent<HTMLCanvasElement>) => {
    const inter = interactionRef.current;
    const { elements } = stateRef.current;
    const appState = stateRef.current.appState;

    // Finalize selection rect
    if (inter.selectionRect) {
      const rect = inter.selectionRect;
      if (rect.width > 2 && rect.height > 2) {
        const inRect = getElementsInRect(elements, rect);
        const ids = inRect.map((el) => el.id);
        stateRef.current.setSelectedElementIds(ids);
      }
      inter.selectionRect = null;
    }

    // Finalize drawing
    if (inter.drawingElementId) {
      const el = elements.find((e) => e.id === inter.drawingElementId);
      if (el) {
        // Remove tiny elements
        if (
          el.type !== 'pencil' &&
          el.type !== 'line' &&
          el.type !== 'arrow' &&
          el.width < 2 &&
          el.height < 2
        ) {
          stateRef.current.deleteElements([el.id]);
        } else {
          stateRef.current.setSelectedElementIds([el.id]);
          stateRef.current.pushHistory();
        }
      }
      inter.drawingElementId = null;
      stateRef.current.setAppState({ isDrawing: false });
    }

    if (inter.draggingIds) {
      stateRef.current.pushHistory();
      inter.draggingIds = null;
      inter.dragOffsets = null;
    }

    if (inter.resizingId) {
      stateRef.current.pushHistory();
      inter.resizingId = null;
      inter.resizeHandle = null;
    }

    if (inter.rotatingId) {
      stateRef.current.pushHistory();
      inter.rotatingId = null;
    }

    inter.panStart = null;
    inter.isMouseDown = false;

    // Switch back to select after drawing (except pencil/text)
    if (
      appState.tool !== 'select' &&
      appState.tool !== 'pan' &&
      appState.tool !== 'pencil' &&
      appState.tool !== 'text'
    ) {
      stateRef.current.setTool('select');
    }
  }, []);

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    const { appState } = stateRef.current;
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    if (e.ctrlKey || e.metaKey) {
      // Zoom
      const delta = -e.deltaY * 0.01;
      const newZoom = Math.max(0.1, Math.min(20, appState.zoom * (1 + delta)));
      const zoomRatio = newZoom / appState.zoom;
      const newScrollX = mouseX - (mouseX - appState.scrollX) * zoomRatio;
      const newScrollY = mouseY - (mouseY - appState.scrollY) * zoomRatio;
      stateRef.current.setAppState({ zoom: newZoom, scrollX: newScrollX, scrollY: newScrollY });
    } else {
      // Pan
      stateRef.current.setAppState({
        scrollX: appState.scrollX - e.deltaX,
        scrollY: appState.scrollY - e.deltaY,
      });
    }
  }, [canvasRef]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.addEventListener('wheel', handleWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', handleWheel);
  }, [canvasRef, handleWheel]);

  const handleDoubleClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const { appState, elements } = stateRef.current;
    const world = getWorldPoint(e);

    const clickedEl = [...elements].reverse().find(
      (el) => !el.isDeleted && isPointInElement(world, el)
    );

    if (clickedEl?.type === 'text') {
      stateRef.current.setAppState({ editingElementId: clickedEl.id });
    } else if (!clickedEl && appState.tool === 'select') {
      // Create text element on double-click on empty canvas
      const newEl = createElement('text', world.x, world.y, appState);
      stateRef.current.addElement(newEl);
      stateRef.current.setAppState({ editingElementId: newEl.id, tool: 'text' });
    }
  }, [getWorldPoint]);

  return {
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleDoubleClick,
    render,
  };
}
