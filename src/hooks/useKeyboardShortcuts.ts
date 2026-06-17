import { useEffect } from 'react';
import { useStore } from '../store';
import { downloadJSON, exportToPNG, exportToSVG } from '../utils/exporters';

export function useKeyboardShortcuts() {
  const store = useStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      // Don't intercept when typing in inputs/textareas
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      const { appState, elements } = store;
      const selectedIds = [...appState.selectedElementIds];
      const ctrl = e.ctrlKey || e.metaKey;

      // Tool shortcuts
      if (!ctrl && !e.shiftKey && !e.altKey) {
        switch (e.key.toLowerCase()) {
          case 'v':
          case '1':
            store.setTool('select');
            return;
          case 'r':
          case '2':
            store.setTool('rectangle');
            return;
          case 'o':
          case '3':
            store.setTool('ellipse');
            return;
          case 'd':
          case '4':
            store.setTool('diamond');
            return;
          case 'a':
          case '5':
            store.setTool('arrow');
            return;
          case 'l':
          case '6':
            store.setTool('line');
            return;
          case 'p':
          case '7':
            store.setTool('pencil');
            return;
          case 't':
          case '8':
            store.setTool('text');
            return;
          case 'h':
            store.setTool('pan');
            return;
          case 'escape':
            store.clearSelection();
            store.setTool('select');
            store.setAppState({ editingElementId: null });
            return;
          case 'delete':
          case 'backspace':
            if (selectedIds.length > 0) {
              store.deleteElements(selectedIds);
              store.pushHistory();
            }
            return;
          case 'g':
            if (selectedIds.length > 1) {
              store.groupElements(selectedIds);
              store.pushHistory();
            }
            return;
        }
      }

      // Ctrl shortcuts
      if (ctrl) {
        switch (e.key.toLowerCase()) {
          case 'z':
            e.preventDefault();
            if (e.shiftKey) {
              store.redo();
            } else {
              store.undo();
            }
            return;
          case 'y':
            e.preventDefault();
            store.redo();
            return;
          case 'c':
            e.preventDefault();
            if (selectedIds.length > 0) store.copyElements(selectedIds);
            return;
          case 'v':
            e.preventDefault();
            store.pasteElements();
            store.pushHistory();
            return;
          case 'x':
            e.preventDefault();
            if (selectedIds.length > 0) {
              store.copyElements(selectedIds);
              store.deleteElements(selectedIds);
              store.pushHistory();
            }
            return;
          case 'd':
            e.preventDefault();
            if (selectedIds.length > 0) {
              store.duplicateElements(selectedIds);
              store.pushHistory();
            }
            return;
          case 'a':
            e.preventDefault();
            store.setSelectedElementIds(
              elements.filter((el) => !el.isDeleted).map((el) => el.id)
            );
            return;
          case 'g':
            e.preventDefault();
            if (e.shiftKey) {
              store.ungroupElements(selectedIds);
            } else {
              if (selectedIds.length > 1) store.groupElements(selectedIds);
            }
            store.pushHistory();
            return;
          case 's':
            e.preventDefault();
            downloadJSON(elements, appState);
            return;
          case 'e':
            e.preventDefault();
            exportToPNG(elements, appState);
            return;
          case 'shift+e':
            e.preventDefault();
            exportToSVG(elements, appState);
            return;
          case '[':
            e.preventDefault();
            if (selectedIds.length > 0) {
              store.sendBackward(selectedIds);
              store.pushHistory();
            }
            return;
          case ']':
            e.preventDefault();
            if (selectedIds.length > 0) {
              store.bringForward(selectedIds);
              store.pushHistory();
            }
            return;
        }
      }

      // Ctrl+Shift shortcuts
      if (ctrl && e.shiftKey) {
        switch (e.key.toLowerCase()) {
          case '[':
            e.preventDefault();
            if (selectedIds.length > 0) {
              store.sendToBack(selectedIds);
              store.pushHistory();
            }
            return;
          case ']':
            e.preventDefault();
            if (selectedIds.length > 0) {
              store.bringToFront(selectedIds);
              store.pushHistory();
            }
            return;
        }
      }

      // Arrow key nudging
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(e.key.toLowerCase())) {
        if (selectedIds.length > 0) {
          e.preventDefault();
          const step = e.shiftKey ? 10 : 1;
          const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
          const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
          selectedIds.forEach((id) => {
            const el = elements.find((el) => el.id === id);
            if (el && !el.locked) {
              store.updateElement(id, { x: el.x + dx, y: el.y + dy });
            }
          });
          store.pushHistory();
        }
      }

      // Zoom shortcuts
      if (ctrl) {
        if (e.key === '=' || e.key === '+') {
          e.preventDefault();
          const newZoom = Math.min(20, appState.zoom * 1.1);
          store.setAppState({ zoom: newZoom });
        } else if (e.key === '-') {
          e.preventDefault();
          const newZoom = Math.max(0.1, appState.zoom / 1.1);
          store.setAppState({ zoom: newZoom });
        } else if (e.key === '0') {
          e.preventDefault();
          store.setAppState({ zoom: 1, scrollX: 0, scrollY: 0 });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [store]);
}
