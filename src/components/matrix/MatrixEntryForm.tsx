import { useState, useEffect } from 'react';
import type { MatrixEntry, ConversationType, ValueSnapshot } from '../../types/schema';
import { CONVERSATION_LABELS } from '../../types/schema';
import { getLatestSort, updateLatestSortValues } from '../../storage/sorts';
import { addEntry } from '../../storage/entries';
import { getOrgValues } from '../../storage/settings';

interface Props {
  staffId: number;
  staffAlias: string;
  onSaved: () => void;
  onBack: () => void;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function twoWeeksOut(): string {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().slice(0, 10);
}

const CONV_TYPES: ConversationType[] = ['scheduled_1on1', 'in_the_moment', 'onboarding', 'other'];

export default function MatrixEntryForm({ staffId, staffAlias, onSaved, onBack }: Props) {
  const [date, setDate] = useState(today());
  const [convType, setConvType] = useState<ConversationType>('scheduled_1on1');
  const [values, setValues] = useState<ValueSnapshot[]>([]);
  const [orgValuesList, setOrgValuesList] = useState<string[]>([]);
  const [selOrgValues, setSelOrgValues] = useState<string[]>([]);
  const [towardMoves, setTowardMoves] = useState<string[]>([]);
  const [awayMoves, setAwayMoves] = useState<string[]>([]);
  const [hooks, setHooks] = useState<string[]>([]);
  const [commitment, setCommitment] = useState('');
  const [followUpDate, setFollowUpDate] = useState(twoWeeksOut());
  const [staffRating, setStaffRating] = useState<number>(0);
  const [privateNote, setPrivateNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Input buffers for the add-item lists
  const [towardInput, setTowardInput] = useState('');
  const [awayInput, setAwayInput] = useState('');
  const [hooksInput, setHooksInput] = useState('');

  useEffect(() => {
    Promise.all([
      getLatestSort(staffId),
      getOrgValues(),
    ]).then(([sort, orgVals]) => {
      if (sort) setValues(sort.values);
      setOrgValuesList(orgVals);
      setLoaded(true);
    });
  }, [staffId]);

  const toggleValue = (v: ValueSnapshot) => {
    setValues(prev =>
      prev.some(x => x.id === v.id)
        ? prev.filter(x => x.id !== v.id)
        : [...prev, v],
    );
  };

  const toggleOrgValue = (v: string) => {
    setSelOrgValues(prev =>
      prev.includes(v) ? prev.filter(x => x !== v) : [...prev, v],
    );
  };

  const addItem = (list: string[], setList: (l: string[]) => void, input: string, setInput: (s: string) => void) => {
    const trimmed = input.trim();
    if (trimmed) {
      setList([...list, trimmed]);
      setInput('');
    }
  };

  const removeItem = (list: string[], setList: (l: string[]) => void, idx: number) => {
    setList(list.filter((_, i) => i !== idx));
  };

  const canSave = values.length > 0 && commitment.trim() && followUpDate && staffRating > 0;

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      const entry: Omit<MatrixEntry, 'id'> = {
        staffId,
        date,
        type: convType,
        values,
        orgValues: selOrgValues,
        towardMoves,
        awayMoves,
        hooks,
        commitment: commitment.trim(),
        followUpDate,
        staffRating,
        privateNote,
      };
      await addEntry(entry);
      // Update their saved sort to reflect any value changes
      await updateLatestSortValues(staffId, values);
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  if (!loaded) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
        Loading…
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '44px 20px 16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 18 }}>←</button>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700 }}>Matrix Entry</h2>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{staffAlias}</div>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 20px 120px' }}>

        {/* Date */}
        <Field label="Date">
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            style={inputStyle}
          />
        </Field>

