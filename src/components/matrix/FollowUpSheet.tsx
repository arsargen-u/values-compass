import { useState } from 'react';
import type { FollowUpOutcome } from '../../types/schema';
import { FOLLOWUP_LABELS } from '../../types/schema';
import { addFollowUp } from '../../storage/entries';

interface Props {
  entryId: number;
  commitmentText: string;
  onSaved: () => void;
  onClose: () => void;
}

const OUTCOMES: FollowUpOutcome[] = ['met', 'partly', 'not_yet'];
const OUTCOME_COLORS: Record<FollowUpOutcome, string> = {
  met: 'var(--keep)',
  partly: 'var(--accent)',
  not_yet: '#EF4444',
};

export default function FollowUpSheet({ entryId, commitmentText, onSaved, onClose }: Props) {
  const today = new Date().toISOString().slice(0, 10);
  const [outcome, setOutcome] = useState<FollowUpOutcome | null>(null);
  const [date, setDate] = useState(today);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!outcome) return;
    setSaving(true);
    await addFollowUp({ entryId, date, outcome, note });
    onSaved();
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(0,0,0,0.6)',
        display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: 'var(--bg-secondary)',
        borderRadius: '24px 24px 0 0',
        padding: '24px 20px calc(24px + env(safe-area-inset-bottom, 0px))',
        maxHeight: '90vh',
        overflowY: 'auto',
      }}>
        <div style={{ width: 36, height: 4, background: 'var(--border)', borderRadius: 2, margin: '0 auto 20px' }} />

        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Record Follow-Up</h2>

        {/* Commitment preview */}
        <div style={{
          background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)',
          borderRadius: 10, padding: '10px 14px', marginBottom: 20,
          fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.5,
          borderLeft: '3px solid var(--keep)',
        }}>
          {commitmentText}
        </div>

        {/* Outcome */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, display: 'block', marginBottom: 10 }}>
            Outcome
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {OUTCOMES.map(o => (
              <button
                key={o}
                onClick={() => setOutcome(o)}
                style={{
                  padding: '12px 8px',
                  borderRadius: 12,
                  border: `2px solid ${outcome === o ? OUTCOME_COLORS[o] : 'var(--border)'}`,
                  background: outcome === o ? `${OUTCOME_COLORS[o]}18` : 'var(--bg-card)',
                  color: outcome === o ? OUTCOME_COLORS[o] : 'var(--text-secondary)',
                  fontSize: 13, fontWeight: outcome === o ? 700 : 400,
                  textAlign: 'center', lineHeight: 1.3,
                }}
              >
                {FOLLOWUP_LABELS[o]}
              </button>
            ))}
          </div>
        </div>

        {/* Date */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, display: 'block', marginBottom: 8 }}>
            Date
          </label>
          <input
            type="date"
            value={date}
            max={today}
            onChange={e => setDate(e.target.value)}
            style={{
              width: '100%', background: 'var(--bg-card)', border: '1.5px solid var(--border)',
              borderRadius: 12, padding: '14px 16px', fontSize: 15,
              color: 'var(--text-primary)', outline: 'none', fontFamily: 'inherit',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* Note */}
        <div style={{ marginBottom: 24 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, display: 'block', marginBottom: 8 }}>
            Note (optional)
          </label>
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            rows={3}
            placeholder="No client names, learner details, or session content."
            style={{
              width: '100%', background: 'var(--bg-card)', border: '1.5px solid var(--border)',
              borderRadius: 12, padding: '14px 16px', fontSize: 14,
              color: 'var(--text-primary)', outline: 'none', fontFamily: 'inherit',
              resize: 'none', boxSizing: 'border-box', lineHeight: 1.5,
            }}
          />
        </div>

        <button
          onClick={save}
          disabled={!outcome || saving}
          style={{
            width: '100%', padding: '16px',
            background: outcome ? 'var(--keep)' : 'var(--bg-elevated)',
            color: outcome ? '#fff' : 'var(--text-muted)',
            border: 'none', borderRadius: 14,
            fontSize: 16, fontWeight: 700,
          }}
        >
          {saving ? 'Saving…' : 'Save Follow-Up'}
        </button>
      </div>
    </div>
  );
}
