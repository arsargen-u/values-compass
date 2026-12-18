import { useState } from 'react';

const RATINGS = [
  { id: 'not', label: 'Not Important', short: 'N', color: '#6B7280' },
  { id: 'slightly', label: 'Slightly Important', short: 'S', color: '#F59E0B' },
  { id: 'really', label: 'Really Important', short: 'R', color: '#10B981' },
];

export default function RatingScreen({ values, initialRatings = {}, onBack, onComplete }) {
  const [ratings, setRatings] = useState(initialRatings);

  const ratedCount = Object.keys(ratings).length;
  const reallyCount = Object.values(ratings).filter(r => r === 'really').length;
  const allRated = ratedCount === values.length;
  const enoughReally = reallyCount >= 3;
  const canContinue = allRated && enoughReally;

  const setRating = (id, rating) => {
    setRatings(r => ({ ...r, [id]: rating }));
  };

  const progress = (ratedCount / values.length) * 100;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      {/* Sticky header */}
      <div style={{
        padding: '28px 20px 14px',
        position: 'sticky', top: 0,
        background: 'var(--bg-primary)',
        zIndex: 10,
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 18, cursor: 'pointer', padding: '0 4px 0 0', lineHeight: 1 }}>←</button>
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.5, color: 'var(--accent)', textTransform: 'uppercase' }}>Step 1 of 5</div>
        </div>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Rate Each Value</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.4, marginBottom: 10 }}>
          How important is each value to your life right now?
        </p>

        {/* Legend */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
          {RATINGS.map(r => (
            <div key={r.id} style={{
              flex: 1, textAlign: 'center', padding: '5px 4px',
              background: `${r.color}1A`, border: `1px solid ${r.color}44`,
              borderRadius: 8, fontSize: 10, fontWeight: 700, color: r.color,
              letterSpacing: 0.3,
            }}>
              {r.short} — {r.label.split(' ')[0]}
            </div>
          ))}
        </div>

        {/* Progress */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ flex: 1, height: 3, background: 'var(--bg-elevated)', borderRadius: 2 }}>
            <div style={{
              height: '100%', borderRadius: 2,
              width: `${progress}%`,
              background: 'linear-gradient(90deg, var(--accent), var(--keep))',
              transition: 'width 0.3s ease',
            }} />
          </div>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', minWidth: 42, textAlign: 'right' }}>
            {ratedCount}/{values.length}
          </span>
        </div>
      </div>

      {/* Scrollable list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '4px 16px' }}>
        {values.map((val, i) => {
          const current = ratings[val.id];
          return (
            <div
              key={val.id}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 0',
                borderBottom: i < values.length - 1 ? '1px solid var(--border)' : 'none',
              }}
            >
              <span style={{ fontSize: 22, flexShrink: 0, width: 28, textAlign: 'center' }}>{val.emoji}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.2 }}>
                  {val.name}
                </div>
                <div style={{
                  fontSize: 11, color: 'var(--text-muted)', marginTop: 2,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {val.description}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
                {RATINGS.map(r => {
                  const active = current === r.id;
                  return (
                    <button
                      key={r.id}
                      onClick={() => setRating(val.id, r.id)}
                      title={r.label}
                      style={{
                        width: 34, height: 34, borderRadius: 8,
                        background: active ? r.color : 'var(--bg-elevated)',
                        border: `1.5px solid ${active ? r.color : 'var(--border)'}`,
                        color: active ? '#fff' : 'var(--text-muted)',
                        fontSize: 12, fontWeight: 700,
                        transition: 'all 0.15s',
                        boxShadow: active ? `0 2px 8px ${r.color}44` : 'none',
                      }}
                    >
                      {r.short}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Sticky footer */}
      <div style={{ padding: '12px 20px 32px', borderTop: '1px solid var(--border)', background: 'var(--bg-primary)' }}>
        {allRated && reallyCount > 0 && (
          <div style={{
            display: 'flex', gap: 10, marginBottom: 12, justifyContent: 'center',
          }}>
            <span style={{ fontSize: 12, color: '#10B981', fontWeight: 600 }}>
              {reallyCount} Really Important
            </span>
            <span style={{ fontSize: 12, color: '#F59E0B', fontWeight: 600 }}>
              · {Object.values(ratings).filter(r => r === 'slightly').length} Slightly
            </span>
          </div>
        )}
        {allRated && !enoughReally && (
          <p style={{ textAlign: 'center', fontSize: 12, color: '#F59E0B', marginBottom: 10 }}>
            Mark at least 3 values as Really Important to continue
          </p>
        )}
        <button
          onClick={() => onComplete(ratings)}
          disabled={!canContinue}
          style={{
            width: '100%', padding: '16px',
            background: canContinue ? 'var(--accent)' : 'var(--bg-elevated)',
            color: canContinue ? '#fff' : 'var(--text-muted)',
            border: 'none', borderRadius: 16,
            fontSize: 16, fontWeight: 700,
            boxShadow: canContinue ? '0 8px 24px rgba(139,92,246,0.4)' : 'none',
            transition: 'all 0.2s',
            cursor: canContinue ? 'pointer' : 'not-allowed',
          }}
        >
          {!allRated
            ? `Rate all ${values.length} values to continue`
            : !enoughReally
            ? 'Mark at least 3 as Really Important'
            : `Continue with ${reallyCount} Really Important →`}
        </button>
      </div>
    </div>
  );
}
