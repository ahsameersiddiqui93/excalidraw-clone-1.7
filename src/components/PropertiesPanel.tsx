import { useStore } from '../store';
import type { ExcalidrawElement, FillStyle, StrokeStyle, RoughnessLevel, FontFamily, TextAlign } from '../types';

const STROKE_COLORS = [
  '#1e1e1e', '#e03131', '#2f9e44', '#1971c2', '#f08c00',
  '#ae3ec9', '#0c8599', '#e64980', '#ffffff',
];

const BACKGROUND_COLORS = [
  'transparent', '#ffc9c9', '#b2f2bb', '#a5d8ff', '#ffec99',
  '#e8d5fb', '#99e9f2', '#fcc2d7', '#f8f9fa',
];

function ColorSwatch({
  color,
  selected,
  onClick,
}: {
  color: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      title={color}
      style={{
        width: 20,
        height: 20,
        borderRadius: 4,
        border: selected ? '2px solid #6965db' : '1px solid rgba(0,0,0,0.2)',
        background: color === 'transparent'
          ? 'linear-gradient(45deg, #ccc 25%, transparent 25%, transparent 75%, #ccc 75%), linear-gradient(45deg, #ccc 25%, white 25%, white 75%, #ccc 75%)'
          : color,
        backgroundSize: color === 'transparent' ? '8px 8px' : undefined,
        backgroundPosition: color === 'transparent' ? '0 0, 4px 4px' : undefined,
        cursor: 'pointer',
        padding: 0,
        outline: 'none',
        flexShrink: 0,
      }}
    />
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: '#868e96', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {title}
      </div>
      {children}
    </div>
  );
}

