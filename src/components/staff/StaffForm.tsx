import { useState } from 'react';
import { STAFF_ROLES, type Staff, type StaffRole } from '../../types/schema';

interface Props {
  initial?: Staff;
  onSave: (data: Omit<Staff, 'id'>) => Promise<void>;
  onArchive?: () => Promise<void>;
  onBack: () => void;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function StaffForm({ initial, onSave, onArchive, onBack }: Props) {
  const [alias, setAlias] = useState(initial?.alias ?? '');
  const [role, setRole] = useState<StaffRole>(initial?.role ?? 'RBT');
  const [startDate, setStartDate] = useState(initial?.startDate ?? today());
  const [saving, setSaving] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);

  const isEdit = initial != null;
  const canSave = alias.trim().length > 0;

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      await onSave({ alias: alias.trim(), role, startDate, archived: false });
      onBack();
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async () => {
    if (!onArchive) return;
    setArchiving(true);
    try {
      await onArchive();
      onBack();
    } finally {
      setArchiving(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '28px 20px 20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
          <button
            onClick={onBack}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 18, padding: '0 4px 0 0' }}
          >
            ←
          </button>
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>
            {isEdit ? 'Edit Staff Member' : 'Add Staff Member'}
          </h2>
        </div>
      </div>

      {/* Form */}
      <div style={{ flex: 1, padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* Alias */}
        <div>
          <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: 0.5, textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>
            Alias / Initials
          </label>
          <input
            type="text"
            value={alias}
            onChange={e => setAlias(e.target.value)}
            maxLength={20}
            placeholder="e.g. AJ or Morgan — no full names"
            autoFocus={!isEdit}
            style={{
              width: '100%', background: 'var(--bg-secondary)',
              border: '1.5px solid var(--border)', borderRadius: 14,
              padding: '14px 16px', fontSize: 16, color: 'var(--text-primary)',
              outline: 'none',
            }}
          />
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
            Initials or nickname only. No full names or identifying info.
          </p>
        </div>

        {/* Role */}
        <div>
          <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: 0.5, textTransform: 'uppercase', display: 'block', marginBottom: 10 }}>
            Role
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            {STAFF_ROLES.map(r => (
              <button
                key={r}
                onClick={() => setRole(r)}
                style={{
                  padding: '14px 10px',
                  background: role === r ? 'rgba(139,92,246,0.15)' : 'var(--bg-secondary)',
                  border: `2px solid ${role === r ? 'var(--accent)' : 'var(--border)'}`,
                  borderRadius: 12,
                  fontSize: 14, fontWeight: role === r ? 700 : 400,
                  color: role === r ? 'var(--accent)' : 'var(--text-secondary)',
                  transition: 'all 0.15s',
                }}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Start date */}
        <div>
          <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: 0.5, textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>
            Start Date
          </label>
          <input
            type="date"
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
            style={{
              width: '100%', background: 'var(--bg-secondary)',
              border: '1.5px solid var(--border)', borderRadius: 14,
              padding: '14px 16px', fontSize: 16, color: 'var(--text-primary)',
              outline: 'none', colorScheme: 'dark',
            }}
          />
        </div>
      </div>

      {/* Footer */}
      <div style={{ padding: '12px 20px 32px', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button
          onClick={handleSave}
          disabled={!canSave || saving}
          style={{
            width: '100%', padding: '16px',
            background: canSave ? 'var(--accent)' : 'var(--bg-elevated)',
            color: canSave ? '#fff' : 'var(--text-muted)',
            border: 'none', borderRadius: 14, fontSize: 16, fontWeight: 700,
            boxShadow: canSave ? '0 8px 24px rgba(139,92,246,0.4)' : 'none',
            cursor: canSave ? 'pointer' : 'not-allowed',
          }}
        >
          {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Staff Member'}
        </button>

        {isEdit && onArchive && !confirmArchive && (
          <button
            onClick={() => setConfirmArchive(true)}
            style={{
              width: '100%', padding: '14px',
              background: 'transparent', border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 14, fontSize: 15, color: '#EF4444',
            }}
          >
            Archive Staff Member
          </button>
        )}

        {confirmArchive && (
          <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 14, padding: 16 }}>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 12 }}>
              Archive <strong>{initial?.alias}</strong>? Their data is kept and can be viewed later.
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => setConfirmArchive(false)}
                style={{ flex: 1, padding: '12px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 14, color: 'var(--text-secondary)' }}
              >
                Cancel
              </button>
              <button
                onClick={handleArchive}
                disabled={archiving}
                style={{ flex: 1, padding: '12px', background: '#EF4444', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 700, color: '#fff' }}
              >
                {archiving ? 'Archiving…' : 'Archive'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
