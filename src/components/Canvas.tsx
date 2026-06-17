import { useRef, useEffect, useState } from 'react';
import { useCanvas } from '../hooks/useCanvas';
import { useStore } from '../store';
import type { TextElement } from '../types';

export function Canvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { handleMouseDown, handleMouseMove, handleMouseUp, handleDoubleClick } = useCanvas(canvasRef);
  const { appState, elements, updateElement, setAppState, pushHistory } = useStore();
  const [textInput, setTextInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const editingElement = appState.editingElementId
    ? (elements.find((el) => el.id === appState.editingElementId) as TextElement | undefined)
    : null;

  // Focus textarea when editing starts
  useEffect(() => {
    if (editingElement && textareaRef.current) {
      setTextInput(editingElement.text);
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [editingElement?.id]);

  const finishTextEdit = () => {
    if (!editingElement) return;
    if (textInput.trim() === '') {
      // Delete empty text elements
      updateElement(editingElement.id, { isDeleted: true });
    } else {
      // Measure text to set width/height
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const fontFamily = editingElement.fontFamily === 'hand'
        ? 'Virgil, "Comic Sans MS", cursive'
        : editingElement.fontFamily === 'code'
        ? '"Cascadia Code", monospace'
        : 'Helvetica, Arial, sans-serif';
      ctx.font = `${editingElement.fontSize}px ${fontFamily}`;
      const lines = textInput.split('\n');
      const maxWidth = Math.max(...lines.map((l) => ctx.measureText(l).width));
      const height = lines.length * editingElement.fontSize * 1.2;
      updateElement(editingElement.id, {
        text: textInput,
        width: maxWidth || 100,
        height: height || editingElement.fontSize * 1.2,
      });
    }
    setAppState({ editingElementId: null, tool: 'select' });
    pushHistory();
  };

  const handleTextKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      finishTextEdit();
    }
    // Allow Enter for newlines (don't intercept)
  };

  // Compute textarea position in screen space
  const getTextareaStyle = (): React.CSSProperties => {
    if (!editingElement) return { display: 'none' };
    const { scrollX, scrollY, zoom } = appState;
    const screenX = editingElement.x * zoom + scrollX;
    const screenY = editingElement.y * zoom + scrollY;
    const fontFamily = editingElement.fontFamily === 'hand'
      ? 'Virgil, "Comic Sans MS", cursive'
      : editingElement.fontFamily === 'code'
      ? '"Cascadia Code", monospace'
      : 'Helvetica, Arial, sans-serif';

    return {
      position: 'fixed',
      left: screenX,
      top: screenY,
      minWidth: 100,
      minHeight: editingElement.fontSize * 1.2,
      fontSize: editingElement.fontSize * zoom,
      fontFamily,
      color: editingElement.strokeColor,
      background: 'transparent',
      border: '1px dashed #6965db',
      outline: 'none',
      resize: 'none',
      padding: 0,
      margin: 0,
      lineHeight: 1.2,
      overflow: 'hidden',
      whiteSpace: 'pre',
      zIndex: 100,
      textAlign: editingElement.textAlign,
    };
  };

  const getCursor = () => {
    const { tool } = appState;
    if (tool === 'pan') return 'grab';
    if (tool === 'select') return 'default';
    if (tool === 'text') return 'text';
    return 'crosshair';
  };

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          cursor: getCursor(),
          touchAction: 'none',
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onDoubleClick={handleDoubleClick}
        onContextMenu={(e) => e.preventDefault()}
      />
      {editingElement && (
        <textarea
          ref={textareaRef}
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          onKeyDown={handleTextKeyDown}
          onBlur={finishTextEdit}
          style={getTextareaStyle()}
          autoFocus
        />
      )}
    </div>
  );
}
