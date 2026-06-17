import { describe, it, expect, beforeEach } from 'vitest';
import { exportToJSON, importFromJSON, downloadJSON } from '../utils/exporters';
import type { ExcalidrawElement, AppState } from '../types';

const defaultAppState: AppState = {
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
};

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

describe('exportToJSON', () => {
  it('exports elements to JSON string', () => {
    const elements = [makeRect()];
    const json = exportToJSON(elements, defaultAppState);
    const parsed = JSON.parse(json);
    expect(parsed.type).toBe('excalidraw');
    expect(parsed.version).toBe(2);
    expect(parsed.elements).toHaveLength(1);
    expect(parsed.elements[0].id).toBe('rect-1');
  });

  it('excludes deleted elements', () => {
    const elements = [makeRect(), { ...makeRect('rect-2'), isDeleted: true }];
    const json = exportToJSON(elements, defaultAppState);
    const parsed = JSON.parse(json);
    expect(parsed.elements).toHaveLength(1);
  });

  it('includes appState viewport info', () => {
    const json = exportToJSON([], { ...defaultAppState, zoom: 1.5, scrollX: 100 });
    const parsed = JSON.parse(json);
    expect(parsed.appState.zoom).toBe(1.5);
    expect(parsed.appState.scrollX).toBe(100);
  });
});

describe('importFromJSON', () => {
  it('parses valid excalidraw JSON', () => {
    const elements = [makeRect()];
    const json = exportToJSON(elements, defaultAppState);
    const result = importFromJSON(json);
    expect(result).not.toBeNull();
    expect(result!.type).toBe('excalidraw');
    expect(result!.elements).toHaveLength(1);
  });

  it('returns null for invalid JSON', () => {
    expect(importFromJSON('not json')).toBeNull();
  });

  it('returns null for wrong type', () => {
    const json = JSON.stringify({ type: 'other', elements: [] });
    expect(importFromJSON(json)).toBeNull();
  });

  it('round-trips elements correctly', () => {
    const elements = [makeRect()];
    const json = exportToJSON(elements, defaultAppState);
    const result = importFromJSON(json);
    expect(result!.elements[0]).toMatchObject({
      id: 'rect-1',
      type: 'rectangle',
      x: 10,
      y: 20,
    });
  });
});

describe('downloadJSON', () => {
  beforeEach(() => {
    // Reset mocks
    vi.clearAllMocks();
    // Mock document.createElement and body methods
    const mockAnchor = {
      href: '',
      download: '',
      click: vi.fn(),
    };
    vi.spyOn(document, 'createElement').mockReturnValue(mockAnchor as unknown as HTMLElement);
    vi.spyOn(document.body, 'appendChild').mockImplementation(() => mockAnchor as unknown as Node);
    vi.spyOn(document.body, 'removeChild').mockImplementation(() => mockAnchor as unknown as Node);
  });

  it('triggers download without throwing', () => {
    expect(() => downloadJSON([makeRect()], defaultAppState)).not.toThrow();
  });
});
