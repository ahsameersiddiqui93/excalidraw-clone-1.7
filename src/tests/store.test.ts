import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from '../store';
import type { ExcalidrawElement } from '../types';

function makeRect(overrides: Partial<ExcalidrawElement> = {}): ExcalidrawElement {
  const base = {
    id: 'test-rect-1',
    type: 'rectangle' as const,
    x: 10,
    y: 20,
    width: 100,
    height: 80,
    angle: 0,
    strokeColor: '#1e1e1e',
    backgroundColor: 'transparent',
    fillStyle: 'hachure' as const,
    strokeWidth: 2,
    strokeStyle: 'solid' as const,
    roughness: 1 as const,
    opacity: 100,
    locked: false,
    groupIds: [] as string[],
    seed: 12345,
    version: 1,
    isDeleted: false,
  };
  return { ...base, ...overrides } as ExcalidrawElement;
}

describe('Store', () => {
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

  describe('Element operations', () => {
    it('adds an element', () => {
      const el = makeRect();
      useStore.getState().addElement(el);
      expect(useStore.getState().elements).toHaveLength(1);
      expect(useStore.getState().elements[0].id).toBe('test-rect-1');
    });

    it('updates an element', () => {
      const el = makeRect();
      useStore.getState().addElement(el);
      useStore.getState().updateElement('test-rect-1', { x: 50 });
      expect(useStore.getState().elements[0].x).toBe(50);
    });

    it('soft-deletes an element', () => {
      const el = makeRect();
      useStore.getState().addElement(el);
      useStore.getState().deleteElements(['test-rect-1']);
      expect(useStore.getState().elements[0].isDeleted).toBe(true);
    });

    it('duplicates elements with new ids', () => {
      const el = makeRect();
      useStore.getState().addElement(el);
      useStore.getState().duplicateElements(['test-rect-1']);
      const els = useStore.getState().elements;
      expect(els).toHaveLength(2);
      expect(els[1].id).not.toBe('test-rect-1');
      expect(els[1].x).toBe(30); // offset by 20
    });

    it('brings element to front', () => {
      const el1 = makeRect({ id: 'el1' });
      const el2 = makeRect({ id: 'el2' });
      useStore.getState().addElement(el1);
      useStore.getState().addElement(el2);
      useStore.getState().bringToFront(['el1']);
      const els = useStore.getState().elements;
      expect(els[els.length - 1].id).toBe('el1');
    });

    it('sends element to back', () => {
      const el1 = makeRect({ id: 'el1' });
      const el2 = makeRect({ id: 'el2' });
      useStore.getState().addElement(el1);
      useStore.getState().addElement(el2);
      useStore.getState().sendToBack(['el2']);
      const els = useStore.getState().elements;
      expect(els[0].id).toBe('el2');
    });

    it('locks and unlocks elements', () => {
      const el = makeRect();
      useStore.getState().addElement(el);
      useStore.getState().lockElements(['test-rect-1']);
      expect(useStore.getState().elements[0].locked).toBe(true);
      useStore.getState().unlockElements(['test-rect-1']);
      expect(useStore.getState().elements[0].locked).toBe(false);
    });

    it('groups and ungroups elements', () => {
      const el1 = makeRect({ id: 'el1' });
      const el2 = makeRect({ id: 'el2' });
      useStore.getState().addElement(el1);
      useStore.getState().addElement(el2);
      useStore.getState().groupElements(['el1', 'el2']);
      const els = useStore.getState().elements;
      expect(els[0].groupIds).toHaveLength(1);
      expect(els[1].groupIds[0]).toBe(els[0].groupIds[0]);
      useStore.getState().ungroupElements(['el1', 'el2']);
      expect(useStore.getState().elements[0].groupIds).toHaveLength(0);
    });
  });

  describe('Selection', () => {
    it('sets selected element ids', () => {
      useStore.getState().setSelectedElementIds(['id1', 'id2']);
      expect(useStore.getState().appState.selectedElementIds.has('id1')).toBe(true);
      expect(useStore.getState().appState.selectedElementIds.has('id2')).toBe(true);
    });

    it('clears selection', () => {
      useStore.getState().setSelectedElementIds(['id1']);
      useStore.getState().clearSelection();
      expect(useStore.getState().appState.selectedElementIds.size).toBe(0);
    });

    it('adds to selection', () => {
      useStore.getState().setSelectedElementIds(['id1']);
      useStore.getState().addToSelection('id2');
      expect(useStore.getState().appState.selectedElementIds.size).toBe(2);
    });
  });

  describe('Tool selection', () => {
    it('sets tool and clears selection', () => {
      useStore.getState().setSelectedElementIds(['id1']);
      useStore.getState().setTool('rectangle');
      expect(useStore.getState().appState.tool).toBe('rectangle');
      expect(useStore.getState().appState.selectedElementIds.size).toBe(0);
    });
  });

  describe('History (undo/redo)', () => {
    it('pushes history and undoes', () => {
      const el = makeRect();
      useStore.getState().addElement(el);
      useStore.getState().pushHistory();
      useStore.getState().updateElement('test-rect-1', { x: 999 });
      useStore.getState().pushHistory();
      useStore.getState().undo();
      // After undo, should be at previous history state
      expect(useStore.getState().historyIndex).toBe(1);
    });

    it('redoes after undo', () => {
      const el = makeRect();
      useStore.getState().addElement(el);
      useStore.getState().pushHistory();
      useStore.getState().undo();
      useStore.getState().redo();
      expect(useStore.getState().historyIndex).toBe(1);
    });

    it('does not undo past beginning', () => {
      useStore.getState().undo();
      expect(useStore.getState().historyIndex).toBe(0);
    });
  });

  describe('Clipboard', () => {
    it('copies and pastes elements', () => {
      const el = makeRect();
      useStore.getState().addElement(el);
      useStore.getState().copyElements(['test-rect-1']);
      useStore.getState().pasteElements();
      const els = useStore.getState().elements;
      expect(els).toHaveLength(2);
      expect(els[1].id).not.toBe('test-rect-1');
    });

    it('does not paste when clipboard is empty', () => {
      useStore.getState().pasteElements();
      expect(useStore.getState().elements).toHaveLength(0);
    });
  });

  describe('Import/Export', () => {
    it('loads from JSON', () => {
      const el = makeRect();
      useStore.getState().loadFromJSON({ elements: [el] });
      expect(useStore.getState().elements).toHaveLength(1);
      expect(useStore.getState().elements[0].id).toBe('test-rect-1');
    });

    it('clears canvas', () => {
      const el = makeRect();
      useStore.getState().addElement(el);
      useStore.getState().clearCanvas();
      expect(useStore.getState().elements).toHaveLength(0);
    });
  });
});
