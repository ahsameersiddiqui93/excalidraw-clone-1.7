import rough from 'roughjs';
import type { ExcalidrawElement, Point, AppState } from '../types';

const FONT_FAMILIES: Record<string, string> = {
  hand: 'Virgil, "Comic Sans MS", cursive',
  normal: 'Helvetica, Arial, sans-serif',
  code: '"Cascadia Code", "Fira Code", monospace',
};

function getRoughOptions(element: ExcalidrawElement) {
  return {
    seed: element.seed,
    roughness: element.roughness,
    stroke: element.strokeColor,
    strokeWidth: element.strokeWidth,
    fill:
      element.backgroundColor === 'transparent' || element.fillStyle === 'none'
        ? undefined
        : element.backgroundColor,
    fillStyle: element.fillStyle === 'none' ? 'solid' : element.fillStyle,
    strokeLineDash:
      element.strokeStyle === 'dashed'
        ? [8, 4]
        : element.strokeStyle === 'dotted'
        ? [2, 4]
        : undefined,
  };
}

export function renderElement(
  ctx: CanvasRenderingContext2D,
  element: ExcalidrawElement,
  rc: ReturnType<typeof rough.canvas>
): void {
  if (element.isDeleted) return;

  ctx.save();
  ctx.globalAlpha = element.opacity / 100;

  // Apply rotation for non-line elements
  if (
    element.type !== 'line' &&
    element.type !== 'arrow' &&
    element.type !== 'pencil' &&
    element.angle !== 0
  ) {
    const cx = element.x + element.width / 2;
    const cy = element.y + element.height / 2;
    ctx.translate(cx, cy);
    ctx.rotate(element.angle);
    ctx.translate(-cx, -cy);
  }

  const opts = getRoughOptions(element);

  switch (element.type) {
    case 'rectangle':
      rc.rectangle(element.x, element.y, element.width, element.height, opts);
      break;

    case 'ellipse':
      rc.ellipse(
        element.x + element.width / 2,
        element.y + element.height / 2,
        element.width,
        element.height,
        opts
      );
      break;

    case 'diamond': {
      const cx = element.x + element.width / 2;
      const cy = element.y + element.height / 2;
      rc.polygon(
        [
          [cx, element.y],
          [element.x + element.width, cy],
          [cx, element.y + element.height],
          [element.x, cy],
        ],
        opts
      );
      break;
    }

    case 'line': {
      const points = element.points as Point[];
      if (points.length < 2) break;
      for (let i = 1; i < points.length; i++) {
        rc.line(
          element.x + points[i - 1].x,
          element.y + points[i - 1].y,
          element.x + points[i].x,
          element.y + points[i].y,
          opts
        );
      }
      break;
    }

    case 'arrow': {
      const points = element.points as Point[];
      if (points.length < 2) break;
      for (let i = 1; i < points.length; i++) {
        rc.line(
          element.x + points[i - 1].x,
          element.y + points[i - 1].y,
          element.x + points[i].x,
          element.y + points[i].y,
          opts
        );
      }
      // Draw arrowhead at end
      if (element.endArrowhead === 'arrow') {
        const last = points[points.length - 1];
        const prev = points[points.length - 2];
        drawArrowhead(
          ctx,
          { x: element.x + prev.x, y: element.y + prev.y },
          { x: element.x + last.x, y: element.y + last.y },
          element.strokeColor,
          element.strokeWidth
        );
      }
      break;
    }

    case 'pencil': {
      const points = element.points as Point[];
      if (points.length < 2) break;
      ctx.beginPath();
      ctx.strokeStyle = element.strokeColor;
      ctx.lineWidth = element.strokeWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (element.strokeStyle === 'dashed') ctx.setLineDash([8, 4]);
      else if (element.strokeStyle === 'dotted') ctx.setLineDash([2, 4]);
      else ctx.setLineDash([]);
      ctx.moveTo(element.x + points[0].x, element.y + points[0].y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(element.x + points[i].x, element.y + points[i].y);
      }
      ctx.stroke();
      break;
    }

    case 'text': {
      const fontFamily = FONT_FAMILIES[element.fontFamily] ?? FONT_FAMILIES.hand;
      ctx.font = `${element.fontSize}px ${fontFamily}`;
      ctx.fillStyle = element.strokeColor;
      ctx.textAlign = element.textAlign as CanvasTextAlign;
      ctx.textBaseline = 'top';
      const lines = element.text.split('\n');
      const lineHeight = element.fontSize * 1.2;
      let textX = element.x;
      if (element.textAlign === 'center') textX = element.x + element.width / 2;
      else if (element.textAlign === 'right') textX = element.x + element.width;
      lines.forEach((line, i) => {
        ctx.fillText(line, textX, element.y + i * lineHeight);
      });
      break;
    }
  }

  ctx.restore();
}

