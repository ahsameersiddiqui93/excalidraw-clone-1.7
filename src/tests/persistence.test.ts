import { describe, it, expect, beforeEach } from 'vitest';
import { persistState, loadPersistedState, useStore } from '../store';
import type { ExcalidrawElement } from '../types';

const makeRect = (id = 'rect-1'): ExcalidrawElement => ({
  id,
  type: 'rectangle',
  x: 10,
  y: 20,
  width: 100,
  height: 80,
  angle: 0,
  strokeColor: '#1e1e1e',
  backgroundColor: 'transparent',
  fillStyle: 'hachure',
  strokeWidth: 2,
  strokeStyle: 'solid',
  roughness: 1,
  opacity: 100,
  locked: false,
  groupIds: [],
  seed: 12345,
  version: 1,
  isDeleted: false,
});

describe('Local persistence', () => {
  beforeEach(() => {
    localStorage.clear();
    useStore.setState({
      elements: [],
      appState: {
        tool: 'select',
        selectedElementIds: new Set(),
        viewBackgroundColor: '#ffffff',
        scrollX: 0,
        scrollY: 0,
        zoom: 1,
        strokeColor: '#1e1e1e',
        backgroundColor: 'transparent',
        fillStyle: 'hachure',
        strokeWidth: 2,
        strokeStyle: 'solid',
        roughness: 1,
        opacity: 100,
        fontSize: 20,
        fontFamily: 'hand',
        textAlign: 'left',
        editingElementId: null,
        draggingElementId: null,
        resizingElementId: null,
        rotatingElementId: null,
        isDrawing: false,
        isPanning: false,
        showGrid: false,
      },
      history: [{ elements: [], appState: {} }],
      historyIndex: 0,
      clipboard: [],
    });
  });

  it('persists elements to localStorage', async () => {
    useStore.getState().addElement(makeRect());
    persistState();
    // Wait for debounce
    await new Promise((r) => setTimeout(r, 400));
    const raw = localStorage.getItem('excalidraw-clone-state');
    expect(raw).not.toBeNull();
    const data = JSON.parse(raw!);
    expect(data.elements).toHaveLength(1);
    expect(data.elements[0].id).toBe('rect-1');
  });

  it('loads persisted state from localStorage', () => {
    const data = {
      elements: [makeRect()],
      appState: { zoom: 1.5, scrollX: 50, scrollY: 100 },
    };
    localStorage.setItem('excalidraw-clone-state', JSON.stringify(data));
    loadPersistedState();
    const state = useStore.getState();
    expect(state.elements).toHaveLength(1);
    expect(state.elements[0].id).toBe('rect-1');
  });

  it('handles missing localStorage gracefully', () => {
    expect(() => loadPersistedState()).not.toThrow();
  });

  it('handles corrupt localStorage gracefully', () => {
    localStorage.setItem('excalidraw-clone-state', 'not-valid-json');
    expect(() => loadPersistedState()).not.toThrow();
  });

  it('persists viewport state', async () => {
    useStore.getState().setAppState({ zoom: 2, scrollX: 100, scrollY: 200 });
    persistState();
    await new Promise((r) => setTimeout(r, 400));
    const raw = localStorage.getItem('excalidraw-clone-state');
    const data = JSON.parse(raw!);
    expect(data.appState.zoom).toBe(2);
    expect(data.appState.scrollX).toBe(100);
  });
});
