import { useStore } from '../store';
import type { ToolType } from '../types';

interface ToolButton {
  tool: ToolType;
  label: string;
  icon: string;
  shortcut: string;
}

const TOOLS: ToolButton[] = [
  { tool: 'select', label: 'Select', icon: '↖', shortcut: 'V' },
  { tool: 'rectangle', label: 'Rectangle', icon: '▭', shortcut: 'R' },
  { tool: 'ellipse', label: 'Ellipse', icon: '○', shortcut: 'O' },
  { tool: 'diamond', label: 'Diamond', icon: '◇', shortcut: 'D' },
  { tool: 'arrow', label: 'Arrow', icon: '→', shortcut: 'A' },
  { tool: 'line', label: 'Line', icon: '╱', shortcut: 'L' },
  { tool: 'pencil', label: 'Pencil', icon: '✏', shortcut: 'P' },
  { tool: 'text', label: 'Text', icon: 'T', shortcut: 'T' },
  { tool: 'pan', label: 'Hand', icon: '✋', shortcut: 'H' },
];

export function Toolbar() {
  const { appState, setTool } = useStore();
  const { tool } = appState;

  return (
    <div
      style={{
        position: 'fixed',
        top: '50%',
        left: 12,
        transform: 'translateY(-50%)',
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        background: '#ffffff',
        borderRadius: 8,
        padding: '6px 4px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
        zIndex: 50,
        userSelect: 'none',
      }}
    >
      {TOOLS.map((t) => (
        <button
          key={t.tool}
          title={`${t.label} (${t.shortcut})`}
          onClick={() => setTool(t.tool)}
          style={{
            width: 36,
            height: 36,
            border: 'none',
            borderRadius: 6,
            background: tool === t.tool ? '#e8e6ff' : 'transparent',
            color: tool === t.tool ? '#6965db' : '#1e1e1e',
            cursor: 'pointer',
            fontSize: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background 0.1s',
            outline: tool === t.tool ? '2px solid #6965db' : 'none',
          }}
        >
          {t.icon}
        </button>
      ))}
    </div>
  );
}
