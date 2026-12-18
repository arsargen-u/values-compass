import { useState } from 'react';

const STEP_CONFIG = {
  top10: {
    stepLabel: 'Step 3 of 5',
    title: (min, max) => `Choose Your Top ${max}`,
    description: 'From your Really Important values, select the ones that matter most to you.',
    nextLabel: 'Continue to Top 5 →',
  },
  top5: {
    stepLabel: 'Step 4 of 5',
    title: (min, max) => `Choose Your Top ${max}`,
    description: 'Narrow down to your most essential values.',
    nextLabel: 'Continue to Core Values →',
  },
  top3: {
    stepLabel: 'Step 5 of 5',
    title: (min, max) => min === max ? 'Choose Your Core Values' : `Choose ${min}–${max} Core Values`,
    description: 'These are your inner compass — the values that define who you are and who you want to be.',
    nextLabel: 'Reveal My Core Values →',
  },
};

// target = max allowed; min = minimum to proceed (defaults to target)
export default function SelectionScreen({ values, target, min = target, step, initialSelected = [], onBack, onComplete }) {
  const [selected, setSelected] = useState(new Set(initialSelected));
  const config = STEP_CONFIG[step];

  const count = selected.size;
  const isRange = min !== target;
  const canProceed = count >= min && count <= target;
  const atMax = count >= target;

  const toggle = (id) => {
    setSelected(s => {
      const next = new Set(s);
      if (next.has(id)) {
        next.delete(id);
      } else if (next.size < target) {
        next.add(id);
      }
      return next;
    });
  };

  const handleConfirm = () => {
    onComplete(values.filter(v => selected.has(v.id)));
  };

  // Counter label
  let counterText;
  let counterColor;
  if (isRange) {
    if (count < min) {
      counterText = `${count} selected · pick at least ${min}`;
      counterColor = 'var(--text-secondary)';
    } else if (count <= target) {
      counterText = `${count} selected ✓`;
      counterColor = 'var(--keep)';
    }
  } else {
    counterText = count < target
      ? `${count} / ${target} selected · ${target - count} more to go`
      : `${count} / ${target} selected ✓`;
    counterColor = canProceed ? 'var(--keep)' : 'var(--text-secondary)';
  }

  // Footer button label
  let footerLabel;
  if (!canProceed) {
    if (isRange) {
      footerLabel = `Select at least ${min - count} more to continue`;
    } else {
      footerLabel = `Select ${target - count} more to continue`;
    }
  } else {
    footerLabel = config.nextLabel;
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      {/* Sticky header */}
      <div style={{
        padding: '28px 20px 14px',
        position: 'sticky', top: 0,
        background: 'var(--bg-primary)', zIndex: 10,
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 18, cursor: 'pointer', padding: '0 4px 0 0', lineHeight: 1 }}>←</button>
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.5, color: 'var(--accent)', textTransform: 'uppercase' }}>{config.stepLabel}</div>
        </div>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>{config.title(min, target)}</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.4, marginBottom: 12 }}>
          {config.description}
        </p>

        {/* Selection counter */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          background: canProceed ? 'rgba(16,185,129,0.12)' : 'var(--bg-elevated)',
          border: `1px solid ${canProceed ? 'var(--keep)' : 'var(--border)'}`,
          borderRadius: 50, padding: '7px 14px',
          fontSize: 13, fontWeight: 600,
          color: counterColor,
          transition: 'all 0.2s',
        }}>
          {counterText}
        </div>

        {/* Deselect hint shown when at max */}
        {atMax && (
          <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
            Tap a selected value to deselect it
          </div>
        )}
      </div>

      {/* Scrollable grid */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
          {values.map(val => {
            const isSelected = selected.has(val.id);
            const isBlocked = !isSelected && atMax;
            return (
              <button
                key={val.id}
                onClick={() => toggle(val.id)}
                style={{
                  background: isSelected ? `${val.color}22` : 'var(--bg-secondary)',
                  border: `2px solid ${isSelected ? val.color : 'var(--border)'}`,
                  borderRadius: 16, padding: '16px 12px',
                  textAlign: 'center', position: 'relative',
                  transition: 'all 0.2s',
                  transform: isSelected ? 'scale(1.03)' : 'scale(1)',
                  opacity: isBlocked ? 0.25 : 1,
                  cursor: isBlocked ? 'not-allowed' : 'pointer',
                  boxShadow: isSelected ? `0 4px 16px ${val.color}33` : 'none',
                }}
              >
                {/* Checkmark / deselect badge — pointerEvents none so clicks reach the button */}
                {isSelected && (
                  <div style={{
                    position: 'absolute', top: 8, right: 8,
                    width: 20, height: 20, borderRadius: '50%',
                    background: val.color, color: '#fff',
                    fontSize: 11, fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    pointerEvents: 'none',
                  }}>
                    ✓
                  </div>
                )}
                <div style={{ fontSize: 28, marginBottom: 6 }}>{val.emoji}</div>
                <div style={{
                  fontSize: 13, fontWeight: 600,
                  color: isSelected ? 'var(--text-primary)' : 'var(--text-muted)',
                }}>
                  {val.name}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sticky footer */}
      <div style={{ padding: '12px 20px 32px', borderTop: '1px solid var(--border)', background: 'var(--bg-primary)' }}>
        <button
          onClick={handleConfirm}
          disabled={!canProceed}
          style={{
            width: '100%', padding: '16px',
            background: canProceed ? 'var(--accent)' : 'var(--bg-elevated)',
            color: canProceed ? '#fff' : 'var(--text-muted)',
            border: 'none', borderRadius: 16,
            fontSize: 16, fontWeight: 700,
            boxShadow: canProceed ? '0 8px 24px rgba(139,92,246,0.4)' : 'none',
            transition: 'all 0.2s',
            cursor: canProceed ? 'pointer' : 'not-allowed',
          }}
        >
          {footerLabel}
        </button>
      </div>
    </div>
  );
}
