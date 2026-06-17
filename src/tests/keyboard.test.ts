import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from '../store';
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

describe('Keyboard shortcuts (store-level)', () => {
  beforeEach(() => {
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

  describe('Tool switching via store', () => {
    it('sets rectangle tool', () => {
      useStore.getState().setTool('rectangle');
      expect(useStore.getState().appState.tool).toBe('rectangle');
    });

    it('sets ellipse tool', () => {
      useStore.getState().setTool('ellipse');
      expect(useStore.getState().appState.tool).toBe('ellipse');
    });

    it('sets arrow tool', () => {
      useStore.getState().setTool('arrow');
      expect(useStore.getState().appState.tool).toBe('arrow');
    });

    it('sets pencil tool', () => {
      useStore.getState().setTool('pencil');
      expect(useStore.getState().appState.tool).toBe('pencil');
    });

    it('sets text tool', () => {
      useStore.getState().setTool('text');
      expect(useStore.getState().appState.tool).toBe('text');
    });

    it('sets pan tool', () => {
      useStore.getState().setTool('pan');
      expect(useStore.getState().appState.tool).toBe('pan');
    });
  });

  describe('Undo/Redo via store', () => {
    it('undoes element addition', () => {
      const el = makeRect();
      useStore.getState().addElement(el);
      useStore.getState().pushHistory();
      useStore.getState().undo();
      // historyIndex goes back
      expect(useStore.getState().historyIndex).toBe(0);
    });

    it('redoes after undo', () => {
      const el = makeRect();
      useStore.getState().addElement(el);
      useStore.getState().pushHistory();
      useStore.getState().undo();
      useStore.getState().redo();
      expect(useStore.getState().historyIndex).toBe(1);
    });
  });

  describe('Copy/Paste via store', () => {
    it('copies selected elements', () => {
      const el = makeRect();
      useStore.getState().addElement(el);
      useStore.getState().setSelectedElementIds(['rect-1']);
      useStore.getState().copyElements(['rect-1']);
      expect(useStore.getState().clipboard).toHaveLength(1);
    });

    it('pastes elements with offset', () => {
      const el = makeRect();
      useStore.getState().addElement(el);
      useStore.getState().copyElements(['rect-1']);
      useStore.getState().pasteElements();
      const els = useStore.getState().elements;
      expect(els).toHaveLength(2);
      expect(els[1].x).toBe(30);
    });
  });

  describe('Delete via store', () => {
    it('deletes selected elements', () => {
      const el = makeRect();
      useStore.getState().addElement(el);
      useStore.getState().setSelectedElementIds(['rect-1']);
      useStore.getState().deleteElements(['rect-1']);
      expect(useStore.getState().elements[0].isDeleted).toBe(true);
    });
  });

  describe('Select all via store', () => {
    it('selects all non-deleted elements', () => {
      useStore.getState().addElement(makeRect('r1'));
      useStore.getState().addElement(makeRect('r2'));
      const { elements } = useStore.getState();
      useStore.getState().setSelectedElementIds(
        elements.filter((el) => !el.isDeleted).map((el) => el.id)
      );
      expect(useStore.getState().appState.selectedElementIds.size).toBe(2);
    });
  });

  describe('Zoom via store', () => {
    it('increases zoom', () => {
      useStore.getState().setAppState({ zoom: 1.1 });
      expect(useStore.getState().appState.zoom).toBeCloseTo(1.1);
    });

    it('decreases zoom', () => {
      useStore.getState().setAppState({ zoom: 0.9 });
      expect(useStore.getState().appState.zoom).toBeCloseTo(0.9);
    });

    it('resets zoom to 1', () => {
      useStore.getState().setAppState({ zoom: 2, scrollX: 100, scrollY: 100 });
      useStore.getState().setAppState({ zoom: 1, scrollX: 0, scrollY: 0 });
      expect(useStore.getState().appState.zoom).toBe(1);
      expect(useStore.getState().appState.scrollX).toBe(0);
    });
  });

  describe('Arrow key nudging via store', () => {
    it('moves element with arrow keys (simulated)', () => {
      const el = makeRect();
      useStore.getState().addElement(el);
      useStore.getState().setSelectedElementIds(['rect-1']);
      // Simulate nudge
      useStore.getState().updateElement('rect-1', { x: el.x + 1 });
      expect(useStore.getState().elements[0].x).toBe(11);
    });
  });
});
