import { useEffect } from 'react';
import { Canvas } from './components/Canvas';
import { Toolbar } from './components/Toolbar';
import { PropertiesPanel } from './components/PropertiesPanel';
import { MenuBar } from './components/MenuBar';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { loadPersistedState, persistState, useStore } from './store';

function App() {
  useKeyboardShortcuts();

  // Load persisted state on mount
  useEffect(() => {
    loadPersistedState();
  }, []);

  // Persist state on changes
  useEffect(() => {
    return useStore.subscribe(() => {
      persistState();
    });
  }, []);

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        background: '#f8f9fa',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <MenuBar />
      <div style={{ paddingTop: 48 }}>
        <Canvas />
      </div>
      <Toolbar />
      <PropertiesPanel />
    </div>
  );
}

export default App;
