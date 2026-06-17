import { describe, it, expect } from 'vitest';
import {
  createElement,
  getBoundingBox,
  isPointInElement,
  getElementsInRect,
  duplicateElement,
} from '../utils/elements';
import type { ExcalidrawElement, AppState } from '../types';

const defaultAppState: Partial<AppState> = {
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
};

describe('createElement', () => {
  it('creates a rectangle element', () => {
    const el = createElement('rectangle', 10, 20, defaultAppState);
    expect(el.type).toBe('rectangle');
    expect(el.x).toBe(10);
    expect(el.y).toBe(20);
    expect(el.id).toBeTruthy();
  });

  it('creates an ellipse element', () => {
    const el = createElement('ellipse', 0, 0, defaultAppState);
    expect(el.type).toBe('ellipse');
  });

  it('creates a diamond element', () => {
    const el = createElement('diamond', 0, 0, defaultAppState);
    expect(el.type).toBe('diamond');
  });

  it('creates a line element with initial points', () => {
    const el = createElement('line', 0, 0, defaultAppState);
    expect(el.type).toBe('line');
    if (el.type === 'line') {
      expect(el.points).toHaveLength(1);
    }
  });

  it('creates an arrow element with arrowhead', () => {
    const el = createElement('arrow', 0, 0, defaultAppState);
    expect(el.type).toBe('arrow');
    if (el.type === 'arrow') {
      expect(el.endArrowhead).toBe('arrow');
    }
  });

  it('creates a pencil element', () => {
    const el = createElement('pencil', 0, 0, defaultAppState);
    expect(el.type).toBe('pencil');
  });

  it('creates a text element with font properties', () => {
    const el = createElement('text', 0, 0, defaultAppState);
    expect(el.type).toBe('text');
    if (el.type === 'text') {
      expect(el.fontSize).toBe(20);
      expect(el.fontFamily).toBe('hand');
    }
  });

  it('uses appState properties', () => {
    const el = createElement('rectangle', 0, 0, {
      ...defaultAppState,
      strokeColor: '#ff0000',
      strokeWidth: 4,
    });
    expect(el.strokeColor).toBe('#ff0000');
    expect(el.strokeWidth).toBe(4);
  });
});

describe('getBoundingBox', () => {
  it('returns bounding box for rectangle', () => {
    const el: ExcalidrawElement = {
      id: '1', type: 'rectangle', x: 10, y: 20, width: 100, height: 80,
      angle: 0, strokeColor: '#000', backgroundColor: 'transparent',
      fillStyle: 'hachure', strokeWidth: 2, strokeStyle: 'solid',
      roughness: 1, opacity: 100, locked: false, groupIds: [],
      seed: 1, version: 1, isDeleted: false,
    };
    const bb = getBoundingBox(el);
    expect(bb).toEqual({ x: 10, y: 20, width: 100, height: 80 });
  });

  it('returns bounding box for line element', () => {
    const el: ExcalidrawElement = {
      id: '1', type: 'line', x: 0, y: 0, width: 0, height: 0,
      angle: 0, strokeColor: '#000', backgroundColor: 'transparent',
      fillStyle: 'hachure', strokeWidth: 2, strokeStyle: 'solid',
      roughness: 1, opacity: 100, locked: false, groupIds: [],
      seed: 1, version: 1, isDeleted: false,
      points: [{ x: 0, y: 0 }, { x: 100, y: 50 }],
    };
    const bb = getBoundingBox(el);
    expect(bb.width).toBe(100);
    expect(bb.height).toBe(50);
  });
});

describe('isPointInElement', () => {
  const rect: ExcalidrawElement = {
    id: '1', type: 'rectangle', x: 0, y: 0, width: 100, height: 100,
    angle: 0, strokeColor: '#000', backgroundColor: 'transparent',
    fillStyle: 'hachure', strokeWidth: 2, strokeStyle: 'solid',
    roughness: 1, opacity: 100, locked: false, groupIds: [],
    seed: 1, version: 1, isDeleted: false,
  };

  it('returns true for point inside rectangle', () => {
    expect(isPointInElement({ x: 50, y: 50 }, rect)).toBe(true);
  });

  it('returns false for point outside rectangle', () => {
    expect(isPointInElement({ x: 200, y: 200 }, rect)).toBe(false);
  });

  it('returns false for deleted element', () => {
    const deleted = { ...rect, isDeleted: true };
    expect(isPointInElement({ x: 50, y: 50 }, deleted)).toBe(false);
  });

  it('detects point on pencil stroke', () => {
    const pencil: ExcalidrawElement = {
      id: '2', type: 'pencil', x: 0, y: 0, width: 0, height: 0,
      angle: 0, strokeColor: '#000', backgroundColor: 'transparent',
      fillStyle: 'hachure', strokeWidth: 2, strokeStyle: 'solid',
      roughness: 1, opacity: 100, locked: false, groupIds: [],
      seed: 1, version: 1, isDeleted: false,
      points: [{ x: 0, y: 0 }, { x: 100, y: 0 }],
    };
    expect(isPointInElement({ x: 50, y: 0 }, pencil, 5)).toBe(true);
    expect(isPointInElement({ x: 50, y: 100 }, pencil, 5)).toBe(false);
  });
});

describe('getElementsInRect', () => {
  const elements: ExcalidrawElement[] = [
    {
      id: '1', type: 'rectangle', x: 10, y: 10, width: 50, height: 50,
      angle: 0, strokeColor: '#000', backgroundColor: 'transparent',
      fillStyle: 'hachure', strokeWidth: 2, strokeStyle: 'solid',
      roughness: 1, opacity: 100, locked: false, groupIds: [],
      seed: 1, version: 1, isDeleted: false,
    },
    {
      id: '2', type: 'rectangle', x: 200, y: 200, width: 50, height: 50,
      angle: 0, strokeColor: '#000', backgroundColor: 'transparent',
      fillStyle: 'hachure', strokeWidth: 2, strokeStyle: 'solid',
      roughness: 1, opacity: 100, locked: false, groupIds: [],
      seed: 2, version: 1, isDeleted: false,
    },
  ];

  it('returns elements within selection rect', () => {
    const result = getElementsInRect(elements, { x: 0, y: 0, width: 100, height: 100 });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });

  it('excludes deleted elements', () => {
    const withDeleted = [{ ...elements[0], isDeleted: true }, elements[1]];
    const result = getElementsInRect(withDeleted, { x: 0, y: 0, width: 100, height: 100 });
    expect(result).toHaveLength(0);
  });
});

describe('duplicateElement', () => {
  it('creates a copy with new id and offset position', () => {
    const el: ExcalidrawElement = {
      id: 'original', type: 'rectangle', x: 10, y: 20, width: 100, height: 80,
      angle: 0, strokeColor: '#000', backgroundColor: 'transparent',
      fillStyle: 'hachure', strokeWidth: 2, strokeStyle: 'solid',
      roughness: 1, opacity: 100, locked: false, groupIds: ['group1'],
      seed: 1, version: 5, isDeleted: false,
    };
    const dup = duplicateElement(el);
    expect(dup.id).not.toBe('original');
    expect(dup.x).toBe(30);
    expect(dup.y).toBe(40);
    expect(dup.version).toBe(1);
    expect(dup.groupIds).toHaveLength(0);
  });
});
