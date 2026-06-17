import { useRef } from 'react';
import { useStore } from '../store';
import { downloadJSON, exportToPNG, exportToSVG, importFromJSON } from '../utils/exporters';

export function MenuBar() {
  const store = useStore();
  const { elements, appState } = store;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const zoom = Math.round(appState.zoom * 100);

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const data = importFromJSON(text);
      if (data) {
        store.loadFromJSON({ elements: data.elements, appState: data.appState });
      } else {
        alert('Invalid file format. Please use an .excalidraw JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const barStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    height: 48,
    background: '#ffffff',
    borderBottom: '1px solid #e9ecef',
    display: 'flex',
    alignItems: 'center',
    padding: '0 12px',
    gap: 8,
    zIndex: 60,
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
  };

  const menuBtnStyle: React.CSSProperties = {
    padding: '5px 10px',
    border: '1px solid #dee2e6',
    borderRadius: 6,
    background: 'white',
    cursor: 'pointer',
    fontSize: 13,
    color: '#1e1e1e',
    display: 'flex',
    alignItems: 'center',
    gap: 4,
  };

  return (
    <div style={barStyle}>
      {/* Logo */}
      <div style={{ fontWeight: 700, fontSize: 16, color: '#6965db', marginRight: 8, letterSpacing: '-0.5px' }}>
        ✏ Excalidraw
      </div>

      {/* File operations */}
      <button style={menuBtnStyle} onClick={() => store.clearCanvas()} title="New canvas">
        🗋 New
      </button>
      <button style={menuBtnStyle} onClick={() => fileInputRef.current?.click()} title="Open file">
        📂 Open
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".excalidraw,.json"
        style={{ display: 'none' }}
        onChange={handleImport}
      />
      <button style={menuBtnStyle} onClick={() => downloadJSON(elements, appState)} title="Save (Ctrl+S)">
        💾 Save
      </button>

      {/* Export */}
      <button style={menuBtnStyle} onClick={() => exportToPNG(elements, appState)} title="Export PNG (Ctrl+E)">
        🖼 PNG
      </button>
      <button style={menuBtnStyle} onClick={() => exportToSVG(elements, appState)} title="Export SVG">
        📐 SVG
      </button>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Undo/Redo */}
      <button
        style={menuBtnStyle}
        onClick={() => store.undo()}
        title="Undo (Ctrl+Z)"
      >
        ↩ Undo
      </button>
      <button
        style={menuBtnStyle}
        onClick={() => store.redo()}
        title="Redo (Ctrl+Y)"
      >
        ↪ Redo
      </button>

      {/* Zoom controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 8 }}>
        <button
          style={{ ...menuBtnStyle, padding: '5px 8px' }}
          onClick={() => store.setAppState({ zoom: Math.max(0.1, appState.zoom / 1.1) })}
          title="Zoom out (Ctrl+-)"
        >
          −
        </button>
        <button
          style={{ ...menuBtnStyle, minWidth: 52, justifyContent: 'center', fontSize: 12 }}
          onClick={() => store.setAppState({ zoom: 1, scrollX: 0, scrollY: 0 })}
          title="Reset zoom (Ctrl+0)"
        >
          {zoom}%
        </button>
        <button
          style={{ ...menuBtnStyle, padding: '5px 8px' }}
          onClick={() => store.setAppState({ zoom: Math.min(20, appState.zoom * 1.1) })}
          title="Zoom in (Ctrl++)"
        >
          +
        </button>
      </div>

      {/* Grid toggle */}
      <button
        style={{
          ...menuBtnStyle,
          background: appState.showGrid ? '#e8e6ff' : 'white',
          color: appState.showGrid ? '#6965db' : '#1e1e1e',
        }}
        onClick={() => store.setAppState({ showGrid: !appState.showGrid })}
        title="Toggle grid"
      >
        ⊞ Grid
      </button>
    </div>
  );
}
