import type { Staff } from '../../types/schema';

interface Props {
  staff: Staff[];
  onSave: (staffId: number) => void;
  onClose: () => void;
}

export default function SaveSortSheet({ staff, onSave, onClose }: Props) {
  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.6)',
          zIndex: 200,
        }}
      />

      {/* Sheet */}
      <div style={{
        position: 'fixed',
        bottom: 0, left: 0, right: 0,
        background: 'var(--bg-card)',
        borderRadius: '24px 24px 0 0',
        padding: '24px 20px 40px',
        zIndex: 201,
        maxHeight: '70vh',
        display: 'flex',
        flexDirection: 'column',
        animation: 'slideUp 0.25s ease both',
      }}>
        <div style={{
          width: 36, height: 4, background: 'var(--border)',
          borderRadius: 2, margin: '0 auto 20px',
        }} />
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>
          Save Sort to Staff Member
        </h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
          Their values profile will be updated with today's results.
        </p>

        {staff.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '32px 0',
            color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6,
          }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>👥</div>
            No staff yet. Add your team members in the <strong>Staff</strong> tab first.
          </div>
        ) : (
          <div style={{ overflowY: 'auto', flex: 1 }}>
            {staff.map(s => (
              <button
                key={s.id}
                onClick={() => onSave(s.id!)}
                style={{
                  width: '100%',
                  display: 'flex', alignItems: 'center', gap: 14,
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border)',
                  borderRadius: 14,
                  padding: '14px 16px',
                  marginBottom: 10,
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'background 0.15s',
                }}
                onMouseDown={e => ((e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-secondary)')}
                onMouseUp={e => ((e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-elevated)')}
              >
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: 'var(--accent-soft)',
                  border: '1px solid rgba(139,92,246,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 20, flexShrink: 0,
                }}>
                  {s.alias.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
                    {s.alias}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{s.role}</div>
                </div>
              </button>
            ))}
          </div>
        )}

        <button
          onClick={onClose}
          style={{
            marginTop: 12, width: '100%', padding: '14px',
            background: 'transparent', border: '1px solid var(--border)',
            borderRadius: 14, fontSize: 15, color: 'var(--text-muted)',
          }}
        >
          Cancel
        </button>
      </div>
    </>
  );
}
