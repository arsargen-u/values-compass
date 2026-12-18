import { useState } from 'react';
import type { ValueSnapshot } from '../types/schema';

// Value objects from the sort have the same shape as ValueSnapshot
interface Value {
  id: number;
  name: string;
  emoji: string;
  color: string;
  description?: string;
}

interface Action {
  id: number;
  text: string;
  done: boolean;
}

interface Props {
  values: Value[];
  onRestart: () => void;
  onSaveSort?: (values: ValueSnapshot[]) => void;
  sortSaved?: boolean;
}

export default function ResultsScreen({ values, onRestart, onSaveSort, sortSaved }: Props) {
  const [actions, setActions] = useState<Record<number, Action[]>>(() =>
    Object.fromEntries(values.map(v => [v.id, []]))
  );
  const [inputs, setInputs] = useState<Record<number, string>>(() =>
    Object.fromEntries(values.map(v => [v.id, '']))
  );
  const [expandedValue, setExpandedValue] = useState<number | null>(values[0]?.id || null);
  const [view, setView] = useState<'values' | 'actions'>('values');

  const addAction = (valueId: number) => {
    const text = inputs[valueId]?.trim();
    if (!text) return;
    setActions(a => ({
      ...a,
      [valueId]: [...a[valueId], { id: Date.now(), text, done: false }],
    }));
    setInputs(i => ({ ...i, [valueId]: '' }));
  };

  const toggleDone = (valueId: number, actionId: number) => {
    setActions(a => ({
      ...a,
      [valueId]: a[valueId].map(ac => ac.id === actionId ? { ...ac, done: !ac.done } : ac),
    }));
  };

  const removeAction = (valueId: number, actionId: number) => {
    setActions(a => ({
      ...a,
      [valueId]: a[valueId].filter(ac => ac.id !== actionId),
    }));
  };

  const totalActions = Object.values(actions).flat().length;
  const completedActions = Object.values(actions).flat().filter(a => a.done).length;

  if (view === 'actions') {
    return <ActionsView values={values} actions={actions} onToggle={toggleDone} onRemove={removeAction} onBack={() => setView('values')} onRestart={onRestart} />;
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      {/* Hero */}
      <div style={{
        padding: '40px 24px 32px',
        background: 'linear-gradient(180deg, rgba(139,92,246,0.15) 0%, transparent 100%)',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🌟</div>
        <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8, letterSpacing: -1 }}>
          Your Core Values
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 16, lineHeight: 1.5, maxWidth: 340, margin: '0 auto' }}>
          These values are your inner compass. Let them guide your committed actions.
        </p>
      </div>

      {/* Values grid */}
      <div style={{ padding: '0 20px', flex: 1 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12, marginBottom: 24 }}>
          {values.map((val, index) => (
            <div
              key={val.id}
              onClick={() => setExpandedValue(expandedValue === val.id ? null : val.id)}
              style={{
                background: `linear-gradient(135deg, ${val.color}22, ${val.color}11)`,
                border: `1.5px solid ${expandedValue === val.id ? val.color : val.color + '44'}`,
                borderRadius: 20,
                padding: '20px 16px',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                transform: expandedValue === val.id ? 'scale(1.03)' : 'scale(1)',
                boxShadow: expandedValue === val.id ? `0 8px 24px ${val.color}33` : 'none',
                animation: `fadeIn 0.4s ease ${index * 0.06}s both`,
              }}
            >
              <div style={{
                width: 24, height: 24, borderRadius: '50%',
                background: val.color, color: '#fff',
                fontSize: 12, fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 10px',
              }}>
                {index + 1}
              </div>
              <div style={{ fontSize: 36, marginBottom: 8 }}>{val.emoji}</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
                {val.name}
              </div>
              <div style={{ fontSize: 11, color: val.color, fontWeight: 600, letterSpacing: 0.5 }}>
                {actions[val.id]?.length > 0 ? `${actions[val.id].length} action${actions[val.id].length > 1 ? 's' : ''}` : 'Tap to add actions'}
              </div>
            </div>
          ))}
        </div>

        {/* Expanded value panel */}
        {expandedValue && (() => {
          const val = values.find(v => v.id === expandedValue);
          if (!val) return null;
          return (
            <div style={{
              background: 'var(--bg-card)', border: `1.5px solid ${val.color}44`,
              borderRadius: 20, padding: 24, marginBottom: 20,
              animation: 'slideUp 0.3s ease both',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <span style={{ fontSize: 28 }}>{val.emoji}</span>
                <div>
                  <h3 style={{ fontSize: 20, fontWeight: 700 }}>{val.name}</h3>
                  {val.description && <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{val.description}</p>}
                </div>
              </div>

              <div style={{
                background: `${val.color}11`, borderRadius: 12,
                padding: '14px 16px', marginBottom: 16, fontSize: 14,
                color: 'var(--text-secondary)', lineHeight: 1.6,
                borderLeft: `3px solid ${val.color}`,
              }}>
                <strong style={{ color: val.color, fontStyle: 'italic' }}>Committed Action Prompt:</strong>
                <br />
                What is one specific, meaningful thing you could do this week that honors your value of <strong>{val.name}</strong>?
              </div>

              {actions[val.id]?.map(action => (
                <div key={action.id} style={{
                  display: 'flex', alignItems: 'flex-start', gap: 10,
                  padding: '10px 0', borderBottom: '1px solid var(--border)',
                }}>
                  <button
                    onClick={() => toggleDone(val.id, action.id)}
                    style={{
                      width: 22, height: 22, borderRadius: 6, flexShrink: 0, marginTop: 2,
                      background: action.done ? val.color : 'transparent',
                      border: `2px solid ${action.done ? val.color : 'var(--border)'}`,
                      color: '#fff', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'all 0.2s',
                    }}
                  >
                    {action.done ? '✓' : ''}
                  </button>
                  <span style={{
                    flex: 1, fontSize: 15, color: action.done ? 'var(--text-muted)' : 'var(--text-primary)',
                    textDecoration: action.done ? 'line-through' : 'none',
                  }}>
                    {action.text}
                  </span>
                  <button
                    onClick={() => removeAction(val.id, action.id)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 18, padding: '0 4px' }}
                  >
                    ×
                  </button>
                </div>
              ))}

              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <input
                  type="text"
                  placeholder="Add a committed action..."
                  value={inputs[val.id] || ''}
                  onChange={e => setInputs(i => ({ ...i, [val.id]: e.target.value }))}
                  onKeyDown={e => { if (e.key === 'Enter') addAction(val.id); }}
                  style={{
                    flex: 1, background: 'var(--bg-secondary)', border: '1.5px solid var(--border)',
                    borderRadius: 12, padding: '12px 16px', color: 'var(--text-primary)',
                    fontSize: 15, outline: 'none', fontFamily: 'inherit',
                  }}
                />
                <button
                  onClick={() => addAction(val.id)}
                  style={{
                    background: val.color, color: '#fff', border: 'none',
                    borderRadius: 12, padding: '12px 16px', fontSize: 15, fontWeight: 600,
                    boxShadow: `0 4px 12px ${val.color}44`,
                  }}
                >
                  Add
                </button>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Bottom actions */}
      <div style={{ padding: '16px 20px 32px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {totalActions > 0 && (
          <button
            onClick={() => setView('actions')}
            style={{
              width: '100%', padding: '16px',
              background: 'var(--accent)', color: '#fff', border: 'none',
              borderRadius: 14, fontSize: 16, fontWeight: 700,
              boxShadow: '0 8px 24px rgba(139,92,246,0.4)',
            }}
          >
            View All Actions {completedActions > 0 ? `(${completedActions}/${totalActions} done)` : `(${totalActions})`}
          </button>
        )}

        {onSaveSort && (
          <button
            onClick={() => onSaveSort(values)}
            style={{
              width: '100%', padding: '16px',
              background: sortSaved ? 'rgba(16,185,129,0.15)' : 'var(--bg-elevated)',
              color: sortSaved ? 'var(--keep)' : 'var(--text-secondary)',
              border: `1px solid ${sortSaved ? 'rgba(16,185,129,0.4)' : 'var(--border)'}`,
              borderRadius: 14, fontSize: 15, fontWeight: sortSaved ? 700 : 400,
              transition: 'all 0.2s',
            }}
          >
            {sortSaved ? '✓ Sort Saved' : '💾 Save Sort to Staff Member'}
          </button>
        )}

        <button
          onClick={onRestart}
          style={{
            width: '100%', padding: '14px',
            background: 'transparent', color: 'var(--text-muted)',
            border: '1px solid var(--border)', borderRadius: 14, fontSize: 15,
          }}
        >
          Start Over
        </button>
      </div>
    </div>
  );
}

function ActionsView({ values, actions, onToggle, onRemove, onBack, onRestart }: {
  values: Value[];
  actions: Record<number, Action[]>;
  onToggle: (valueId: number, actionId: number) => void;
  onRemove: (valueId: number, actionId: number) => void;
  onBack: () => void;
  onRestart: () => void;
}) {
  const allActions = values.flatMap(v => (actions[v.id] || []).map(a => ({ ...a, value: v })));
  const completed = allActions.filter(a => a.done);
  const pending = allActions.filter(a => !a.done);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '32px 24px 0', display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button
          onClick={onBack}
          style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 14px', color: 'var(--text-secondary)', fontSize: 15 }}
        >
          ← Back
        </button>
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>Committed Actions</h2>
      </div>

      <div style={{ padding: '0 20px', flex: 1 }}>
        {allActions.length > 0 && (
          <div style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16,
            padding: 20, marginBottom: 24,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontWeight: 600 }}>Progress</span>
              <span style={{ color: 'var(--accent)', fontWeight: 700 }}>
                {completed.length}/{allActions.length}
              </span>
            </div>
            <div style={{ height: 8, background: 'var(--bg-elevated)', borderRadius: 4 }}>
              <div style={{
                height: '100%', borderRadius: 4,
                width: `${(completed.length / allActions.length) * 100}%`,
                background: 'linear-gradient(90deg, var(--accent), var(--keep))',
                transition: 'width 0.4s ease',
              }} />
            </div>
            {completed.length === allActions.length && allActions.length > 0 && (
              <div style={{ marginTop: 12, textAlign: 'center', color: 'var(--keep)', fontWeight: 600 }}>
                🎉 All actions complete! Keep living your values.
              </div>
            )}
          </div>
        )}

        {pending.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>To Do</h3>
            {pending.map(action => (
              <ActionItem key={action.id} action={action} onToggle={() => onToggle(action.value.id, action.id)} onRemove={() => onRemove(action.value.id, action.id)} />
            ))}
          </div>
        )}

        {completed.length > 0 && (
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>Completed</h3>
            {completed.map(action => (
              <ActionItem key={action.id} action={action} onToggle={() => onToggle(action.value.id, action.id)} onRemove={() => onRemove(action.value.id, action.id)} />
            ))}
          </div>
        )}

        {allActions.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '60px 20px' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📝</div>
            <p>No committed actions yet. Go back and add some actions for each of your values.</p>
          </div>
        )}
      </div>

      <div style={{ padding: '16px 24px 32px' }}>
        <button
          onClick={onRestart}
          style={{
            width: '100%', padding: '14px',
            background: 'transparent', color: 'var(--text-muted)',
            border: '1px solid var(--border)', borderRadius: 14, fontSize: 15,
          }}
        >
          Start Over
        </button>
      </div>
    </div>
  );
}