        {/* Conversation type */}
        <Field label="Conversation Type">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {CONV_TYPES.map(t => (
              <button
                key={t}
                onClick={() => setConvType(t)}
                style={{
                  padding: '12px 8px',
                  background: convType === t ? 'rgba(139,92,246,0.15)' : 'var(--bg-secondary)',
                  border: `2px solid ${convType === t ? 'var(--accent)' : 'var(--border)'}`,
                  borderRadius: 12, fontSize: 13, fontWeight: convType === t ? 700 : 400,
                  color: convType === t ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                {CONVERSATION_LABELS[t]}
              </button>
            ))}
          </div>
        </Field>

        {/* Values */}
        <Field label="Values">
          {values.length === 0 ? (
            <div style={{ fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic' }}>
              No sort on file yet — save a sort for {staffAlias} first.
            </div>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {values.map(v => (
                <button
                  key={v.id}
                  onClick={() => toggleValue(v)}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    padding: '8px 14px',
                    background: `${v.color}18`, border: `2px solid ${v.color}`,
                    borderRadius: 20, fontSize: 13, fontWeight: 600, color: v.color,
                  }}
                >
                  {v.emoji} {v.name}
                </button>
              ))}
            </div>
          )}
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
            Tap to deselect. Changes here update their saved values profile.
          </p>
        </Field>

        {/* Org values */}
        {orgValuesList.length > 0 && (
          <Field label="Org Values Connected">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {orgValuesList.map(v => {
                const sel = selOrgValues.includes(v);
                return (
                  <button
                    key={v}
                    onClick={() => toggleOrgValue(v)}
                    style={{
                      padding: '8px 14px',
                      background: sel ? 'rgba(16,185,129,0.15)' : 'var(--bg-secondary)',
                      border: `2px solid ${sel ? 'var(--keep)' : 'var(--border)'}`,
                      borderRadius: 20, fontSize: 13, fontWeight: sel ? 700 : 400,
                      color: sel ? 'var(--keep)' : 'var(--text-secondary)',
                    }}
                  >
                    {v}
                  </button>
                );
              })}
            </div>
          </Field>
        )}

        {orgValuesList.length === 0 && (
          <Field label="Org Values Connected">
            <div style={{ fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic' }}>
              Add org values in Settings to enable this field.
            </div>
          </Field>
        )}

        {/* Toward moves */}
        <Field label="Toward Moves">
          <ItemList
            items={towardMoves}
            onRemove={i => removeItem(towardMoves, setTowardMoves, i)}
            input={towardInput}
            onInputChange={setTowardInput}
            onAdd={() => addItem(towardMoves, setTowardMoves, towardInput, setTowardInput)}
            placeholder="Observable thing they did or will do toward values…"
            color="var(--keep)"
          />
        </Field>

        {/* Away moves */}
        <Field label="Away Moves">
          <ItemList
            items={awayMoves}
            onRemove={i => removeItem(awayMoves, setAwayMoves, i)}
            input={awayInput}
            onInputChange={setAwayInput}
            onAdd={() => addItem(awayMoves, setAwayMoves, awayInput, setAwayInput)}
            placeholder="Observable thing that pulled them away…"
            color="#EF4444"
          />
        </Field>

        {/* Hooks */}
        <Field label="Hooks (optional)">
          <ItemList
            items={hooks}
            onRemove={i => removeItem(hooks, setHooks, i)}
            input={hooksInput}
            onInputChange={setHooksInput}
            onAdd={() => addItem(hooks, setHooks, hooksInput, setHooksInput)}
            placeholder="Thought or feeling that showed up…"
            color="var(--accent)"
          />
        </Field>

        {/* Commitment */}
        <Field label="Commitment for Next Week">
          <input
            type="text"
            value={commitment}
            onChange={e => setCommitment(e.target.value)}
            placeholder="Pinpointed, observable — e.g. Will greet each client by name at start of session"
            style={{ ...inputStyle, fontSize: 14 }}
          />
        </Field>

        {/* Follow-up date */}
        <Field label="Follow-up Date">
          <input
            type="date"
            value={followUpDate}
            onChange={e => setFollowUpDate(e.target.value)}
            style={inputStyle}
          />
        </Field>

        {/* Staff rating */}
        <Field label="How useful was this for you? (staff self-rates)">
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            {[1, 2, 3, 4, 5].map(n => (
              <button
                key={n}
                onClick={() => setStaffRating(n)}
                style={{
                  width: 52, height: 52,
                  borderRadius: 14,
                  background: staffRating === n ? 'var(--accent)' : 'var(--bg-secondary)',
                  border: `2px solid ${staffRating === n ? 'var(--accent)' : 'var(--border)'}`,
                  color: staffRating === n ? '#fff' : 'var(--text-secondary)',
                  fontSize: 20, fontWeight: 700,
                  boxShadow: staffRating === n ? '0 4px 16px rgba(139,92,246,0.4)' : 'none',
                  transition: 'all 0.15s',
                }}
              >
                {n}
              </button>
            ))}
          </div>
          <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
            1 = not useful · 5 = very useful
          </div>
        </Field>

        {/* Private note */}
        <Field label="Private Note (supervisor only)">
          <textarea
            value={privateNote}
            onChange={e => setPrivateNote(e.target.value)}
            placeholder="Optional. No client names, learner details, or session content."
            rows={3}
            style={{ ...inputStyle, resize: 'vertical' as const, minHeight: 80 }}
          />
        </Field>
      </div>

      {/* Sticky footer */}
      <div style={{ position: 'fixed', bottom: 60, left: 0, right: 0, padding: '12px 20px', background: 'var(--bg-primary)', borderTop: '1px solid var(--border)' }}>
        {!canSave && (
          <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', marginBottom: 8 }}>
            {staffRating === 0 ? 'Staff rating required' : 'Commitment required'}
          </p>
        )}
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
          {saving ? 'Saving…' : 'Save Entry'}
        </button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: 0.8, textTransform: 'uppercase', display: 'block', marginBottom: 10 }}>
        {label}
      </label>
      {children}
    </div>
  );
}

interface ItemListProps {
  items: string[];
  onRemove: (i: number) => void;
  input: string;
  onInputChange: (v: string) => void;
  onAdd: () => void;
  placeholder: string;
  color: string;
}

function ItemList({ items, onRemove, input, onInputChange, onAdd, placeholder, color }: ItemListProps) {
  return (
    <div>
      {items.map((item, i) => (
        <div
          key={i}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            background: `${color}11`, border: `1px solid ${color}33`,
            borderRadius: 10, padding: '8px 12px', marginBottom: 6,
          }}
        >
          <span style={{ flex: 1, fontSize: 14, color: 'var(--text-primary)' }}>{item}</span>
          <button
            onClick={() => onRemove(i)}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 18, padding: '0 2px', flexShrink: 0 }}
          >
            ×
          </button>
        </div>
      ))}
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          type="text"
          value={input}
          onChange={e => onInputChange(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); onAdd(); } }}
          placeholder={placeholder}
          style={{ ...inputStyle, flex: 1, fontSize: 14 }}
        />
        <button
          onClick={onAdd}
          disabled={!input.trim()}
          style={{
            padding: '12px 16px', borderRadius: 12, border: 'none',
            background: input.trim() ? color : 'var(--bg-elevated)',
            color: input.trim() ? '#fff' : 'var(--text-muted)',
            fontSize: 18, fontWeight: 700,
            flexShrink: 0,
          }}
        >
          +
        </button>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'var(--bg-secondary)',
  border: '1.5px solid var(--border)',
  borderRadius: 12,
  padding: '14px 16px',
  fontSize: 16,
  color: 'var(--text-primary)',
  outline: 'none',
  colorScheme: 'dark',
  fontFamily: 'inherit',
};
