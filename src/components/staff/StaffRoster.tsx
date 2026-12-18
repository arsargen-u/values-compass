import type { Staff } from '../../types/schema';

interface Props {
  staff: Staff[];
  loading: boolean;
  onSelect: (staff: Staff) => void;
  onAdd: () => void;
}

export default function StaffRoster({ staff, loading, onSelect, onAdd }: Props) {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '44px 20px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 24, fontWeight: 700 }}>Staff</h1>
        <button
          onClick={onAdd}
          style={{
            background: 'var(--accent)', color: '#fff',
            border: 'none', borderRadius: 12,
            padding: '10px 18px', fontSize: 15, fontWeight: 700,
            boxShadow: '0 4px 16px rgba(139,92,246,0.4)',
          }}
        >
          + Add
        </button>
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: '16px 20px', overflowY: 'auto' }}>
        {loading && (
          <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>
            Loading…
          </div>
        )}

        {!loading && staff.length === 0 && (
          <div style={{ textAlign: 'center', padding: '64px 24px' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>👥</div>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>No team members yet</h3>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 24 }}>
              Add your RBTs and staff to track their values sorts and supervision conversations.
            </p>
            <button
              onClick={onAdd}
              style={{
                padding: '14px 28px',
                background: 'var(--accent)', color: '#fff',
                border: 'none', borderRadius: 14,
                fontSize: 16, fontWeight: 700,
                boxShadow: '0 8px 24px rgba(139,92,246,0.4)',
              }}
            >
              Add First Team Member
            </button>
          </div>
        )}

        {!loading && staff.map(s => (
          <StaffCard key={s.id} staff={s} onClick={() => onSelect(s)} />
        ))}
      </div>
    </div>
  );
}

function StaffCard({ staff, onClick }: { staff: Staff; onClick: () => void }) {
  const startYear = staff.startDate.slice(0, 4);

  return (
    <button
      onClick={onClick}
      style={{
        width: '100%',
        display: 'flex', alignItems: 'center', gap: 14,
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: '14px 16px',
        marginBottom: 10,
        textAlign: 'left',
        cursor: 'pointer',
        transition: 'border-color 0.15s',
      }}
    >
      {/* Avatar */}
      <div style={{
        width: 48, height: 48, borderRadius: 14,
        background: 'var(--accent-soft)',
        border: '1px solid rgba(139,92,246,0.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 22, fontWeight: 700, color: 'var(--accent)',
        flexShrink: 0,
      }}>
        {staff.alias.charAt(0).toUpperCase()}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)' }}>
          {staff.alias}
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
          {staff.role} · since {startYear}
        </div>
      </div>

      <span style={{ color: 'var(--text-muted)', fontSize: 18 }}>›</span>
    </button>
  );
}