function ActionItem({ action, onToggle, onRemove }: {
  action: Action & { value: Value };
  onToggle: () => void;
  onRemove: () => void;
}) {
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 14, padding: '14px 16px', marginBottom: 8,
      display: 'flex', alignItems: 'flex-start', gap: 12,
      opacity: action.done ? 0.7 : 1, transition: 'opacity 0.2s',
    }}>
      <button
        onClick={onToggle}
        style={{
          width: 24, height: 24, borderRadius: 7, flexShrink: 0, marginTop: 1,
          background: action.done ? action.value.color : 'transparent',
          border: `2px solid ${action.done ? action.value.color : 'var(--border)'}`,
          color: '#fff', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.2s', cursor: 'pointer',
        }}
      >
        {action.done ? '✓' : ''}
      </button>
      <div style={{ flex: 1 }}>
        <p style={{
          fontSize: 15, color: action.done ? 'var(--text-muted)' : 'var(--text-primary)',
          textDecoration: action.done ? 'line-through' : 'none',
          marginBottom: 4,
        }}>
          {action.text}
        </p>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          background: `${action.value.color}22`, borderRadius: 20,
          padding: '2px 10px', fontSize: 12, color: action.value.color, fontWeight: 600,
        }}>
          <span>{action.value.emoji}</span>
          <span>{action.value.name}</span>
        </div>
      </div>
      <button
        onClick={onRemove}
        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 20, cursor: 'pointer', padding: '0 4px' }}
      >
        ×
      </button>
    </div>
  );
}
