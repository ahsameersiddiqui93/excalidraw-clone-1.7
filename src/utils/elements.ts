import { nanoid } from '../utils/nanoid';
import type {
  ExcalidrawElement,
  BaseElement,
  ToolType,
  FillStyle,
  StrokeStyle,
  RoughnessLevel,
  FontFamily,
  TextAlign,
  Point,
  AppState,
} from '../types';

export function createBaseElement(
  type: ToolType,
  x: number,
  y: number,
  appState: Partial<AppState>
): BaseElement {
  return {
    id: nanoid(),
    type,
    x,
    y,
    width: 0,
    height: 0,
    angle: 0,
    strokeColor: appState.strokeColor ?? '#1e1e1e',
    backgroundColor: appState.backgroundColor ?? 'transparent',
    fillStyle: (appState.fillStyle as FillStyle) ?? 'hachure',
    strokeWidth: appState.strokeWidth ?? 2,
    strokeStyle: (appState.strokeStyle as StrokeStyle) ?? 'solid',
    roughness: (appState.roughness as RoughnessLevel) ?? 1,
    opacity: appState.opacity ?? 100,
    locked: false,
    groupIds: [],
    seed: Math.floor(Math.random() * 100000),
    version: 1,
    isDeleted: false,
  };
}

export function createElement(
  type: ToolType,
  x: number,
  y: number,
  appState: Partial<AppState>
): ExcalidrawElement {
  const base = createBaseElement(type, x, y, appState);

  switch (type) {
    case 'rectangle':
      return { ...base, type: 'rectangle' };
    case 'ellipse':
      return { ...base, type: 'ellipse' };
    case 'diamond':
      return { ...base, type: 'diamond' };
    case 'line':
      return { ...base, type: 'line', points: [{ x: 0, y: 0 }] };
    case 'arrow':
      return {
        ...base,
        type: 'arrow',
        points: [{ x: 0, y: 0 }],
        startArrowhead: 'none',
        endArrowhead: 'arrow',
      };
    case 'pencil':
      return { ...base, type: 'pencil', points: [{ x: 0, y: 0 }] };
    case 'text':
      return {
        ...base,
        type: 'text',
        text: '',
        fontSize: appState.fontSize ?? 20,
        fontFamily: (appState.fontFamily as FontFamily) ?? 'hand',
        textAlign: (appState.textAlign as TextAlign) ?? 'left',
      };
    default:
      return { ...base, type: 'rectangle' };
  }
}

export function updateElement(
  element: ExcalidrawElement,
  updates: Partial<ExcalidrawElement>
): ExcalidrawElement {
  return {
    ...element,
    ...updates,
    version: element.version + 1,
  } as ExcalidrawElement;
}

export function getBoundingBox(element: ExcalidrawElement): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  if (
    element.type === 'line' ||
    element.type === 'arrow' ||
    element.type === 'pencil'
  ) {
    const points = element.points as Point[];
    if (points.length === 0) return { x: element.x, y: element.y, width: 0, height: 0 };
    const xs = points.map((p) => p.x + element.x);
    const ys = points.map((p) => p.y + element.y);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    const maxX = Math.max(...xs);
    const maxY = Math.max(...ys);
    return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
  }
  return { x: element.x, y: element.y, width: element.width, height: element.height };
}

export function getElementCenter(element: ExcalidrawElement): Point {
  const bb = getBoundingBox(element);
  return { x: bb.x + bb.width / 2, y: bb.y + bb.height / 2 };
}

export function isPointInElement(
  point: Point,
  element: ExcalidrawElement,
  threshold = 5
): boolean {
  if (element.isDeleted) return false;

  if (element.type === 'pencil') {
    const points = element.points as Point[];
    for (let i = 1; i < points.length; i++) {
      const p1 = { x: points[i - 1].x + element.x, y: points[i - 1].y + element.y };
      const p2 = { x: points[i].x + element.x, y: points[i].y + element.y };
      if (distanceToSegment(point, p1, p2) < threshold) return true;
    }
    return false;
  }

  if (element.type === 'line' || element.type === 'arrow') {
    const points = element.points as Point[];
    for (let i = 1; i < points.length; i++) {
      const p1 = { x: points[i - 1].x + element.x, y: points[i - 1].y + element.y };
      const p2 = { x: points[i].x + element.x, y: points[i].y + element.y };
      if (distanceToSegment(point, p1, p2) < threshold) return true;
    }
    return false;
  }

  if (element.type === 'text') {
    const { x, y, width, height } = element;
    return (
      point.x >= x - threshold &&
      point.x <= x + width + threshold &&
      point.y >= y - threshold &&
      point.y <= y + height + threshold
    );
  }

  // For shapes with rotation
  const cx = element.x + element.width / 2;
  const cy = element.y + element.height / 2;
  const angle = -element.angle;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const dx = point.x - cx;
  const dy = point.y - cy;
  const rotatedX = cx + dx * cos - dy * sin;
  const rotatedY = cy + dx * sin + dy * cos;

  if (element.type === 'ellipse') {
    const rx = element.width / 2;
    const ry = element.height / 2;
    const nx = (rotatedX - element.x - rx) / (rx + threshold);
    const ny = (rotatedY - element.y - ry) / (ry + threshold);
    return nx * nx + ny * ny <= 1;
  }

  if (element.type === 'diamond') {
    const cx2 = element.x + element.width / 2;
    const cy2 = element.y + element.height / 2;
    const dx2 = Math.abs(rotatedX - cx2) / (element.width / 2 + threshold);
    const dy2 = Math.abs(rotatedY - cy2) / (element.height / 2 + threshold);
    return dx2 + dy2 <= 1;
  }

  // Rectangle
  return (
    rotatedX >= element.x - threshold &&
    rotatedX <= element.x + element.width + threshold &&
    rotatedY >= element.y - threshold &&
    rotatedY <= element.y + element.height + threshold
  );
}

function distanceToSegment(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

export function getElementsInRect(
  elements: ExcalidrawElement[],
  rect: { x: number; y: number; width: number; height: number }
): ExcalidrawElement[] {
  return elements.filter((el) => {
    if (el.isDeleted) return false;
    const bb = getBoundingBox(el);
    return (
      bb.x >= rect.x &&
      bb.y >= rect.y &&
      bb.x + bb.width <= rect.x + rect.width &&
      bb.y + bb.height <= rect.y + rect.height
    );
  });
}

export function duplicateElement(element: ExcalidrawElement): ExcalidrawElement {
  return {
    ...element,
    id: nanoid(),
    x: element.x + 20,
    y: element.y + 20,
    seed: Math.floor(Math.random() * 100000),
    version: 1,
    groupIds: [],
  } as ExcalidrawElement;
}

export function getResizeHandles(element: ExcalidrawElement) {
  const { x, y, width, height } = getBoundingBox(element);
  const cx = x + width / 2;
  const cy = y + height / 2;
  return {
    nw: { x, y },
    n: { x: cx, y },
    ne: { x: x + width, y },
    e: { x: x + width, y: cy },
    se: { x: x + width, y: y + height },
    s: { x: cx, y: y + height },
    sw: { x, y: y + height },
    w: { x, y: cy },
    rotation: { x: cx, y: y - 20 },
  };
}
