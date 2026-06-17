import '@testing-library/jest-dom';

// Mock canvas API
class MockCanvasRenderingContext2D {
  canvas = { width: 800, height: 600 };
  fillStyle = '';
  strokeStyle = '';
  lineWidth = 1;
  globalAlpha = 1;
  font = '';
  textAlign = 'left';
  textBaseline = 'alphabetic';
  lineCap = 'butt';
  lineJoin = 'miter';

  clearRect = vi.fn();
  fillRect = vi.fn();
  strokeRect = vi.fn();
  beginPath = vi.fn();
  moveTo = vi.fn();
  lineTo = vi.fn();
  arc = vi.fn();
  rect = vi.fn();
  fill = vi.fn();
  stroke = vi.fn();
  closePath = vi.fn();
  save = vi.fn();
  restore = vi.fn();
  translate = vi.fn();
  rotate = vi.fn();
  scale = vi.fn();
  setLineDash = vi.fn();
  getLineDash = vi.fn(() => []);
  fillText = vi.fn();
  strokeText = vi.fn();
  measureText = vi.fn((text: string) => ({ width: text.length * 8 }));
  drawImage = vi.fn();
  toDataURL = vi.fn(() => 'data:image/png;base64,');
}

// Mock HTMLCanvasElement
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: (type: string) => {
    if (type === '2d') return new MockCanvasRenderingContext2D();
    return null;
  },
});

Object.defineProperty(HTMLCanvasElement.prototype, 'toBlob', {
  value: (callback: (blob: Blob | null) => void) => {
    callback(new Blob([''], { type: 'image/png' }));
  },
});

Object.defineProperty(HTMLCanvasElement.prototype, 'toDataURL', {
  value: () => 'data:image/png;base64,',
});

// Mock crypto.getRandomValues
Object.defineProperty(globalThis, 'crypto', {
  value: {
    getRandomValues: (arr: Uint8Array) => {
      for (let i = 0; i < arr.length; i++) {
        arr[i] = Math.floor(Math.random() * 256);
      }
      return arr;
    },
  },
});

// Mock URL.createObjectURL
Object.defineProperty(URL, 'createObjectURL', {
  value: vi.fn(() => 'blob:mock-url'),
});

Object.defineProperty(URL, 'revokeObjectURL', {
  value: vi.fn(),
});

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });
