import { create } from 'zustand';
import type {
  ExcalidrawElement,
  AppState,
  HistoryEntry,
} from '../types';
import { duplicateElement } from '../utils/elements';
import { nanoid } from '../utils/nanoid';

const MAX_HISTORY = 100;

interface Store {
  elements: ExcalidrawElement[];
  appState: AppState;
  history: HistoryEntry[];
  historyIndex: number;
  clipboard: ExcalidrawElement[];

  // Element actions
  setElements: (elements: ExcalidrawElement[]) => void;
  addElement: (element: ExcalidrawElement) => void;
  updateElement: (id: string, updates: Partial<ExcalidrawElement>) => void;
  deleteElements: (ids: string[]) => void;
  duplicateElements: (ids: string[]) => void;
  bringForward: (ids: string[]) => void;
  sendBackward: (ids: string[]) => void;
  bringToFront: (ids: string[]) => void;
  sendToBack: (ids: string[]) => void;
  lockElements: (ids: string[]) => void;
  unlockElements: (ids: string[]) => void;
  groupElements: (ids: string[]) => void;
  ungroupElements: (ids: string[]) => void;

  // App state actions
  setAppState: (updates: Partial<AppState>) => void;
  setTool: (tool: AppState['tool']) => void;
  setSelectedElementIds: (ids: string[]) => void;
  addToSelection: (id: string) => void;
  clearSelection: () => void;

  // History
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;

  // Clipboard
  copyElements: (ids: string[]) => void;
  pasteElements: () => void;

  // Import/Export
  loadFromJSON: (data: { elements: ExcalidrawElement[]; appState?: Partial<AppState> }) => void;
  clearCanvas: () => void;
}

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

export const useStore = create<Store>((set, get) => ({
  elements: [],
  appState: defaultAppState,
  history: [{ elements: [], appState: {} }],
  historyIndex: 0,
  clipboard: [],

  setElements: (elements) => set({ elements }),

  addElement: (element) => {
    set((state) => ({ elements: [...state.elements, element] }));
  },

  updateElement: (id, updates) => {
    set((state) => ({
      elements: state.elements.map((el) =>
        el.id === id
          ? ({ ...el, ...updates, version: el.version + 1 } as ExcalidrawElement)
          : el
      ),
    }));
  },

  deleteElements: (ids) => {
    const idSet = new Set(ids);
    set((state) => ({
      elements: state.elements.map((el) =>
        idSet.has(el.id) ? { ...el, isDeleted: true } : el
      ),
      appState: {
        ...state.appState,
        selectedElementIds: new Set(
          [...state.appState.selectedElementIds].filter((id) => !idSet.has(id))
        ),
      },
    }));
  },

  duplicateElements: (ids) => {
    const { elements } = get();
    const idSet = new Set(ids);
    const toDuplicate = elements.filter((el) => idSet.has(el.id) && !el.isDeleted);
    const duplicated = toDuplicate.map(duplicateElement);
    set((state) => ({
      elements: [...state.elements, ...duplicated],
      appState: {
        ...state.appState,
        selectedElementIds: new Set(duplicated.map((el) => el.id)),
      },
    }));
  },

  bringForward: (ids) => {
    const idSet = new Set(ids);
    set((state) => {
      const els = [...state.elements];
      for (let i = els.length - 2; i >= 0; i--) {
        if (idSet.has(els[i].id) && !idSet.has(els[i + 1].id)) {
          [els[i], els[i + 1]] = [els[i + 1], els[i]];
        }
      }
      return { elements: els };
    });
  },

  sendBackward: (ids) => {
    const idSet = new Set(ids);
    set((state) => {
      const els = [...state.elements];
      for (let i = 1; i < els.length; i++) {
        if (idSet.has(els[i].id) && !idSet.has(els[i - 1].id)) {
          [els[i], els[i - 1]] = [els[i - 1], els[i]];
        }
      }
      return { elements: els };
    });
  },

  bringToFront: (ids) => {
    const idSet = new Set(ids);
    set((state) => {
      const rest = state.elements.filter((el) => !idSet.has(el.id));
      const selected = state.elements.filter((el) => idSet.has(el.id));
      return { elements: [...rest, ...selected] };
    });
  },

  sendToBack: (ids) => {
    const idSet = new Set(ids);
    set((state) => {
      const rest = state.elements.filter((el) => !idSet.has(el.id));
      const selected = state.elements.filter((el) => idSet.has(el.id));
      return { elements: [...selected, ...rest] };
    });
  },

  lockElements: (ids) => {
    const idSet = new Set(ids);
    set((state) => ({
      elements: state.elements.map((el) =>
        idSet.has(el.id) ? { ...el, locked: true } : el
      ),
    }));
  },

  unlockElements: (ids) => {
    const idSet = new Set(ids);
    set((state) => ({
      elements: state.elements.map((el) =>
        idSet.has(el.id) ? { ...el, locked: false } : el
      ),
    }));
  },

  groupElements: (ids) => {
    const groupId = nanoid();
    const idSet = new Set(ids);
    set((state) => ({
      elements: state.elements.map((el) =>
        idSet.has(el.id)
          ? { ...el, groupIds: [...el.groupIds.filter((g) => g !== groupId), groupId] }
          : el
      ),
    }));
  },

  ungroupElements: (ids) => {
    const idSet = new Set(ids);
    set((state) => {
      // Find all group IDs of selected elements
      const groupIds = new Set<string>();
      state.elements.forEach((el) => {
        if (idSet.has(el.id)) {
          el.groupIds.forEach((g) => groupIds.add(g));
        }
      });
      return {
        elements: state.elements.map((el) => ({
          ...el,
          groupIds: el.groupIds.filter((g) => !groupIds.has(g)),
        })),
      };
    });
  },

  setAppState: (updates) => {
    set((state) => ({
      appState: { ...state.appState, ...updates },
    }));
  },

  setTool: (tool) => {
    set((state) => ({
      appState: {
        ...state.appState,
        tool,
        selectedElementIds: new Set(),
        editingElementId: null,
      },
    }));
  },

  setSelectedElementIds: (ids) => {
    set((state) => ({
      appState: {
        ...state.appState,
        selectedElementIds: new Set(ids),
      },
    }));
  },

  addToSelection: (id) => {
    set((state) => {
      const newSet = new Set(state.appState.selectedElementIds);
      newSet.add(id);
      return {
        appState: { ...state.appState, selectedElementIds: newSet },
      };
    });
  },

  clearSelection: () => {
    set((state) => ({
      appState: {
        ...state.appState,
        selectedElementIds: new Set(),
        editingElementId: null,
      },
    }));
  },

  pushHistory: () => {
    const { elements, appState, history, historyIndex } = get();
    const entry: HistoryEntry = {
      elements: elements.map((el) => ({ ...el })),
      appState: {
        scrollX: appState.scrollX,
        scrollY: appState.scrollY,
        zoom: appState.zoom,
      },
    };
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(entry);
    if (newHistory.length > MAX_HISTORY) newHistory.shift();
    set({ history: newHistory, historyIndex: newHistory.length - 1 });
  },

  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex <= 0) return;
    const newIndex = historyIndex - 1;
    const entry = history[newIndex];
    set((state) => ({
      elements: entry.elements.map((el) => ({ ...el })),
      appState: {
        ...state.appState,
        ...entry.appState,
        selectedElementIds: new Set(),
      },
      historyIndex: newIndex,
    }));
  },

  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex >= history.length - 1) return;
    const newIndex = historyIndex + 1;
    const entry = history[newIndex];
    set((state) => ({
      elements: entry.elements.map((el) => ({ ...el })),
      appState: {
        ...state.appState,
        ...entry.appState,
        selectedElementIds: new Set(),
      },
      historyIndex: newIndex,
    }));
  },

  copyElements: (ids) => {
    const { elements } = get();
    const idSet = new Set(ids);
    const copied = elements.filter((el) => idSet.has(el.id) && !el.isDeleted);
    set({ clipboard: copied.map((el) => ({ ...el })) });
  },

  pasteElements: () => {
    const { clipboard } = get();
    if (clipboard.length === 0) return;
    const pasted = clipboard.map((el) => ({
      ...el,
      id: nanoid(),
      x: el.x + 20,
      y: el.y + 20,
      seed: Math.floor(Math.random() * 100000),
      version: 1,
      groupIds: [],
    })) as ExcalidrawElement[];
    set((state) => ({
      elements: [...state.elements, ...pasted],
      appState: {
        ...state.appState,
        selectedElementIds: new Set(pasted.map((el) => el.id)),
      },
    }));
  },

  loadFromJSON: ({ elements, appState }) => {
    set((state) => ({
      elements,
      appState: {
        ...state.appState,
        ...(appState ?? {}),
        selectedElementIds: new Set(),
      },
      history: [{ elements: elements.map((el) => ({ ...el })), appState: {} }],
      historyIndex: 0,
    }));
  },

  clearCanvas: () => {
    set((state) => ({
      elements: [],
      appState: {
        ...state.appState,
        selectedElementIds: new Set(),
        editingElementId: null,
      },
      history: [{ elements: [], appState: {} }],
      historyIndex: 0,
    }));
  },
}));

// Persist to localStorage
let saveTimeout: ReturnType<typeof setTimeout> | null = null;

export function persistState() {
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    const { elements, appState } = useStore.getState();
    try {
      const data = {
        elements,
        appState: {
          scrollX: appState.scrollX,
          scrollY: appState.scrollY,
          zoom: appState.zoom,
          viewBackgroundColor: appState.viewBackgroundColor,
        },
      };
      localStorage.setItem('excalidraw-clone-state', JSON.stringify(data));
    } catch {
      // ignore storage errors
    }
  }, 300);
}

export function loadPersistedState() {
  try {
    const raw = localStorage.getItem('excalidraw-clone-state');
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data.elements) {
      useStore.getState().loadFromJSON(data);
    }
  } catch {
    // ignore parse errors
  }
}