function drawArrowhead(
  ctx: CanvasRenderingContext2D,
  from: Point,
  to: Point,
  color: string,
  strokeWidth: number
) {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const size = Math.max(10, strokeWidth * 4);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(
    to.x - size * Math.cos(angle - Math.PI / 6),
    to.y - size * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    to.x - size * Math.cos(angle + Math.PI / 6),
    to.y - size * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function renderSelectionBox(
  ctx: CanvasRenderingContext2D,
  element: ExcalidrawElement
): void {
  const padding = 6;
  let x: number, y: number, width: number, height: number;

  if (
    element.type === 'line' ||
    element.type === 'arrow' ||
    element.type === 'pencil'
  ) {
    const points = element.points as Point[];
    if (points.length === 0) return;
    const xs = points.map((p) => p.x + element.x);
    const ys = points.map((p) => p.y + element.y);
    x = Math.min(...xs) - padding;
    y = Math.min(...ys) - padding;
    width = Math.max(...xs) - x + padding * 2 - padding;
    height = Math.max(...ys) - y + padding * 2 - padding;
  } else {
    x = element.x - padding;
    y = element.y - padding;
    width = element.width + padding * 2;
    height = element.height + padding * 2;
  }

  ctx.save();

  if (
    element.type !== 'line' &&
    element.type !== 'arrow' &&
    element.type !== 'pencil' &&
    element.angle !== 0
  ) {
    const cx = element.x + element.width / 2;
    const cy = element.y + element.height / 2;
    ctx.translate(cx, cy);
    ctx.rotate(element.angle);
    ctx.translate(-cx, -cy);
  }

  ctx.strokeStyle = '#6965db';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 3]);
  ctx.strokeRect(x, y, width, height);
  ctx.setLineDash([]);

  // Draw resize handles
  const handles = [
    [x, y],
    [x + width / 2, y],
    [x + width, y],
    [x + width, y + height / 2],
    [x + width, y + height],
    [x + width / 2, y + height],
    [x, y + height],
    [x, y + height / 2],
  ];

  handles.forEach(([hx, hy]) => {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#6965db';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.rect(hx - 4, hy - 4, 8, 8);
    ctx.fill();
    ctx.stroke();
  });

  // Rotation handle
  const rotX = x + width / 2;
  const rotY = y - 20;
  ctx.beginPath();
  ctx.moveTo(x + width / 2, y);
  ctx.lineTo(rotX, rotY);
  ctx.strokeStyle = '#6965db';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(rotX, rotY, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#6965db';
  ctx.stroke();

  ctx.restore();
}

export function renderSelectionRect(
  ctx: CanvasRenderingContext2D,
  rect: { x: number; y: number; width: number; height: number }
): void {
  ctx.save();
  ctx.strokeStyle = '#6965db';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 3]);
  ctx.fillStyle = 'rgba(105, 101, 219, 0.05)';
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  ctx.strokeRect(rect.x, rect.y, rect.width, rect.height);
  ctx.setLineDash([]);
  ctx.restore();
}

export function renderGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scrollX: number,
  scrollY: number,
  zoom: number
): void {
  const gridSize = 20 * zoom;
  const offsetX = ((scrollX * zoom) % gridSize + gridSize) % gridSize;
  const offsetY = ((scrollY * zoom) % gridSize + gridSize) % gridSize;

  ctx.save();
  ctx.strokeStyle = 'rgba(0,0,0,0.08)';
  ctx.lineWidth = 0.5;

  for (let x = offsetX; x < width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = offsetY; y < height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function canvasToWorld(
  canvasX: number,
  canvasY: number,
  appState: Pick<AppState, 'scrollX' | 'scrollY' | 'zoom'>
): Point {
  return {
    x: (canvasX - appState.scrollX) / appState.zoom,
    y: (canvasY - appState.scrollY) / appState.zoom,
  };
}

export function worldToCanvas(
  worldX: number,
  worldY: number,
  appState: Pick<AppState, 'scrollX' | 'scrollY' | 'zoom'>
): Point {
  return {
    x: worldX * appState.zoom + appState.scrollX,
    y: worldY * appState.zoom + appState.scrollY,
  };
}
