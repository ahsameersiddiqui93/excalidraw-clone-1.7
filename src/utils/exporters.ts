import rough from 'roughjs';
import type { ExcalidrawElement, AppState, ExcalidrawData } from '../types';
import { renderElement } from './renderer';

export function exportToJSON(
  elements: ExcalidrawElement[],
  appState: AppState
): string {
  const data: ExcalidrawData = {
    type: 'excalidraw',
    version: 2,
    source: 'excalidraw-clone',
    elements: elements.filter((el) => !el.isDeleted),
    appState: {
      viewBackgroundColor: appState.viewBackgroundColor,
      scrollX: appState.scrollX,
      scrollY: appState.scrollY,
      zoom: appState.zoom,
    },
  };
  return JSON.stringify(data, null, 2);
}

export function downloadJSON(
  elements: ExcalidrawElement[],
  appState: AppState,
  filename = 'excalidraw-export.excalidraw'
): void {
  const json = exportToJSON(elements, appState);
  const blob = new Blob([json], { type: 'application/json' });
  downloadBlob(blob, filename);
}

export function importFromJSON(json: string): ExcalidrawData | null {
  try {
    const data = JSON.parse(json);
    if (data.type !== 'excalidraw') return null;
    return data as ExcalidrawData;
  } catch {
    return null;
  }
}

export async function exportToPNG(
  elements: ExcalidrawElement[],
  appState: AppState,
  filename = 'excalidraw-export.png'
): Promise<void> {
  const visibleElements = elements.filter((el) => !el.isDeleted);
  if (visibleElements.length === 0) return;

  const padding = 20;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  visibleElements.forEach((el) => {
    minX = Math.min(minX, el.x);
    minY = Math.min(minY, el.y);
    maxX = Math.max(maxX, el.x + el.width);
    maxY = Math.max(maxY, el.y + el.height);
  });

  const width = maxX - minX + padding * 2;
  const height = maxY - minY + padding * 2;

  const canvas = document.createElement('canvas');
  canvas.width = width * 2; // 2x for retina
  canvas.height = height * 2;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2, 2);

  // Background
  ctx.fillStyle = appState.viewBackgroundColor;
  ctx.fillRect(0, 0, width, height);

  // Translate to fit elements
  ctx.translate(-minX + padding, -minY + padding);

  const rc = rough.canvas(canvas);
  visibleElements.forEach((el) => renderElement(ctx, el, rc));

  canvas.toBlob((blob) => {
    if (blob) downloadBlob(blob, filename);
  }, 'image/png');
}

export function exportToSVG(
  elements: ExcalidrawElement[],
  appState: AppState,
  filename = 'excalidraw-export.svg'
): void {
  const visibleElements = elements.filter((el) => !el.isDeleted);
  if (visibleElements.length === 0) return;

  const padding = 20;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  visibleElements.forEach((el) => {
    minX = Math.min(minX, el.x);
    minY = Math.min(minY, el.y);
    maxX = Math.max(maxX, el.x + el.width);
    maxY = Math.max(maxY, el.y + el.height);
  });

  const width = maxX - minX + padding * 2;
  const height = maxY - minY + padding * 2;

  // Use a canvas to render then convert (SVG export via canvas)
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = appState.viewBackgroundColor;
  ctx.fillRect(0, 0, width, height);
  ctx.translate(-minX + padding, -minY + padding);

  const rc = rough.canvas(canvas);
  visibleElements.forEach((el) => renderElement(ctx, el, rc));

  // Build a simple SVG with embedded image
  const dataURL = canvas.toDataURL('image/png');
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
  width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" fill="${appState.viewBackgroundColor}"/>
  <image href="${dataURL}" width="${width}" height="${height}"/>
</svg>`;

  const blob = new Blob([svg], { type: 'image/svg+xml' });
  downloadBlob(blob, filename);
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