export function PropertiesPanel() {
  const store = useStore();
  const { appState, elements, updateElement, pushHistory } = store;
  const selectedIds = [...appState.selectedElementIds];
  const selectedElements = elements.filter((el) => selectedIds.includes(el.id) && !el.isDeleted);

  const updateSelected = (updates: Partial<ExcalidrawElement>) => {
    selectedIds.forEach((id) => updateElement(id, updates));
    pushHistory();
  };

  // Get common value from selected elements
  const getCommon = <K extends keyof ExcalidrawElement>(key: K): ExcalidrawElement[K] | undefined => {
    if (selectedElements.length === 0) return undefined;
    const first = selectedElements[0][key];
    return selectedElements.every((el) => el[key] === first) ? first : undefined;
  };

  const strokeColor = getCommon('strokeColor') ?? appState.strokeColor;
  const backgroundColor = getCommon('backgroundColor') ?? appState.backgroundColor;
  const fillStyle = getCommon('fillStyle') ?? appState.fillStyle;
  const strokeWidth = getCommon('strokeWidth') ?? appState.strokeWidth;
  const strokeStyle = getCommon('strokeStyle') ?? appState.strokeStyle;
  const roughness = getCommon('roughness') ?? appState.roughness;
  const opacity = getCommon('opacity') ?? appState.opacity;

  const hasText = selectedElements.some((el) => el.type === 'text');
  const isLocked = selectedElements.some((el) => el.locked);

  const panelStyle: React.CSSProperties = {
    position: 'fixed',
    top: 60,
    right: 12,
    width: 200,
    background: '#ffffff',
    borderRadius: 8,
    padding: '12px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
    zIndex: 50,
    fontSize: 13,
    color: '#1e1e1e',
    maxHeight: 'calc(100vh - 80px)',
    overflowY: 'auto',
  };

  // Show global style panel when nothing selected
  if (selectedElements.length === 0) {
    return (
      <div style={panelStyle}>
        <Section title="Stroke">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {STROKE_COLORS.map((c) => (
              <ColorSwatch
                key={c}
                color={c}
                selected={appState.strokeColor === c}
                onClick={() => store.setAppState({ strokeColor: c })}
              />
            ))}
          </div>
        </Section>
        <Section title="Background">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {BACKGROUND_COLORS.map((c) => (
              <ColorSwatch
                key={c}
                color={c}
                selected={appState.backgroundColor === c}
                onClick={() => store.setAppState({ backgroundColor: c })}
              />
            ))}
          </div>
        </Section>
        <Section title="Fill">
          <div style={{ display: 'flex', gap: 4 }}>
            {(['none', 'hachure', 'cross-hatch', 'solid'] as FillStyle[]).map((fs) => (
              <button
                key={fs}
                onClick={() => store.setAppState({ fillStyle: fs })}
                style={{
                  flex: 1,
                  padding: '3px 0',
                  border: appState.fillStyle === fs ? '2px solid #6965db' : '1px solid #dee2e6',
                  borderRadius: 4,
                  background: appState.fillStyle === fs ? '#e8e6ff' : 'white',
                  cursor: 'pointer',
                  fontSize: 10,
                }}
              >
                {fs === 'none' ? '∅' : fs === 'hachure' ? '≡' : fs === 'cross-hatch' ? '⊞' : '■'}
              </button>
            ))}
          </div>
        </Section>
        <Section title="Stroke Width">
          <div style={{ display: 'flex', gap: 4 }}>
            {[1, 2, 4].map((w) => (
              <button
                key={w}
                onClick={() => store.setAppState({ strokeWidth: w })}
                style={{
                  flex: 1,
                  padding: '4px 0',
                  border: appState.strokeWidth === w ? '2px solid #6965db' : '1px solid #dee2e6',
                  borderRadius: 4,
                  background: appState.strokeWidth === w ? '#e8e6ff' : 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div style={{ width: 20, height: w, background: '#1e1e1e', borderRadius: 1 }} />
              </button>
            ))}
          </div>
        </Section>
        <Section title="Stroke Style">
          <div style={{ display: 'flex', gap: 4 }}>
            {(['solid', 'dashed', 'dotted'] as StrokeStyle[]).map((ss) => (
              <button
                key={ss}
                onClick={() => store.setAppState({ strokeStyle: ss })}
                style={{
                  flex: 1,
                  padding: '4px 0',
                  border: appState.strokeStyle === ss ? '2px solid #6965db' : '1px solid #dee2e6',
                  borderRadius: 4,
                  background: appState.strokeStyle === ss ? '#e8e6ff' : 'white',
                  cursor: 'pointer',
                  fontSize: 11,
                }}
              >
                {ss === 'solid' ? '—' : ss === 'dashed' ? '- -' : '···'}
              </button>
            ))}
          </div>
        </Section>
        <Section title="Roughness">
          <div style={{ display: 'flex', gap: 4 }}>
            {([0, 1, 2] as RoughnessLevel[]).map((r) => (
              <button
                key={r}
                onClick={() => store.setAppState({ roughness: r })}
                style={{
                  flex: 1,
                  padding: '3px 0',
                  border: appState.roughness === r ? '2px solid #6965db' : '1px solid #dee2e6',
                  borderRadius: 4,
                  background: appState.roughness === r ? '#e8e6ff' : 'white',
                  cursor: 'pointer',
                  fontSize: 11,
                }}
              >
                {r === 0 ? 'Arch' : r === 1 ? 'Art' : 'Sketch'}
              </button>
            ))}
          </div>
        </Section>
        <Section title="Opacity">
          <input
            type="range"
            min={0}
            max={100}
            value={appState.opacity}
            onChange={(e) => store.setAppState({ opacity: Number(e.target.value) })}
            style={{ width: '100%' }}
          />
          <div style={{ textAlign: 'right', fontSize: 11, color: '#868e96' }}>{appState.opacity}%</div>
        </Section>
      </div>
    );
  }

  return (
    <div style={panelStyle}>
      <Section title="Stroke">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {STROKE_COLORS.map((c) => (
            <ColorSwatch
              key={c}
              color={c}
              selected={strokeColor === c}
              onClick={() => updateSelected({ strokeColor: c })}
            />
          ))}
        </div>
      </Section>

      <Section title="Background">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {BACKGROUND_COLORS.map((c) => (
            <ColorSwatch
              key={c}
              color={c}
              selected={backgroundColor === c}
              onClick={() => updateSelected({ backgroundColor: c })}
            />
          ))}
        </div>
      </Section>

      <Section title="Fill">
        <div style={{ display: 'flex', gap: 4 }}>
          {(['none', 'hachure', 'cross-hatch', 'solid'] as FillStyle[]).map((fs) => (
            <button
              key={fs}
              onClick={() => updateSelected({ fillStyle: fs })}
              style={{
                flex: 1,
                padding: '3px 0',
                border: fillStyle === fs ? '2px solid #6965db' : '1px solid #dee2e6',
                borderRadius: 4,
                background: fillStyle === fs ? '#e8e6ff' : 'white',
                cursor: 'pointer',
                fontSize: 10,
              }}
            >
              {fs === 'none' ? '∅' : fs === 'hachure' ? '≡' : fs === 'cross-hatch' ? '⊞' : '■'}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Stroke Width">
        <div style={{ display: 'flex', gap: 4 }}>
          {[1, 2, 4].map((w) => (
            <button
              key={w}
              onClick={() => updateSelected({ strokeWidth: w })}
              style={{
                flex: 1,
                padding: '4px 0',
                border: strokeWidth === w ? '2px solid #6965db' : '1px solid #dee2e6',
                borderRadius: 4,
                background: strokeWidth === w ? '#e8e6ff' : 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div style={{ width: 20, height: w, background: '#1e1e1e', borderRadius: 1 }} />
            </button>
          ))}
        </div>
      </Section>

      <Section title="Stroke Style">
        <div style={{ display: 'flex', gap: 4 }}>
          {(['solid', 'dashed', 'dotted'] as StrokeStyle[]).map((ss) => (
            <button
              key={ss}
              onClick={() => updateSelected({ strokeStyle: ss })}
              style={{
                flex: 1,
                padding: '4px 0',
                border: strokeStyle === ss ? '2px solid #6965db' : '1px solid #dee2e6',
                borderRadius: 4,
                background: strokeStyle === ss ? '#e8e6ff' : 'white',
                cursor: 'pointer',
                fontSize: 11,
              }}
            >
              {ss === 'solid' ? '—' : ss === 'dashed' ? '- -' : '···'}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Roughness">
        <div style={{ display: 'flex', gap: 4 }}>
          {([0, 1, 2] as RoughnessLevel[]).map((r) => (
            <button
              key={r}
              onClick={() => updateSelected({ roughness: r })}
              style={{
                flex: 1,
                padding: '3px 0',
                border: roughness === r ? '2px solid #6965db' : '1px solid #dee2e6',
                borderRadius: 4,
                background: roughness === r ? '#e8e6ff' : 'white',
                cursor: 'pointer',
                fontSize: 11,
              }}
            >
              {r === 0 ? 'Arch' : r === 1 ? 'Art' : 'Sketch'}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Opacity">
        <input
          type="range"
          min={0}
          max={100}
          value={opacity}
          onChange={(e) => updateSelected({ opacity: Number(e.target.value) })}
          style={{ width: '100%' }}
        />
        <div style={{ textAlign: 'right', fontSize: 11, color: '#868e96' }}>{opacity}%</div>
      </Section>

      {hasText && (
        <>
          <Section title="Font Size">
            <div style={{ display: 'flex', gap: 4 }}>
              {[16, 20, 28, 36].map((fs) => (
                <button
                  key={fs}
                  onClick={() => updateSelected({ fontSize: fs } as Partial<ExcalidrawElement>)}
                  style={{
                    flex: 1,
                    padding: '3px 0',
                    border: '1px solid #dee2e6',
                    borderRadius: 4,
                    background: 'white',
                    cursor: 'pointer',
                    fontSize: 11,
                  }}
                >
                  {fs}
                </button>
              ))}
            </div>
          </Section>
          <Section title="Font Family">
            <div style={{ display: 'flex', gap: 4 }}>
              {(['hand', 'normal', 'code'] as FontFamily[]).map((ff) => (
                <button
                  key={ff}
                  onClick={() => updateSelected({ fontFamily: ff } as Partial<ExcalidrawElement>)}
                  style={{
                    flex: 1,
                    padding: '3px 0',
                    border: '1px solid #dee2e6',
                    borderRadius: 4,
                    background: 'white',
                    cursor: 'pointer',
                    fontSize: 11,
                  }}
                >
                  {ff === 'hand' ? 'Hand' : ff === 'normal' ? 'Sans' : 'Code'}
                </button>
              ))}
            </div>
          </Section>
          <Section title="Text Align">
            <div style={{ display: 'flex', gap: 4 }}>
              {(['left', 'center', 'right'] as TextAlign[]).map((ta) => (
                <button
                  key={ta}
                  onClick={() => updateSelected({ textAlign: ta } as Partial<ExcalidrawElement>)}
                  style={{
                    flex: 1,
                    padding: '3px 0',
                    border: '1px solid #dee2e6',
                    borderRadius: 4,
                    background: 'white',
                    cursor: 'pointer',
                    fontSize: 14,
                  }}
                >
                  {ta === 'left' ? '⬅' : ta === 'center' ? '↔' : '➡'}
                </button>
              ))}
            </div>
          </Section>
        </>
      )}

      <Section title="Layer">
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          <button onClick={() => { store.bringToFront(selectedIds); pushHistory(); }} style={btnStyle}>Front</button>
          <button onClick={() => { store.bringForward(selectedIds); pushHistory(); }} style={btnStyle}>↑</button>
          <button onClick={() => { store.sendBackward(selectedIds); pushHistory(); }} style={btnStyle}>↓</button>
          <button onClick={() => { store.sendToBack(selectedIds); pushHistory(); }} style={btnStyle}>Back</button>
        </div>
      </Section>

      <Section title="Actions">
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          <button
            onClick={() => { store.duplicateElements(selectedIds); pushHistory(); }}
            style={btnStyle}
          >
            Duplicate
          </button>
          <button
            onClick={() => {
              if (isLocked) store.unlockElements(selectedIds);
              else store.lockElements(selectedIds);
              pushHistory();
            }}
            style={btnStyle}
          >
            {isLocked ? '🔓 Unlock' : '🔒 Lock'}
          </button>
          {selectedIds.length > 1 && (
            <button
              onClick={() => { store.groupElements(selectedIds); pushHistory(); }}
              style={btnStyle}
            >
              Group
            </button>
          )}
          <button
            onClick={() => { store.ungroupElements(selectedIds); pushHistory(); }}
            style={btnStyle}
          >
            Ungroup
          </button>
          <button
            onClick={() => { store.deleteElements(selectedIds); pushHistory(); }}
            style={{ ...btnStyle, color: '#e03131' }}
          >
            Delete
          </button>
        </div>
      </Section>
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  padding: '4px 8px',
  border: '1px solid #dee2e6',
  borderRadius: 4,
  background: 'white',
  cursor: 'pointer',
  fontSize: 11,
  color: '#1e1e1e',
};
