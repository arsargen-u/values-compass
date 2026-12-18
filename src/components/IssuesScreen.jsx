import { useState } from 'react';

export default function IssuesScreen({ values, initialIssueIds = new Set(), onBack, onComplete }) {
  const [issueIds, setIssueIds] = useState(new Set(initialIssueIds));

  const toggle = (id) => {
    setIssueIds(s => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const eligibleCount = values.length - issueIds.size;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '28px 20px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 18, cursor: 'pointer', padding: '0 4px 0 0', lineHeight: 1 }}>←</button>
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.5, color: 'var(--accent)', textTransform: 'uppercase' }}>Step 2 of 5</div>
        </div>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 10 }}>Check for Issue-Driven Values</h2>
        <div style={{
          background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)',
          borderRadius: 14, padding: '14px 16px',
          fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6,
        }}>
          Look through your Really Important values. Were any chosen because of a <strong style={{ color: 'var(--text-primary)' }}>current problem</strong> you're facing — not a lasting value?
          <br /><br />
          For example: choosing <em>"Safety"</em> because of a rough neighbourhood, or <em>"Health"</em> because of a recent illness.
          <br /><br />
          <strong style={{ color: '#EF4444' }}>Tap to mark those with ✕</strong> — they'll be set aside.
        </div>
      </div>

      {/* Grid */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px 16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
          {values.map(val => {
            const isIssue = issueIds.has(val.id);
            return (
              <button
                key={val.id}
                onClick={() => toggle(val.id)}
                style={{
                  background: isIssue ? 'rgba(239,68,68,0.12)' : `${val.color}18`,
                  border: `2px solid ${isIssue ? '#EF4444' : val.color + '55'}`,
                  borderRadius: 16, padding: '16px 12px',
                  textAlign: 'center', position: 'relative',
                  transition: 'all 0.2s', cursor: 'pointer',
                  opacity: isIssue ? 0.65 : 1,
                }}
              >
                {isIssue ? (
                  <div style={{
                    position: 'absolute', top: 8, right: 8,
                    width: 20, height: 20, borderRadius: '50%',
                    background: '#EF4444', color: '#fff',
                    fontSize: 12, fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>✕</div>
                ) : null}
                <div style={{ fontSize: 28, marginBottom: 6 }}>{val.emoji}</div>
                <div style={{
                  fontSize: 13, fontWeight: 600,
                  color: isIssue ? 'var(--text-muted)' : 'var(--text-primary)',
                  textDecoration: isIssue ? 'line-through' : 'none',
                }}>
                  {val.name}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div style={{ padding: '12px 20px 32px', borderTop: '1px solid var(--border)', background: 'var(--bg-primary)' }}>
        {issueIds.size > 0 && (
          <p style={{ textAlign: 'center', fontSize: 13, color: '#EF4444', marginBottom: 10, fontWeight: 600 }}>
            {issueIds.size} value{issueIds.size !== 1 ? 's' : ''} set aside · {eligibleCount} remaining
          </p>
        )}
        {eligibleCount < 3 && (
          <p style={{ textAlign: 'center', fontSize: 12, color: '#F59E0B', marginBottom: 10 }}>
            Unmark some values — you need at least 3 to continue
          </p>
        )}
        <button
          onClick={() => onComplete(issueIds)}
          disabled={eligibleCount < 3}
          style={{
            width: '100%', padding: '16px',
            background: eligibleCount >= 3 ? 'var(--accent)' : 'var(--bg-elevated)',
            color: eligibleCount >= 3 ? '#fff' : 'var(--text-muted)',
            border: 'none', borderRadius: 16,
            fontSize: 16, fontWeight: 700,
            boxShadow: eligibleCount >= 3 ? '0 8px 24px rgba(139,92,246,0.4)' : 'none',
            transition: 'all 0.2s',
            cursor: eligibleCount >= 3 ? 'pointer' : 'not-allowed',
          }}
        >
          {issueIds.size === 0
            ? `None are issue-driven — Continue →`
            : eligibleCount >= 3
            ? `Continue with ${eligibleCount} values →`
            : `Need at least 3 values`}
        </button>
      </div>
    </div>
  );
}
